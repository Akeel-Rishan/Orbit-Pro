# G5 academic release — Step 45 submission handoff

**State** · Public repository and optional local APK verified. **Package incomplete and not submitted.** The student-authored decisions, complete AI disclosure, narrated export and course confirmation are outstanding.

**Assignment** · IN3210 Assignment 2, index **234012C**, Space & Science with Smart Search. Deadline **13 December 2026, 11:59 PM Sri Lanka time (UTC+05:30)**. Rechecked all three pages of the original assignment PDF, SHA-256 `a47695ae4ac7d8138e6ab8dd5a44e72489d4ca89112c66a060314eeb906c9392`. Page 3 requires a public repository and the narrated demo. Its two parts are the app journey and a technical code walkthrough. The maximum is three minutes. A GitHub Release APK is optional. [Step 41 reconciliation](../assignment/assignment-traceability-matrix.md) · [Step 42 regression](step-42-clean-checkout-and-ci.md) · [Step 43 README](../../README.md) · [Step 44 APK verification](step-44-academic-android-release.md)

## Candidate and package checks

| Item | Result |
|---|---|
| Public candidate | `main` at `849769d7e3d245a9ecc0abdac82a80c6902c7dd3`, clean locally at entry. The only change since the APK build commit is its Step 44 report. App source, dependency lock, native project and CI configuration match the APK build revision. [Public repository][repo] · [Pinned candidate][candidate] |
| README and evidence | Anonymous GitHub rendered the README with Android setup, architecture, state-management rationale and five linked screenshots. Login, Home, Details, Favourites and Smart Search images fetched anonymously and matched the committed bytes. The public `AI_USAGE.md` fetched successfully. [Public disclosure][disclosure] |
| Compulsory student content | The README explicitly awaits three decisions in the student's words. The disclosure records verified Codex assistance and still awaits the student's account of AI use and a real correction with its rationale. Leave both open until that material is supplied and checked against the final public revision. |
| Release tag | Pending the final submission revision. No matching local tag and no public tags or GitHub Releases were found. |
| Optional APK | Local `output/apk/orbit-pro-academic-1.0-1-aba4aa4.apk`, package `com.orbitpro.academic` 1.0 (1), **72,665,680 bytes**. Built at `aba4aa49fb313f8d27a33924bac1fb488fcb1173` and tested on the Android emulator. SHA-256 rechecked as `640b6d550ea8cd0ac828fba08a774a2e910548d9177f860af6616c5f2a8b685c`. Local academic signature, no public APK attached. |
| Hosted verification and local retest | Candidate Product quality and dependency/secret scans passed. The hosted academic debug Gradle assembly failed with exit 1 and the upload was skipped. Anonymous job logs did not expose the Gradle cause. A fresh detached checkout of the public candidate completed the same academic debug assembly on Windows with the pinned SDK and Gradle cache in **7m 27s**, 201 tasks executed. The local result leaves the hosted failure unresolved. The Step 44 build revision with identical app and CI inputs passed all hosted jobs and its local signed release build. [Candidate CI][current-ci] · [Step 44 CI][apk-ci] |
| Other project limits | Physical-device AC-44 remains blocked. Android emulator evidence exists for the signed APK, including saved-item restart, search, Browser Back and logout. Full native accessibility, interrupted native storage, release refresh/storage and image permission evidence remain tracked in the assignment matrix. Pagination and durable article caching remain deferred. |

## Recording plan — target 2:55

