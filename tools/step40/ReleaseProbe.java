package org.orbitpro.step40;

import android.app.Activity;
import android.app.Instrumentation;
import android.app.UiAutomation;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.view.accessibility.AccessibilityNodeInfo;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.HashSet;
import java.util.Set;
import java.util.function.Predicate;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class ReleaseProbe extends Instrumentation {
    private static final String APP = "com.orbitpro.academic";
    private static final String ACTIVITY = APP + "/com.orbitpro.dev.MainActivity";
    private Bundle options;
    private UiAutomation ui;

    @Override public void onCreate(Bundle args) {
        super.onCreate(args);
        options = args;
        start();
    }

    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            ui = getUiAutomation();
            AccessibilityServiceInfo info = ui.getServiceInfo();
            info.flags |= AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
            ui.setServiceInfo(info);
            switch (options.getString("mode", "")) {
                case "cold": cold(); break;
                case "login": login(); break;
                case "browse": browse(); break;
                case "offline": offline(); break;
                case "logout": logout(); break;
                case "library": library(); break;
                default: throw new IllegalArgumentException("unknown mode");
            }
            finish(Activity.RESULT_OK, result);
        } catch (Throwable problem) {
            result.putString("stream", "\nStopped: " + problem.getClass().getSimpleName()
                + (problem instanceof AssertionError ? " " + problem.getMessage() : "") + "\n");
            finish(Activity.RESULT_CANCELED, result);
        }
    }

    private void emit(String line) {
        Bundle result = new Bundle();
        result.putString("stream", "\n" + line + "\n");
        sendStatus(0, result);
    }

    private String shell(String command) throws Exception {
        ParcelFileDescriptor fd = ui.executeShellCommand(command);
        try (InputStream stream = new ParcelFileDescriptor.AutoCloseInputStream(fd)) {
            return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private AccessibilityNodeInfo root() {
        AccessibilityNodeInfo node = ui.getRootInActiveWindow();
        if (node == null || !APP.contentEquals(node.getPackageName())) return null;
        return node;
    }

    private String label(AccessibilityNodeInfo node) {
        CharSequence description = node.getContentDescription();
        return description != null ? description.toString() : String.valueOf(node.getText());
    }

    private AccessibilityNodeInfo find(Predicate<AccessibilityNodeInfo> match) {
        return findUnder(root(), match);
    }

    private AccessibilityNodeInfo findUnder(AccessibilityNodeInfo start,
                                               Predicate<AccessibilityNodeInfo> match) {
        if (start == null) return null;
        ArrayDeque<AccessibilityNodeInfo> pending = new ArrayDeque<>();
        pending.add(start);
        while (!pending.isEmpty()) {
            AccessibilityNodeInfo node = pending.removeFirst();
            if (node.isVisibleToUser() && match.test(node)) return node;
            for (int i = 0; i < node.getChildCount(); i++) {
                AccessibilityNodeInfo child = node.getChild(i);
                if (child != null) pending.add(child);
            }
        }
        return null;
    }

    private Predicate<AccessibilityNodeInfo> action(String text, boolean prefix) {
        return node -> node.isEnabled() && node.isClickable()
            && (prefix ? label(node).startsWith(text) : label(node).equals(text));
    }

    private Predicate<AccessibilityNodeInfo> field(String text) {
        return node -> node.isEditable() && node.isEnabled() && label(node).startsWith(text);
    }

    private AccessibilityNodeInfo waitFor(Predicate<AccessibilityNodeInfo> match, String marker) {
        AccessibilityNodeInfo node = poll(match, 25000);
        if (node != null) return node;
        throw new AssertionError("missing " + marker);
    }

    private AccessibilityNodeInfo poll(Predicate<AccessibilityNodeInfo> match, long milliseconds) {
        long deadline = SystemClock.elapsedRealtime() + milliseconds;
        do {
            AccessibilityNodeInfo node = find(match);
            if (node != null) return node;
            SystemClock.sleep(40);
        } while (SystemClock.elapsedRealtime() < deadline);
        return null;
    }

    private void click(String text, boolean prefix) {
        AccessibilityNodeInfo node = waitFor(action(text, prefix), text);
        if (!node.performAction(AccessibilityNodeInfo.ACTION_CLICK)) {
            throw new AssertionError("could not activate " + text);
        }
    }

    private void setText(String field, String value) {
        Bundle args = new Bundle();
        args.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, value);
        if (!waitFor(field(field), field).performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, args)) {
            throw new AssertionError("could not edit field");
        }
    }

    private void cold() throws Exception {
        boolean restored = options.getBoolean("restored", false)
            || "true".equals(options.getString("restored"));
        int samples = Integer.parseInt(options.getString("samples", "7"));
        for (int i = 1; i <= samples; i++) {
            shell("am force-stop " + APP);
            SystemClock.sleep(500);
            long start = SystemClock.elapsedRealtime();
            shell("am start -n " + ACTIVITY);
            waitFor(restored ? field("Search articles") : field("Username"), "local input");
            long local = SystemClock.elapsedRealtime() - start;
            emit("cold " + i + " local_ms=" + local);
            if (restored) {
                waitFor(action("Open article ", true), "live article");
                emit("cold " + i + " feed_ms=" + (SystemClock.elapsedRealtime() - start));
            }
        }
    }

    private void login() throws Exception {
        File file = new File(getContext().getFilesDir(), "demo-login");
        String user;
        String password;
        try (BufferedReader input = new BufferedReader(new FileReader(file))) {
            user = input.readLine();
            password = input.readLine();
        } finally {
            file.delete();
        }
        if (user == null || password == null) throw new AssertionError("demo input");
        shell("am start -n " + ACTIVITY);
        setText("Username", user);
        setText("Password", password);
        click("Sign in", false);
        waitFor(action("Open article ", true), "live signed-in feed");
        emit("login and live feed observed");
    }

    private long pss() throws Exception {
        Matcher match = Pattern.compile("TOTAL PSS:\\s*(\\d+)").matcher(
            shell("dumpsys meminfo " + APP));
        if (!match.find()) throw new AssertionError("PSS sample unavailable");
        return Long.parseLong(match.group(1));
    }

    private void captureVisibleArticles(Set<String> articles) {
        find(node -> {
            if (action("Open article ", true).test(node)) articles.add(label(node));
            return false;
        });
    }

    private void homeTop() throws Exception {
        if (find(action("Back", false)) != null) {
            shell("input keyevent KEYCODE_BACK");
            waitFor(node -> action("Open article ", true).test(node)
                || field("Search articles").test(node), "Home after Back");
        }
        for (int i = 0; i < 14 && find(field("Search articles")) == null; i++) {
            shell("input swipe 540 760 540 1720 420");
            SystemClock.sleep(350);
        }
        waitFor(field("Search articles"), "Home search field");
    }

    private void frameStats(int cycle) throws Exception {
        String summary = shell("dumpsys gfxinfo " + APP);
        for (String line : summary.split("\\R")) {
            String value = line.trim();
            if (value.matches("^(Total frames rendered|Janky frames|50th percentile|95th percentile|Number Missed Vsync):.*")) {
                emit("cycle " + cycle + " " + value);
            }
        }
        String current = shell("dumpsys gfxinfo " + APP + " framestats");
        int intendedVsyncColumn = -1;
        int completionColumn = -1;
        int completed = 0;
        int slow = 0;
        for (String line : current.split("\\R")) {
            if (line.startsWith("Flags,")) {
                String[] header = line.split(",");
                intendedVsyncColumn = -1;
                completionColumn = -1;
                for (int column = 0; column < header.length; column++) {
                    if (header[column].equals("IntendedVsync")) intendedVsyncColumn = column;
                    if (header[column].equals("FrameCompleted")) completionColumn = column;
                }
            } else if (intendedVsyncColumn > 0 && completionColumn > intendedVsyncColumn
                       && line.startsWith("0,")) {
                String[] parts = line.split(",");
                if (parts.length <= completionColumn) continue;
                long interval = Long.parseLong(parts[completionColumn])
                    - Long.parseLong(parts[intendedVsyncColumn]);
                if (interval > 0 && interval < 10000000000L) {
                    completed++;
                    if (interval > 16666667) slow++;
                }
            }
        }
        emit("cycle " + cycle + " recent_60hz_frames=" + completed + " over_16_67ms=" + slow);
    }

    private void browse() throws Exception {
        int cycles = Integer.parseInt(options.getString("cycles", "3"));
        homeTop();
        waitFor(action("Open article ", true), "initial article");
        emit("before pss_kib=" + pss());
        for (int cycle = 1; cycle <= cycles; cycle++) {
            shell("dumpsys gfxinfo " + APP + " reset");
            long start = SystemClock.elapsedRealtime();
            Set<String> visibleArticles = new HashSet<>();
            captureVisibleArticles(visibleArticles);
            for (int i = 0; i < 2; i++) {
                shell("input swipe 540 1700 540 790 420");
                SystemClock.sleep(350);
                captureVisibleArticles(visibleArticles);
            }
            long peak = pss();
            click("Open article ", true);
            waitFor(action("Back", false), "Details Back action");
            AccessibilityNodeInfo detail = poll(node -> {
                String value = label(node);
                return value.startsWith("Publisher") && value.endsWith("summary")
                    || action("Retry", false).test(node);
            }, 30000);
            if (detail == null) {
                emit("cycle " + cycle + " detail=still_pending_at_30s");
            } else if (label(detail).equals("Retry")) {
                emit("cycle " + cycle + " detail=recoverable_error");
            } else {
                emit("cycle " + cycle + " detail=summary_ready");
                if (cycle == 1) {
                    AccessibilityNodeInfo save = find(action("Save to favourites", false));
                    if (save != null) {
                        save.performAction(AccessibilityNodeInfo.ACTION_CLICK);
                        waitFor(action("Remove from favourites", false), "saved action");
                        emit("favourite save observed");
                    }
                }
            }
            peak = Math.max(peak, pss());
            homeTop();
            setText("Search articles", cycle % 2 == 1 ? "Mars" : "Moon");
            waitFor(action("Clear search", false), "committed search controls");
            SystemClock.sleep(650);
            long chooseBy = SystemClock.elapsedRealtime() + 12000;
            AccessibilityNodeInfo chip = null;
            while (chip == null && SystemClock.elapsedRealtime() < chooseBy) {
                AccessibilityNodeInfo rail = find(node -> {
                    String id = node.getViewIdResourceName();
                    return id != null && id.endsWith("publisher-filters");
                });
                chip = findUnder(rail, node -> node.isEnabled() && node.isClickable()
                    && !label(node).equals("All") && !label(node).equals("null"));
                if (chip == null) SystemClock.sleep(120);
            }
            if (chip != null) {
                String publisherMarker = "Publisher: " + label(chip);
                chip.performAction(AccessibilityNodeInfo.ACTION_CLICK);
                waitFor(node -> label(node).equals(publisherMarker), "selected publisher");
                AccessibilityNodeInfo filtered = poll(node -> action("Open article ", true).test(node)
                    || action("Retry", false).test(node) || label(node).equals("No discoveries found"),
                    30000);
                emit("cycle " + cycle + " filtered=" + (filtered == null ? "still_pending_at_30s"
                    : action("Open article ", true).test(filtered) ? "articles_ready"
                    : label(filtered).equals("No discoveries found") ? "empty" : "recoverable_error"));
            } else {
                emit("cycle " + cycle + " filtered=publisher_unavailable");
            }
            captureVisibleArticles(visibleArticles);
            peak = Math.max(peak, pss());
            click(chip == null ? "Clear search" : "Clear all", false);
            waitFor(action("Open article ", true), "default feed after reset");
            long home = pss();
            emit("cycle " + cycle + " elapsed_ms=" + (SystemClock.elapsedRealtime() - start)
                + " sampled_peak_pss_kib=" + Math.max(peak, home) + " home_pss_kib=" + home
                + " observed_distinct_cards=" + visibleArticles.size());
            frameStats(cycle);
        }
        SystemClock.sleep(65000);
        emit("settled pss_kib=" + pss());
    }

    private void offline() throws Exception {
        homeTop();
        try {
            shell("cmd connectivity airplane-mode enable");
            waitFor(node -> label(node).contains("offline"), "offline indicator");
            setText("Search articles", "OrbitStep40OfflineProbe");
            waitFor(node -> label(node).equals("Search unavailable offline"), "offline search failure");
            waitFor(action("Retry", false), "offline Retry");
            emit("uncached offline search and Retry observed");
        } finally {
            shell("cmd connectivity airplane-mode disable");
        }
        waitFor(node -> label(node).equals("No discoveries found"), "reconnected search");
        click("Clear search", false);
    }

    private void logout() throws Exception {
        library();
        click("Profile", false);
        click("Sign out", false);
        waitFor(node -> label(node).equals("Signed out on this device"), "local sign-out");
        shell("am force-stop " + APP);
        shell("am start -n " + ACTIVITY);
        waitFor(field("Username"), "signed-out cold restart");
        emit("saved row, confirmed sign-out and signed-out restart observed");
    }

    private void library() {
        click("Favourites", false);
        waitFor(action("Open saved article ", true), "saved row");
        emit("admitted account's saved row observed");
    }
}
