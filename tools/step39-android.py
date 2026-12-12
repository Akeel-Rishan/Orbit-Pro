"""Run the live academic journey on a fresh Android emulator using ADB."""

import argparse
from contextlib import closing
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
from tempfile import TemporaryDirectory
import time
from xml.etree import ElementTree


APP = "com.orbitpro.dev"
ACTIVITY = f"{APP}/.MainActivity"
APP_ATTRIBUTION = "Spaceflight News API / The Space Devs"
SAVED_PREFIX = "Open saved article "
LIBRARY_DB = "databases/async-storage/databases/orbit-pro-a-development/orbit-pro-a-development.sqlite"


def label(node):
    return node.get("content-desc") or node.get("text", "")


def bounds(node):
    return tuple(int(value) for value in re.findall(r"\d+", node.get("bounds", "")))


def checkpoint(message):
    print(message, flush=True)


class Device:
    def __init__(self, serial):
        sdk = Path(os.environ["ANDROID_HOME"])
        self.command = [str(sdk / "platform-tools" / "adb.exe"), "-s", serial]

    def run(self, *args):
        return self.read(*args).decode("utf-8", errors="replace")

    def read(self, *args):
        # A failing command can include a fixture password in its arguments.
        try:
            result = subprocess.run(
                [*self.command, *args], capture_output=True, timeout=32, check=False
            )
        except subprocess.TimeoutExpired:
            raise RuntimeError(f"ADB {args[0]} timed out") from None
        if result.returncode:
            raise RuntimeError(f"ADB {args[0]} failed with exit code {result.returncode}")
        return result.stdout

    def input(self, *args):
        self.run("shell", "input", *map(str, args))

    def key(self, value):
        self.input("keyevent", value)

    def nodes(self):
        raw = self.run("exec-out", "uiautomator", "dump", "/dev/tty")
        start = raw.find("<?xml")
        end = raw.rfind("</hierarchy>")
        if start < 0 or end < start:
            return []
        nodes = list(ElementTree.fromstring(raw[start : end + len("</hierarchy>")]).iter("node"))
        waiting = next(
            (n for n in nodes if n.get("resource-id") == "android:id/aerr_wait"), None
        )
        if waiting is not None:
            self.tap(waiting)
            return []
        return [n for n in nodes if n.get("package") == APP]

    def wait(self, find, reason, timeout=45):
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            result = find(self.nodes())
            if result is not None:
                return result
        raise RuntimeError(reason)

    def find(self, text, prefix=False, node_class=None, clickable=False):
        def find_node(nodes):
            for node in nodes:
                matches = label(node).startswith(text) if prefix else label(node) == text
                if not matches or (node_class and node.get("class") != node_class):
                    continue
                if clickable and node.get("clickable") != "true":
                    continue
                x, y, right, bottom = bounds(node)
                if right > x and bottom - y > 10:
                    return node
            return None

        return find_node

    def see(self, text, prefix=False):
        return self.wait(self.find(text, prefix=prefix), f"Missing screen marker: {text}")

    def press(self, text, prefix=False):
        self.tap(
            self.wait(
                self.find(text, prefix=prefix, clickable=True), f"Missing action: {text}"
            )
        )

    def tap(self, node):
        left, top, right, bottom = bounds(node)
        self.input("tap", (left + right) // 2, (top + bottom) // 2)

    def scroll(self, *, down=True, keyboard=False):
        top, bottom = (730, 1300) if keyboard else (720, 1700)
        start, end = (bottom, top) if down else (top, bottom)
        self.input("swipe", 540, start, 540, end, 420)

    def enter(self, name, value, keyboard=True):
        find = self.find(name, prefix=True, node_class="android.widget.EditText")
        for _ in range(5):
            node = find(self.nodes())
            if node is not None:
                self.tap(node)
                self.input("text", value.replace(" ", "%s"))
                return
            self.scroll(keyboard=keyboard)
        raise RuntimeError(f"Missing input: {name}")

    def launch(self):
        self.run("shell", "am", "start", "-W", "-n", ACTIVITY)

    def restart(self):
        previous_pid = self.run("shell", "pidof", APP).strip()
        self.run("shell", "am", "force-stop", APP)
        self.launch()
        new_pid = self.run("shell", "pidof", APP).strip()
        if not new_pid or previous_pid == new_pid:
            raise RuntimeError("A fresh application process could not be verified")
        return new_pid

    def foreground(self):
        # Extract only the foreground package and activity for the browser check.
        windows = self.run("shell", "dumpsys", "window")
        match = re.search(r"mCurrentFocus=.*?\bu0 ([\w.]+/[\w.$]+)", windows)
        return match.group(1) if match else ""


def sign_in(device, account):
    username, password, name = account
    device.enter("Username", username, keyboard=False)
    device.enter("Password", password)
    device.key("KEYCODE_ENTER")
    device.see(f"Signed in as {name}")


def sign_out(device):
    device.press("Profile")
    device.press("Sign out")
    device.see("Signed out on this device")


def choose_article(device):
    byline = re.compile(
        r"^Open article (.+)\. ([^·]+?) · "
        r"(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}\."
    )
    for _ in range(8):
        for node in device.nodes():
            match = byline.match(label(node))
            if match:
                title, publisher = match.groups()
                words = re.findall(r"[A-Za-z][A-Za-z-]{3,}", title)
                if not words:
                    continue
                keyword = max(words, key=len).strip("-")
                device.tap(node)
                return title, publisher, keyword
        device.scroll()
    raise RuntimeError("Could not identify an attributed card from the live feed")


def picker(device, publisher):
    find_chip = device.find(publisher, clickable=True)
    for _ in range(26):
        nodes = device.nodes()
        chip = find_chip(nodes)
        if chip is not None:
            device.tap(chip)
            return
        rail = next(
            (n for n in nodes if n.get("resource-id", "").endswith("publisher-filters")),
            None,
        )
        if rail is None:
            raise RuntimeError("Publisher catalogue rail is absent")
        left, top, right, bottom = bounds(rail)
        y = (top + bottom) // 2
        device.input("swipe", right - 40, y, left + 45, y, 340)
    raise RuntimeError("The live article publisher was not selectable")


def saved_rows(nodes):
    return [node for node in nodes if label(node).startswith(SAVED_PREFIX)]


def only_saved(device, *expected):
    rows = device.wait(lambda nodes: saved_rows(nodes) or None, "No saved article row")
    if len(rows) != 1 or (expected and label(rows[0]).removeprefix(SAVED_PREFIX) not in expected):
        raise RuntimeError("The native library did not show the expected single saved row")
    return rows[0]


def saved_id(device):
    # A live feed can supply the title before Favourites renders. Read only
    # the nonsecret academic AsyncStorage library to prove the canonical ID.
    with TemporaryDirectory(prefix="orbit-step39-library-") as folder:
        db_path = Path(folder) / "library.sqlite"
        db_path.write_bytes(device.read("exec-out", "run-as", APP, "cat", LIBRARY_DB))
        try:
            wal = device.read("exec-out", "run-as", APP, "cat", LIBRARY_DB + "-wal")
        except RuntimeError:
            wal = b""
        if wal:
            db_path.with_suffix(".sqlite-wal").write_bytes(wal)
        with closing(sqlite3.connect(db_path.as_uri() + "?mode=ro", uri=True)) as db:
            snapshots = db.execute(
                "SELECT value FROM entries WHERE key LIKE 'orbit-pro/a/favourites/%'"
            ).fetchall()
    ids = [
        entry["articleId"]
        for (snapshot,) in snapshots
        for entry in json.loads(snapshot)["entries"]
    ]
    if len(ids) != 1 or not re.fullmatch(r"snapi:[1-9]\d*", ids[0]):
        raise RuntimeError("The fresh installation did not contain exactly one canonical saved ID")
    return ids[0]


def read_summary(device):
    def outcome(nodes):
        summary = device.find("Publisher’s summary")(nodes)
        retry = device.find("Retry", clickable=True)(nodes)
        return summary if summary is not None else retry

    result = device.wait(outcome, "Details did not resolve to a summary or Retry")
    if label(result) == "Retry":
        device.tap(result)
        device.see("Publisher’s summary")
        checkpoint("Android Details showed a recoverable error and loaded the article after Retry.")


def journey(device, account_a, account_b):
    device.launch()
    device.see("Sign in")
    device.press("Sign in")
    device.see("Username. Error: Enter your username.")
    device.see("Password. Error: Enter your password.")
    checkpoint("AC-01 Android: both required-field errors appeared on blank Login.")
    device.key("KEYCODE_BACK")
    device.press("Register")
    device.enter("Full name", "Orbit Verification", keyboard=False)
    device.enter("Username", "orbit-step39-synthetic")
    device.enter("Email", "orbit-step39@example.test")
    device.enter("Password", "Step39Validation9")
    device.enter("Confirm password", "Step39Validation9")
    device.key("KEYCODE_ENTER")
    device.see("Demo registration complete.", prefix=True)
    device.see("Sign in")
    if device.find("Favourites", clickable=True)(device.nodes()) is not None:
        raise RuntimeError("Registration admitted a private session")
    checkpoint("AC-04 Android: live simulation returned to Login with the notice and no private tabs.")

    sign_in(device, account_a)
    device.press("Profile")
    device.see(account_a[2])
    device.press("Dark")
    device.wait(
        lambda nodes: next(
            (n for n in nodes if label(n) == "Dark" and n.get("selected") == "true"), None
        ),
        "Dark appearance was not confirmed",
    )
    device.press("Home")
    device.see(APP_ATTRIBUTION)
    title, publisher, keyword = choose_article(device)
    device.see(title)
    device.see(APP_ATTRIBUTION)
    read_summary(device)
    for _ in range(6):
        source = device.find("Open original source in browser", clickable=True)(device.nodes())
        if source is not None:
            device.tap(source)
            break
        device.scroll()
    else:
        raise RuntimeError("Opening the live original source was not available")
    time.sleep(2)
    browser = device.foreground()
    if not browser or browser.startswith(APP):
        raise RuntimeError("Android did not bring an external browser to the foreground")
    device.key("KEYCODE_BACK")
    read_summary(device)
    device.key("KEYCODE_BACK")
    checkpoint(f"AC-02/09/14/16 Android: verified demo A, live {publisher} title {title!r}, attribution and return from {browser.split('/')[0]}.")

    search_home(device, publisher, keyword)
    finish_journey(device, account_a, account_b, title, publisher, keyword)


def search_home(device, publisher, keyword):
    device.scroll(down=False)
    device.scroll(down=False)
    search = device.wait(
        device.find("Search articles", node_class="android.widget.EditText"),
        "Home search field was unavailable",
    )
    if search.get("text") != keyword:
        clear = device.find("Clear search", clickable=True)(device.nodes())
        if clear is not None:
            device.tap(clear)
        device.enter("Search articles", keyword, keyboard=False)
        device.key("KEYCODE_BACK")
    picker(device, publisher)
    device.see(f"Publisher: {publisher}")


def finish_journey(device, account_a, account_b, title, publisher, keyword):
    if device.find("Back", clickable=True)(device.nodes()) is None:
        device.see("Open article ", prefix=True)
        for _ in range(6):
            target = device.find(f"Open article {title}.", prefix=True, clickable=True)(device.nodes())
            if target is not None:
                device.tap(target)
                break
            device.scroll()
        else:
            raise RuntimeError("The active keyword and publisher did not return the chosen article")
    read_summary(device)
    device.see(title)
    for _ in range(6):
        save = device.find("Save to favourites", clickable=True)(device.nodes())
        if save is not None:
            device.tap(save)
            break
        device.scroll()
    else:
        raise RuntimeError("The live Details save action was inaccessible")
    device.see("Saved on this device")
    device.key("KEYCODE_BACK")
    device.scroll(down=False)
    device.scroll(down=False)
    device.see(f"Publisher: {publisher}")
    search = device.wait(
        device.find("Search articles", node_class="android.widget.EditText"),
        "Home search field did not return after Details",
    )
    if search.get("text") != keyword:
        raise RuntimeError("Details Back did not retain the visible search keyword")
    checkpoint(f"AC-15/17/18/23 Android: {keyword!r} plus {publisher!r} found the same story, saved from Details and survived Back.")

    device.press("Favourites")
    device.tap(only_saved(device, title))
    device.see(title)
    device.key("KEYCODE_BACK")
    only_saved(device, title)
    article_id = saved_id(device)
    pid = device.restart()
    device.see(f"Signed in as {account_a[2]}")
    device.press("Favourites")
    if saved_id(device) != article_id:
        raise RuntimeError("Saved canonical ID changed after restart")
    verify_restarted_library(device, account_a, account_b, title, pid, article_id)


def verify_restarted_library(device, account_a, account_b, title, pid, article_id):
    row = only_saved(device, title, article_id)
    device.tap(row)
    device.see(title)
    device.key("KEYCODE_BACK")
    device.press("Profile")
    device.wait(
        lambda nodes: next(
            (n for n in nodes if label(n) == "Dark" and n.get("selected") == "true"), None
        ),
        "Dark appearance did not survive a new process",
    )
    checkpoint(f"AC-05/15/28 Android: new process {pid} restored demo A, {article_id}, and Dark. The ID opened the same title from Favourites.")

    sign_out(device)
    device.key("KEYCODE_BACK")
    if device.find("Favourites", clickable=True)(device.nodes()) is not None:
        raise RuntimeError("Android Back exposed a private tab after logout")
    device.restart()
    device.see("Sign in")
    checkpoint("AC-07 Android: Back and force-stop/relaunch after confirmed sign-out could not restore private navigation.")

    sign_in(device, account_b)
    device.press("Favourites")

    def empty_b(nodes):
        if saved_rows(nodes):
            raise RuntimeError("A saved row appeared in demo B’s library")
        return device.find("No saved articles")(nodes)

    device.wait(empty_b, "Demo B did not reach its confirmed empty library")
    sign_out(device)
    sign_in(device, account_a)
    device.press("Favourites")
    only_saved(device, title, article_id)
    if saved_id(device) != article_id:
        raise RuntimeError("Saved ID changed after account switch")
    checkpoint(f"AC-26 Android: demo B had an empty library, then demo A signed in again and recovered only {article_id}.")


def demo_account(letter):
    return tuple(os.environ[f"ORBIT_STEP39_{letter}_{key}"] for key in ("USER", "PASSWORD", "NAME"))


def verify_deep_position(device, tab, prefix):
    when_visible = re.compile(re.escape(prefix) + r"(\d+)\b")
    for _ in range(22):
        try:
            nodes = device.nodes()
        except RuntimeError:
            # Android can briefly reject the hierarchy dump during a fling.
            continue
        for node in nodes:
            marker = label(node)
            index = when_visible.match(marker)
            if index is None or not 7 <= int(index[1]) <= 15:
                continue
            if node.get("clickable") != "true":
                continue
            before = bounds(node)
            _, top, _, bottom = before
            if top < 240 or bottom > 1930 or bottom - top < 120:
                continue
            device.tap(node)
            device.see("Publisher’s summary")
            device.key("KEYCODE_BACK")
            restored = device.wait(
                device.find(marker, clickable=True), "Originating action missing after Back"
            )
            after = bounds(restored)
            if after != before:
                raise RuntimeError(f"{tab} origin moved from {before} to {after}")
            checkpoint(f"{tab}: article {index[1]}, bounds {after} before and after Android Back.")
            return
        device.input("swipe", 540, 1740, 540, 900, 390)
    raise RuntimeError(f"No fully visible deep article was found for {tab}")


def verify_native_scroll(device):
    device.run("shell", "am", "force-stop", APP)
    device.launch()
    device.see("Open article Mars field report 1.", prefix=True)
    verify_deep_position(device, "Home", "Open article Mars field report ")
    device.press("Favourites")
    device.see("Saved articles")
    verify_deep_position(device, "Favourites", "Open saved article Mars field report ")


def offline_recovery(device, article_id):
    device.press("Home")
    device.see("Open article ", prefix=True)
    device.run("shell", "cmd", "connectivity", "airplane-mode", "enable")
    try:
        device.see("You’re offline")
        device.wait(
            lambda nodes: next((n for n in nodes if "Last updated" in label(n)), None),
            "Offline Home did not label the last successful retrieval",
        )
        device.enter("Search articles", "OrbitStep39MissingKeyword", keyboard=False)
        device.key("KEYCODE_BACK")
        device.see("Search unavailable offline")
        device.see("Retry")
        device.press("Favourites")
        only_saved(device)
        if saved_id(device) != article_id:
            raise RuntimeError("The saved ID changed while offline")
        device.press("Home")
        device.see("Search unavailable offline")
    finally:
        device.run("shell", "cmd", "connectivity", "airplane-mode", "disable")
    device.see("No discoveries found")
    checkpoint("AC-22/29 Android: offline feedback, a visible Retry and the saved ID survived in process. Reconnect completed the active search without a Retry tap.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("serial", help="ADB serial of a fresh Android emulator")
    phase = parser.add_mutually_exclusive_group()
    phase.add_argument("--offline", metavar="ARTICLE_ID", help="Resume with A's saved ID to test offline and reconnect")
    phase.add_argument("--resume-filtered", metavar=("TITLE", "PUBLISHER", "KEYWORD"), nargs=3, help="Resume from a verified live filtered list before saving")
    phase.add_argument("--resume-restarted", metavar="TITLE", help="Resume from A’s Favourites after a verified process restart")
    phase.add_argument("--native-scroll", action="store_true", help="Check deep-list return using the Step 39 fixture Metro bundle on a 1080 × 2280 emulator")
    args = parser.parse_args()
    if not args.serial.startswith("emulator-"):
        parser.error("This scenario requires an isolated Android emulator")
    android = Device(args.serial)
    if args.native_scroll:
        verify_native_scroll(android)
    elif args.offline:
        offline_recovery(android, args.offline)
    elif args.resume_restarted:
        verify_restarted_library(
            android,
            demo_account("A"),
            demo_account("B"),
            args.resume_restarted,
            android.run("shell", "pidof", APP).strip(),
            saved_id(android),
        )
    elif args.resume_filtered:
        if android.find("Search articles", node_class="android.widget.EditText")(android.nodes()) is not None:
            _, publisher, keyword = args.resume_filtered
            search_home(android, publisher, keyword)
        finish_journey(android, demo_account("A"), demo_account("B"), *args.resume_filtered)
    else:
        journey(android, demo_account("A"), demo_account("B"))