Use the Step 44 signed academic APK and the matching pinned source. Set up the emulator or an authorized phone, verify the demo account from [DummyJSON's public auth example][dummyjson], prepare the editor tabs below, and record the student's microphone alongside the app and editor. Keep password entry and private notifications out of the recording. Rehearse with a current headline before recording. Step 44 used **Themis** with **European Spaceflight**, article `snapi:41418`. Choose another live match if the feed has moved on.

The prompts below describe verified code. Explain the choices in your own words during the recording.

| Target time | What to capture | Point to explain aloud |
|---|---|---|
| **0:00–0:10** | Show the Login screen with the secret hidden, tap Sign in, and show the demo identity and live Home cards. | This is the academic release for Space & Science. Home is admitted after the app verifies the demo identity. |
| **0:10–0:23** | Open the chosen story, show its title and publisher summary, then tap **Save** and show the confirmed saved state. | Details fetches the article separately by its canonical ID. Name the story so the assessor can recognize it after restart. |
| **0:23–0:44** | Show force-stop, then open Orbit Pro from the launcher. Once the verified Home returns, open Favourites and hold on the same saved article. | The saved reference survived a new app process and was restored for the same demo identity. Preserve app data and make both the stop and relaunch visible. |
| **0:44–1:00** | Open Home, type **Themis**, select **European Spaceflight**, and hold on the keyword, selected chip and matching headline. | The filter combines keyword and publisher. The live footage shows the interaction. The timing proof comes later from a controlled test. |
| **1:00–1:12** | Open [typed Details routes](../../src/navigation/routes.ts#L7) and [the independent Details query](../../src/navigation/DetailsRoute.tsx#L60). | React Navigation carries `articleId` only, and Details requests that ID even if Home has already fetched a list. |
| **1:12–1:23** | Open [store creation and middleware](../../src/app/store.ts#L21) and [discovery endpoints](../../src/features/discovery/index.ts#L61). | Redux Toolkit owns session and library state. RTK Query handles the discovery cache, request status and deduplication. Explain why that avoids a second list cache in the screen. |
| **1:23–1:31** | Open [protected credential write](../../src/infrastructure/auth/protectedSessionStore.ts#L44). | `react-native-keychain` keeps session credentials in platform-protected storage. The Redux state used by navigation describes session status and verified identity. |
| **1:31–1:40** | Open [per-user library key](../../src/features/favourites/snapshot.ts#L13) and [queued library operation](../../src/features/favourites/repository.ts#L29). | The key includes build, environment, provider and user. Writes serialize per key and the library stores the reference and timestamp through [AsyncStorage](../../src/infrastructure/storage/academicFavourites.ts#L7). |
| **1:40–1:57** | Show [the delay and input state](../../src/navigation/HomeRoute.tsx#L43), [timer and cleanup](../../src/navigation/HomeRoute.tsx#L69) and [empty input handling](../../src/navigation/HomeRoute.tsx#L169). | Raw text updates immediately. After the last meaningful edit, the trailing timer commits the trimmed keyword after **500 ms**. Clearing cancels the pending timer and returns to browsing. |
| **1:57–2:17** | Show [publisher chip handlers](../../src/navigation/HomeRoute.tsx#L358), [active query arguments](../../src/navigation/HomeRoute.tsx#L96) and [the API parameter mapping](../../src/features/discovery/articlePaging.ts#L25). | A chip uses the committed keyword right away, and pending text still commits on its original timer. For the shown example, the request has `search=Themis`, `news_site=European Spaceflight`, and `offset=0`. All omits `news_site`. |
| **2:17–2:40** | Show [RTK Query cache serialization](../../src/features/discovery/index.ts#L62), [the active result read](../../src/navigation/HomeRoute.tsx#L99), and [the no-results branch](../../src/navigation/HomeRoute.tsx#L264). | Cache identity changes with the effective keyword/publisher combination. `currentData` comes from the active arguments. A late response may update its old cache entry, while the screen continues to show the current combination. A successful empty search has its own no-results message. |
| **2:40–2:55** | Show the [AC-17 timing assertions](../../__tests__/homeFeed.test.tsx#L729), the [AC-19 coverage](../../__tests__/homeFeed.test.tsx#L968), and the passing terminal result below. | The test types `M`, `Ma`, `Mars` at 0, 150, and 300 ms. It asserts zero keyword calls at 799 ms overall and exactly one `Mars` call at 800 ms overall, 500 ms after the final edit. AC-19 confirms that an older completion cannot replace newer cards or errors. |

For visible restart evidence, show the launcher after force-stopping through Android App info. Alternatively, capture the terminal running `adb shell am force-stop com.orbitpro.academic` for the isolated test target, followed by tapping the app icon and opening Favourites. Keep the force-stop, launcher entry and recovered row in the export. Shorten only waiting time between observable events if needed.

Run this from the product root for the testing segment. This focused run was rechecked on the Step 44 build checkout with the same application and lockfile. It passed **4 tests** in one suite. The filter excluded the other 28 tests in that file.

```powershell
npm test -- --ci --runInBand --watch=false __tests__/homeFeed.test.tsx -t 'AC-1[79]'
```

## Export and course handoff

| Field | Prepared value or observed status |
|---|---|
| Course and index | IN3210 Assignment 2 · `234012C` |
| Repository URL | `https://github.com/Akeel-Rishan/Orbit-Pro` · public and verified anonymously. Recheck the final public commit after the student material is integrated. |
| Video URL/file and duration | Pending the student's narrated recording. No matching export or link was found in the workspace, the available assignment material, or the scoped Google Drive searches. No Android target was connected for a Step 45 capture. Actual duration, playback, microphone audio and assessor access remain unverified. |
| Optional APK | Omit unless the student chooses to publish or the course activity requests it. The exact local file and checksum are recorded above. |
| Destination and required form fields | The assignment PDF specifies the deliverables and deadline. The exact course activity URL and portal field rules were absent from the supplied brief. The University of Moratuwa public course search redirected to [Moodle login][moodle]. Use the actual IN3210 Assignment 2 activity or instructions supplied in class. |
| Portal response / receipt | **Not submitted.** No portal confirmation or receipt was observed. |

After recording, measure the exported file's actual duration and play it end to end. Confirm both parts, audible student narration, readable code, the visible restart and recovered row, and the absence of credentials, tokens or private notifications. Open the chosen video delivery link in a signed-out browser, or verify access using the assessor permissions specified by the course. Retest the actual final export if it is shortened.

For final handoff, supply the three authentic decisions, confirm the AI tools and uses, and describe one correction with the original suggestion, what changed, why and how it was checked. Also supply the export or playable link and the exact course activity URL or authenticated instructions. Once the candidate is complete, record its exact public commit and release tag, use the course's actual fields for the verified repository and video, and retain the portal confirmation and timestamp in Sri Lanka time. The student handles any personal login, MFA or declaration in the portal.

[repo]: https://github.com/Akeel-Rishan/Orbit-Pro
[candidate]: https://github.com/Akeel-Rishan/Orbit-Pro/tree/849769d7e3d245a9ecc0abdac82a80c6902c7dd3
[disclosure]: https://github.com/Akeel-Rishan/Orbit-Pro/blob/849769d7e3d245a9ecc0abdac82a80c6902c7dd3/AI_USAGE.md
[current-ci]: https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48994384055
[apk-ci]: https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48985884881
[moodle]: https://online.uom.lk/
[dummyjson]: https://dummyjson.com/docs/auth
