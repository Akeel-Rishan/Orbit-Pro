"""Print redacted pattern counts for a release APK and the app's Android log UID."""

import argparse
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile


PATTERNS = {
    "jwtLike": rb"eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}",
    "bearerValue": rb"(?i)\bbearer[ \t]+[A-Za-z0-9_.~+/=-]{16,}",
    "pemPrivateKey": rb"-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----",
    "credentialJsonValue": rb'(?i)"(?:password|accessToken|refreshToken)"\s*:\s*"[^"\r\n]{8,}"',
    "personalJsonValue": rb'(?i)"(?:firstName|lastName|email|phone|address)"\s*:\s*"[^"\r\n]{3,}"',
}


def patterns():
    result = dict(PATTERNS)
    for name in ("USER", "PASSWORD", "NAME"):
        value = os.environ.get(f"ORBIT_STEP40_DEMO_{name}")
        if value:
            result[f"exactDemo{name.title()}"] = re.escape(value.encode())
    return result


def counts(data, probes):
    return {name: len(re.findall(pattern, data)) for name, pattern in probes.items()}


def scan_apk(apk, probes):
    total = {name: 0 for name in probes}
    with ZipFile(apk) as archive:
        entries = [entry for entry in archive.infolist() if not entry.is_dir()]
        for entry in entries:
            for name, count in counts(archive.read(entry), probes).items():
                total[name] += count
    return {"archiveEntries": len(entries), "patternOccurrences": total}


def scan_log(serial, probes):
    adb = Path(os.environ["ANDROID_HOME"]) / "platform-tools" / "adb.exe"
    target = [str(adb), "-s", serial]
    query = subprocess.run(
        target + ["shell", "cmd", "package", "list", "packages", "-U", "com.orbitpro.academic"],
        capture_output=True,
        timeout=10,
        check=True,
    ).stdout
    uid = re.search(rb"package:com\.orbitpro\.academic uid:(\d+)", query)
    if not uid:
        raise SystemExit("Release package UID unavailable")
    raw = subprocess.run(
        target + ["logcat", "-d", "-b", "main", "-b", "system", "-b", "crash",
                  "--uid=" + uid[1].decode(), "-v", "brief"],
        capture_output=True,
        timeout=25,
        check=True,
    ).stdout
    # Raw log records are kept only in memory. No matched text is printed.
    return {"lines": len(raw.splitlines()), "patternOccurrences": counts(raw, probes)}


def scan_hermes(apk, compiler, probes):
    with ZipFile(apk) as archive, TemporaryDirectory(prefix="orbit-step40-hermes-") as folder:
        bytecode = Path(folder) / "release.hbc"
        bytecode.write_bytes(archive.read("assets/index.android.bundle"))
        decoded = subprocess.run(
            [str(compiler), "-b", "-dump-bytecode", str(bytecode)],
            capture_output=True,
            timeout=30,
            check=True,
        ).stdout
    return counts(decoded, probes)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path)
    parser.add_argument("--serial", help="Android device on which the release scenario ran")
    parser.add_argument("--map", dest="source_map", type=Path)
    parser.add_argument("--hermesc", type=Path)
    args = parser.parse_args()
    selected = patterns()
    result = {"apk": scan_apk(args.apk, selected)}
    if args.source_map:
        result["buildSourceMap"] = counts(args.source_map.read_bytes(), selected)
    if args.hermesc:
        result["decodedHermes"] = scan_hermes(args.apk, args.hermesc, selected)
    if args.serial:
        result["releaseUidLogcat"] = scan_log(args.serial, selected)
    print(json.dumps(result, indent=2))
