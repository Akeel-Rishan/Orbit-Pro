# IN3210 Assignment 2 — Orbit Pro traceability and readiness

**Step 41 assessment · 12 December 2026 (Asia/Colombo).** Not all compulsory obligations are evidenced. This matrix accounts for all **100 base marks** and tracks the one selected bonus separately. Category weights identify the source rubric. They do not award marks.

## Source and assessed revision

| Item | Verified basis |
|---|---|
| Original assignment | Read and visually checked all three pages of the local `IN3210_Assignment_2_React_Native.pdf` from Downloads. SHA-256 `a47695ae4ac7d8138e6ab8dd5a44e72489d4ca89112c66a060314eeb906c9392`. Page 1 gives topic mapping and twist. Page 2 gives core requirements, bonus and AI obligations. Page 3 gives submission, rubric and deadline. The PDF says **13 December 2026, 11:59 PM**. The project records Asia/Colombo. |
| Index and API | Index **234012C** gives final numeric digit **2 → Space & Science** and preceding numeric digit **1 → Smart Search**. The PDF names **Spaceflight News API** as a suggested source for this domain. The checked-in [endpoint configuration][public-endpoints] uses it, so the conditional README justification for a different API does not apply. |
| Step 04 baseline | No Step 04 matrix was present in the workspace or Git history. The [recorded source gap][step04] names this path for the outstanding matrix. Step 41 creates it using the original PDF, the [Step 03 ledger][ledger], [academic scope][prd], [acceptance catalogue][scenarios], and [Step 39][s39] and [Step 40][s40] evidence with their supporting reports. |
| **R** · checkout and public revision | Branch `main`, commit `57c96b688d60a3005834fbb8c07a974bab550af0`. Worktree and index were clean at entry. Anonymous GitHub API and raw README returned HTTP 200, the API reported public visibility, and anonymous `git ls-remote` returned the same `main` SHA. [Public source][github] |
| **B** · native evidence baseline | `10c95d2684bd62bf30990cff6c122a502e9f27ad`. `git diff --name-status B R -- src App.tsx android ios package.json package-lock.json index.js index.academic-release.js` returned no paths when expanded with those SHAs. The intervening commit contains verification reports, test changes and audit tools. Steps 39–40 can therefore support matching product behaviour on R. Earlier native results are supplementary where intervening UI changed. |
| Academic builds | `academicDebug` · `com.orbitpro.dev` · development and native Android 16 emulator journey. `academicRelease` · `com.orbitpro.academic` · academic-release · version 1.0 (1), x86_64 emulator. Step 40 measured the locally signed release APK with SHA-256 `c41fa5e77ba8cf3f4d9ffcbc341be7fd34d06095d3e5e6b076e9e5a9db4f28e4`. [Build variants][config] · [Step 40 artifact][s40] |
| **S** · Step 42 candidate | `main`, commit `80d2f87ea09cf0d9c666bdfacc8171a696f96cbd`. The candidate adds only this matrix to R. Anonymous GitHub API resolved public `main` to S. A clean clone passed the locked install, formatting, lint, TypeScript and **229 tests in 18 suites**. All three GitHub Actions jobs passed on S. [Step 42 report][s42] · [GitHub Actions][ci42] |
| **T** · Step 43 documentation and captures | Documentation worktree on `093efdfc11e74dac82c4bb42c6bde21eb7172ffe`. Product sources and locks match S. The five captures use the Step 42 `academicRelease` APK, verified before local emulator signing, on a Pixel 4 AVD running Android 16 at 1080 × 2280. Login and Home used 440 dpi. Details, Favourites and Smart Search used 320 dpi to fit the complete article and actions. The live story was `snapi:41418` from European Spaceflight. The README rendering loaded all five images at 420 px. [README captures][readme-captures] |

**Verdicts.** **PASS** means inspectable evidence at R, S or T, or native evidence at B with the relevant product sources unchanged. **FAIL** includes a missing compulsory deliverable even if its due step is later. **BLOCKED** identifies an unavailable platform, failed evidence capture or unresolved verification dependency. **DEFERRED** applies only to optional work. **Source**, **fixture**, **live provider**, **native Android**, and **artifact** identify the proof type.

| PDF rubric category | Base weight | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|---:|
| Authentication and validation | 15 | 7 | 0 | 0 |
| Navigation | 10 | 5 | 0 | 0 |
| API integration and data display | 15 | 9 | 0 | 0 |
| State management and persistence | 15 | 8 | 0 | 0 |
| Smart Search | 10 | 4 | 0 | 0 |
| UI/UX and responsiveness | 10 | 7 | 0 | 0 |
| Code quality and best practices | 15 | 7 | 0 | 0 |
| Git history, README and key decisions | 5 | 11 | 3 | 0 |
| Narrated demo | 5 | 0 | 12 | 0 |
| **Rubric subtotal** | **100** | **58** | **15** | **0** |
| Course submission checkpoint | — | 0 | 1 | 0 |
| **All compulsory rows** | **100** | **58** | **16** | **0** |

Zero compulsory rows are deferred. The 16 failed checks are outstanding submission artifacts or evidence. The separate project gate has 13 PASS and 6 BLOCKED rows. The selected dark-mode bonus is **PASS**.

## Compulsory assignment matrix

### Authentication and validation · 15

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| A01 · p. 2 §1, p. 3 | Validate registration with useful errors · [AC-04][ac04] | [Auth form][forms] and [rules][rules] | R fixture covers blanks, email format, matching confirmation and a single submit. [Form tests][t-auth] | PASS | — |
| A02 · p. 2 §1 | Simulate registration through DummyJSON and return to Login · [AC-04][ac04] | [DummyJSON adapter][dummy] and [Auth navigator][authnav] | B live Android submission returned with a simulation notice and no private tabs. [Step 39][s39] | PASS | — |
| A03 · p. 2 §1, p. 3 | Validate Login and explain failure · [AC-01][ac01], [AC-03][ac03] | [Auth form][forms] and [rules][rules] | B native blank errors. R fixture proves zero invalid network calls and distinct credential, timeout and rate-limit messages. [Step 39][s39] · [Form tests][t-auth] | PASS | — |
| A04 · p. 2 §1 | Authenticate with DummyJSON and enter Home after success · [AC-02][ac02] | [Adapter][dummy] and [root navigator][rootnav] | B native and live-provider Login opened Home. Fixture verifies identity before secure commit. [Step 39][s39] · [Step 40][s40] | PASS | — |
| A05 · p. 2 §1 | Show the authenticated user’s actual name in header or Profile · [FR-SET-01][set01] | [Home][home] and [Profile][profile] | B native demo identity verified in Home and Profile. [Step 39][s39] | PASS | — |
| A06 · p. 2 §1 | Store tokens only in Keychain/Keystore · [FR-AUTH-03][auth03] | [Protected session adapter][protected] | R source uses Android Keystore-backed AES-GCM. B native release verified protected restore and rejected release `run-as`. Step 24 confirms physical debug readback and protected refresh. [Step 24][s24] · [Step 40][s40] | PASS | — |
| A07 · p. 2 §1 | Logout clears the session · [AC-07][ac07] | [Auth controller][authcontroller] and [protected adapter][protected] | B native sign-out, Android Back and force-stop/relaunch held Login. R fixtures cover clearance and stale work. [Step 39][s39] · [Step 40][s40] | PASS | — |

### Navigation · 10

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| N01 · p. 2 §2 | Approved navigation library and separate auth flow · [FR-NAV-01][nav01] | [Root][rootnav] and [Auth navigator][authnav] | R source and route fixtures show React Navigation and separate session flows. B native signed-out and signed-in routes. [Step 39][s39] | PASS | — |
| N02 · p. 2 §2 | Home bottom tab · [FR-NAV-01][nav01] | [Private navigator][privatenav] | B native live Home tab after admission. [Step 39][s39] | PASS | — |
| N03 · p. 2 §2 | Favourites bottom tab · [FR-NAV-01][nav01] | [Private navigator][privatenav] | B native saved-item journey and Back to Favourites. [Step 39][s39] | PASS | — |
| N04 · p. 2 §2 | Home opens Details on a stack · [AC-14][ac14] | [Private navigator][privatenav] | B native article open and Back preserved Home context. [Step 39][s39] | PASS | — |
| N05 · p. 2 §§2, 4 | Type route params and pass only an item ID to Details · [AC-14][ac14] | [Route types][routes] and [Details][details] | R typecheck and fixture assert canonical ID only and reject invalid IDs. [Step 29][s29] · [Detail tests][t-detail] | PASS | — |

### API integration and data display · 15

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| D01 · p. 1 | Assigned Space & Science domain with a public API · [FR-DISC-01][disc01] | [Content endpoint][public-endpoints] and [discovery API][discovery] | R source uses the suggested Spaceflight News API. B Android rendered live NASA results. [Step 39][s39] | PASS | — |
| D02 · p. 2 §3 | Cards show an image or icon · [AC-09][ac09] | [Article visual][visual] | R fixtures prove approved-image and missing-image placeholder paths. B native live cards rendered. [Home fixtures][t-home] · [Step 39][s39] | PASS | — |
| D03 · p. 2 §3 | Cards show a title · [AC-09][ac09] | [Feed card][card] | B live native card and R ordered-card fixture. [Step 39][s39] · [Home fixtures][t-home] | PASS | — |
| D04 · p. 2 §3 | Cards show a description or status · [AC-09][ac09] | [Feed card][card] | R fixture asserts summary or an unavailable status and retains provider attribution. [Home fixtures][t-home] | PASS | — |
| D05 · p. 2 §3 | Show initial loading · [AC-10][ac10] | [Home][home] | R fixture holds the provider response and sees loading. [Home fixtures][t-home] · [Step 39][s39] | PASS | — |
| D06 · p. 2 §3 | Distinguish request error from successful empty data · [AC-10][ac10] | [Home][home] | R fixture verifies transient and malformed-data errors. [Step 39][s39] | PASS | — |
| D07 · p. 2 §3 | Offer a working Retry after error · [AC-10][ac10] | [Home][home] and [recovery][recovery] | R real-store fixture retries the same effective first page and recovers. [Home fixtures][t-home] | PASS | — |
| D08 · p. 2 §3 | Show a distinct empty feed · [AC-10][ac10] | [Home][home] | R fixture observes empty on valid zero items. [Home fixtures][t-home] | PASS | — |
| D09 · p. 2 §4 | Details independently fetches the chosen item · [AC-14][ac14] | [Details][details] and [discovery API][discovery] | R fixture proves a separate canonical-ID request with a cold list cache. B live Details rendered the selected article and source attribution. [Detail tests][t-detail] · [Step 39][s39] | PASS | — |

### State management and persistence · 15

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| S01 · p. 2 §5 | Use Redux Toolkit · [NFR-08][nfr08] | [Store][store] and [package manifest][pkg] | R source and real-store tests exercise scoped reducers and selectors. [Step 38][s38] | PASS | — |
| S02 · p. 2 §5 | Use a supported async state approach · [NFR-08][nfr08] | [Discovery RTK Query][discovery] and [store middleware][store] | R fixture exercises cache identity, retries, expiry and late results. The README explanation is tracked in G11. [Discovery tests][t-api] | PASS | — |
| S03 · p. 2 §6 | Add a favourite from the list · [AC-23][ac23] | [Home][home] and [shared toggle][favctl] | R Home fixture proves acknowledgement and shared saved state. Earlier native Step 31 records Home save and SQLite write. [Favourite tests][t-fav] · [Step 31][s31] | PASS | — |
| S04 · p. 2 §6 | Remove a favourite from the list · [AC-23][ac23], [AC-24][ac24] | [Home][home] and [shared toggle][favctl] | R Home fixture clicks Remove on a confirmed save, checks the cleared UI and rereads an empty snapshot. A stale Retry cannot resurrect the entry. [Favourite tests][t-fav] | PASS | — |
| S05 · p. 2 §§4, 6 | Add a favourite from Details · [AC-23][ac23] | [Details][details] and [shared toggle][favctl] | B native live Details displayed save confirmation and the one saved row. [Step 39][s39] | PASS | — |
| S06 · p. 2 §§4, 6 | Remove a favourite from Details · [AC-23][ac23] | [Details][details] and [shared toggle][favctl] | R fixture removes in Details, checks Home unset and rereads the empty snapshot. Earlier native Step 31 also observed removal. [Favourite tests][t-fav] · [Step 31][s31] | PASS | — |
| S07 · p. 2 §6 | Show the saved collection in Favourites · [FR-FAV-02][fav02] | [Favourites][fav] | B native single row and open-from-saved route. [Step 39][s39] | PASS | — |
| S08 · p. 2 §6 | Saved item survives an app-process restart · [AC-05][ac05] | [Library repository][favrepo] and [Favourites][fav] | B native force-stop moved PID 8282 to 9147 without clearing data. A re-opened the only saved ID `snapi:41402`, “Basic Object Motion.” Release re-admission also restored the retained row. [Step 39][s39] · [Step 40][s40] | PASS | — |

### Smart Search twist · 10

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| M01 · p. 1 | Implement the assigned Smart Search twist · [FR-SRCH-01][srch01], [AC-18][ac18] | [Home][home] | Original mapping for index 234012C and R implementation. [Search evidence][g3] | PASS | — |
| M02 · p. 1 | Debounce keyword search instead of calling on each key · [AC-17][ac17] | [Home][home] | R fake timer sends zero keyword requests at 499 ms after the last edit and one Mars request at 500 ms. B native search returned a live result. [Home fixtures][t-home] · [Step 39][s39] | PASS | — |
| M03 · p. 1 | Filter chips work with the keyword · [AC-18][ac18] | [Home][home] and [discovery API][discovery] | R fixture asserts combined request args. B native `Object` plus NASA returned “Basic Object Motion,” with selection retained on Back. [Step 39][s39] | PASS | — |
| M04 · p. 1 | Show a clear no-match state · [AC-20][ac20] | [Home][home] | R fixture proves successful empty and a broadening action. B release live filtered runs reached the no-match state. [Home fixtures][t-home] · [Step 40][s40] | PASS | — |

### UI/UX and responsiveness · 10

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| U01 · p. 2 §7 | Apply a consistent visual system · [NFR-04][nfr04] | [Theme tokens][tokens] and [shared controls][actions] | R source shows shared roles across screens. Native Android appearance evidence includes Light and Dark. [Theme verification][theme] · [Step 39][s39] | PASS | — |
| U02 · p. 2 §7 | Feather icons throughout the app UI · [NFR-04][nfr04] | [Feather wrapper][feather] and [navigation][privatenav] | R source uses Feather for app action and state glyphs. Step 37 native glyph checks and the R release package’s Feather font support the implementation. [Theme verification][theme] · [Step 37][s37] | PASS | — |
| U03 · p. 2 §7 | Responsive layout across screen sizes · [AC-40][ac40] | [Route frame][frame] and [shared controls][actions] | B/R hash-matched release at two Android portrait sizes showed usable controls. The narrow layout exposed Register by scrolling. Full landscape keyboard and iOS coverage remain P14. | PASS | — |
| U04 · p. 2 §7 | Meet the assessed platform touch minimum of 48 dp on Android · [NFR-03][nfr03] | [Control target metrics][metrics] and [tab controls][privatenav] | R source and B/R release recheck show measured representative controls at least 48 × 48 dp when fully exposed. The PDF’s 44 pt iOS target remains unmeasured. See P14. | PASS | — |
| U05 · p. 2 §7 | Central colour tokens · [NFR-04][nfr04] | [Theme tokens][tokens] and [Profile][profile] | R source uses semantic palette roles for Light and Dark. [Theme verification][theme] | PASS | — |
| U06 · p. 2 §7 | Central spacing tokens · [NFR-04][nfr04] | [Theme tokens][tokens] and [shared controls][actions] | R source uses shared spacing in forms, screens and controls. [Theme verification][theme] | PASS | — |
| U07 · p. 2 §7 | Central typography tokens · [NFR-04][nfr04] | [Theme tokens][tokens] and [route frame][frame] | R source centralizes heading, body and action styles. B/R native 150% registration button grew to 72 dp. | PASS | — |

The targeted Step 41 recheck installed the Step 40 APK on the isolated Pixel 4 AVD (Android 16). With `adb shell wm size`, `wm density`, and `settings put system font_scale`, it checked portrait at **320 × 640 dp, 150%** and **approximately 393 × 829 dp, 100%**. After launching the normal app and using the existing public demo sign-in probe, UI Automator measured Sign in and the password visibility control at a 48 dp minimum. The signed-in tab heights were **94 dp** at the smaller size and **80 dp** at the larger size. The smallest measured All chip was **69.5 × 48 dp**. At 150%, Register initially showed a clipped 11.5 dp slice at the viewport edge and measured **272 × 48 dp** after scrolling it fully into view. Registration’s confirmation field and submit action were reachable at **258 × 48 dp** and **272 × 72 dp** respectively. These are device hierarchy bounds for the sampled controls. [Release lineage and Android probe][s40]

### Code quality and best practices · 15

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| C01 · p. 1 | Build with React Native CLI or Expo · [NFR-12][nfr12] | [Package scripts][pkg] and [Android build][androidbuild] | S uses React Native CLI and passed clean Gradle release assembly and lint. B supplied native launch evidence. [Step 42][s42] · [Step 40][s40] | PASS | — |
| C02 · pp. 2–3 | Use TypeScript for application logic · [NFR-08][nfr08] | [Strict TS config][ts] and [application root][app] | S passed strict TypeScript in the clean clone and hosted Product quality. The JS registration shims and native platform/build files serve their toolchains. [Step 42][s42] | PASS | — |
| C03 · p. 2 §8 | Use a feature-based structure · [NFR-08][nfr08] | [Auth][authcontroller], [discovery][discovery] and [favourites][favrepo] | R source has separate feature modules and typed boundaries. [Module-boundary rules][boundaries] | PASS | — |
| C04 · p. 3 | Keep API calls, state and UI separate with reusable code · [NFR-08][nfr08] | [Provider adapter][dummy], [store][store] and [UI][home] | R source and fixtures exercise replaceable adapters, independent stores and shared controls. [Step 38][s38] | PASS | — |
| C05 · p. 3 | Follow readable repository conventions · [NFR-08][nfr08] | [ESLint rules][boundaries], [format scripts][pkg] and [TS config][ts] | R source inspection and S clean-checkout formatter and type checks. [Step 42][s42] | PASS | — |
| C06 · p. 2 §8 | ESLint with zero errors · [NFR-08][nfr08] | [Quality gate][pkg] | S passed ESLint with zero warnings in the clean clone and hosted Product quality. [Step 42 CI][ci42] | PASS | — |
| C07 · p. 2 §8 | At least three meaningful Jest and/or Maestro tests · [NFR-09][nfr09] | [Form][t-auth], [discovery][t-api] and [library][t-fav] test files | S reran the named cases below in the 229-test suite. The PDF allows Jest alone. [Step 42][s42] | PASS | — |

Three named cases are **“Login validates on submit, focuses the first invalid field, and revalidates flagged entries”**, **“AC-17 sends only Mars at 800 ms and restores search and results after Details Back”**, and **“AC-24 accepts Save / Remove / Save in order and serializes an overlapping save of another article”**. The tests respectively assert no provider call for invalid input, the exact debounce boundary, and the recovered durable state after delayed writes. [Forms][t-auth] · [Home][t-home] · [Favourites][t-fav]

### Git history, README and key decisions · 5

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| G01 · p. 3 | Public GitHub repository link · [Academic gate][gate] | [GitHub repository][github] | R unauthenticated repository API returned public visibility and HTTP 200. | PASS | Recheck the final submitted link in Step 44/45. |
| G02 · p. 3 | Include application source in the public repo · [Academic gate][gate] | [Public source tree][github-tree] | Public `main` matched S, which has identical product source, lockfile and platform projects to R. The detached clone built from the committed inputs. [Step 42][s42] | PASS | Recheck submitted SHA in Step 44/45. |
| G03 · p. 3 | Genuine incremental feature-based Git history · [Academic gate][gate] | [Public history][github-history] | R's public history includes `805f20f` navigation, `08fb1dc` DummyJSON, `a806e33` protected sessions, `d3cd7cd` discovery endpoints and `4d2363b` reconnect. Local inspection at T found 31 baseline commits and preserved that history. | PASS | — |
| G04 · p. 3 | README setup steps · [Academic gate][gate] | [README][readme] | T explains pinned tools, locked install, Metro, the academic debug run and verification commands. S reproduced the install and CI built academic debug. The emulator used public provider guidance to sign in. [Step 42][s42] | PASS | — |
| G05 · p. 3 | README Login screenshot · [Academic gate][gate] | [Login PNG][login-image] | T verified empty Username and Password fields before public demo sign-in. The README renders the capture with alt text and a caption. | PASS | — |
| G06 · p. 3 | README Home screenshot · [Academic gate][gate] | [Home PNG][home-image] | T live Home shows European Spaceflight and NASA cards with publisher and date. The README renders the capture with alt text and a caption. | PASS | — |
| G07 · p. 3 | README Details screenshot · [Academic gate][gate] | [Details PNG][details-image] | T opened `snapi:41418` from Home. The capture shows title, publisher summary, Save and the original-source button after a successful detail fetch. | PASS | — |
| G08 · p. 3 | README Favourites screenshot · [Academic gate][gate] | [Favourites PNG][favourites-image] | T saved `snapi:41418` in Details and confirmed the same story and remove action in Favourites. | PASS | — |
| G09 · p. 3 | README Smart Search screenshot · [Academic gate][gate] | [Smart Search PNG][smart-image] | T shows Themis, the selected European Spaceflight chip and matching live results. The linked AC-17 debounce test also passed on a focused rerun at S. | PASS | — |
| G10 · p. 3 | README architecture overview · [Academic gate][gate] | [README architecture][readme-architecture] | T traces the real search, independent Details request and durable favourite write through verified source paths. | PASS | — |
| G11 · pp. 2–3 | Explain the state-management choice in README · [Academic gate][gate] | [README architecture][readme-architecture] and [store][store] | T explains RTK Query cache ownership and why session and confirmed local library state have distinct owners. | PASS | — |
| G12 · pp. 2–3 | At least three Key decisions in the student’s own words · [Academic gate][gate] | [README Key decisions][readme-decisions] | T has the section and verifiable implementation rationale. No three explanations in the student’s own words were found. | FAIL | L2 · Student supplies three decisions and their reasons. |
| G13 · pp. 2–3 | Include `AI_USAGE.md` with actual AI use · [Academic gate][gate] | [AI-use disclosure][ai-usage] | T records verifiable Codex assistance with audit, regression and the documentation handoff. The student’s complete account remains pending. | FAIL | L2 · Student confirms what they used AI for and names any additional tools or tasks. |
| G14 · pp. 2–3 | Document one genuine AI correction and why · [Academic gate][gate] | [AI-use disclosure][ai-usage] | No student-authored correction and rationale were supplied. | FAIL | L2 · Student supplies the original suggestion, their change, reason and check. |

### Narrated demo · 5

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| V01 · p. 3 | Deliver an accessible demo video · [Academic gate][gate] | Demo link/file | No demo file or submission link found at R or supplied. | FAIL | L4 · Step 45 publish an assessor-playable link. |
| V02 · p. 3 | Video duration no more than 3 min · [Academic gate][gate] | Final demo | No playable artifact to time. | FAIL | L4 · Record exact duration and both segment ranges. The PDF describes approximately one minute for app flow and two minutes for code. |
| V03 · p. 3 | App segment shows login · [AC-02][ac02] | Demo app segment | B native sign-in proves behaviour. No video timestamp exists. | FAIL | L4 · Record and timestamp login. |
| V04 · p. 3 | App segment shows opening Details · [AC-14][ac14] | Demo app segment | B native Details evidence exists. No video timestamp exists. | FAIL | L4 · Record and timestamp Details. |
| V05 · p. 3 | App segment shows adding a favourite · [AC-23][ac23] | Demo app segment | B native save confirmation exists. No video timestamp exists. | FAIL | L4 · Record and timestamp save. |
| V06 · p. 3 | App segment shows actual restart · [AC-05][ac05] | Demo app segment | B PID-change evidence exists. No video timestamp exists. | FAIL | L4 · Show app termination and relaunch on video. |
| V07 · p. 3 | App segment shows saved favourite after restart · [AC-05][ac05] | Demo app segment | B restored ID evidence exists. No video timestamp exists. | FAIL | L4 · Timestamp the restored Favourites row. |
| V08 · p. 3 | App segment demonstrates Smart Search · [AC-17][ac17], [AC-18][ac18], [AC-20][ac20] | Demo app segment | Live and fixture proofs exist. No video timestamp exists. | FAIL | L4 · Timestamp keyword, filter and no-match or clear interaction. |
| V09 · p. 3 | Narrate the technologies and technical choices · [Academic gate][gate] | Demo technical segment | No voice walkthrough/audio or timestamps supplied. | FAIL | L4 · Student explains the libraries and their roles aloud. |
| V10 · p. 3 | Walk through the Smart Search implementation · [FR-SRCH-01][srch01] | Demo technical segment | No narrated code walkthrough/timestamp supplied. | FAIL | L4 · Student explains debounce, chips and result states on code. |
| V11 · p. 3 | App segment shows the public API list · [AC-09][ac09] | Demo app segment | B live list exists. No video timestamp exists. | FAIL | L4 · Show and timestamp the live Home list after login. |
| V12 · p. 3 | Show where the technologies are used in the code · [Academic gate][gate] | Demo technical segment | No code-locations walkthrough or timestamps supplied. | FAIL | L4 · Identify navigation, state, API, storage and testing files while narrating. |

### Submission checkpoint outside the nine weights

| ID · PDF | Obligation and trace | Implementation or deliverable | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|---|
| SUB01 · pp. 1, 3 | Submit the required public link and demo by the PDF deadline · [Academic gate][gate] | Course submission receipt | No receipt supplied for R. Published source alone does not verify course submission. | FAIL | L4 · Student submits the final candidate by the course deadline and retains the dated receipt. |

## Bonus and optional deliverable

| ID · PDF | Option | Evidence | Verdict | Next action |
|---|---|---|---|---|
| B01 · p. 2 | **Selected bonus: remembered dark-mode toggle**, up to +5 · [AC-28][ac28] | [Profile][profile] and [appearance adapter][appearance]. B native Android force-stop/relaunch showed Dark selected again. R appearance fixtures prove restoration and theme scope. [Step 39][s39] · [Theme tests][t-theme] | PASS | Step 45 may show it if time permits. |
| O01 · p. 3 | Optional APK attached to a GitHub Release | B has a locally signed x86_64 emulator test APK. The public release API returned no releases. [Step 40 artifact][s40] | DEFERRED | Optional Step 44 if the student elects to publish an appropriate signed artifact. |

The PDF allows one selected bonus. Reanimated and extra React Native Testing Library component tests are outside the selected bonus claim.

## Orbit Pro academic gates beyond the PDF

These rows track stricter project behaviour or release evidence from the PRD, business rules, acceptance catalogue and roadmap. They do not add rubric marks. Assignment overlaps, including account workflows, the basic feed, typed ID Details, durable favourites and the three Smart Search components, are linked in the compulsory tables.

| ID · Project obligation | Implementation | Evidence and revision | Verdict | Next action |
|---|---|---|---|---|
| P01 · Online identity verification before private cold-start admission, with recoverable auth failure · [FR-AUTH-03][auth03], [AC-06][ac06] | [Auth controller][authcontroller] and [context gate][rootnav] | B native restored live identity and release Home. R fixtures cover definitive rejection, transient failure, refresh and Retry. Step 24 observed native expiry/refresh on a debug verification bundle. | PASS | Step 44 · Recheck ordinary restore on the physical release. |
| P02 · Immediate local logout fencing and uncertain-clearance recovery · [AC-07][ac07], [AC-08][ac08] | [Auth controller][authcontroller] and [store][store] | B native private routes closed and stayed closed after restart. R fixtures block admission until secure cleanup and reject retired responses. The [documented pre-cutoff crash limit][logout-limit] applies. | PASS | — |
| P03 · Safe academic demo-account guidance · [FR-AUTH-02][auth02] | [Auth form][forms] and [README][readme] | T links the official DummyJSON login example without storing credentials in the documentation. The same public guidance worked in the Android academic release capture. | PASS | — |
| P04 · Preserve origin, Home input, selection, results and scroll · [AC-15][ac15] | [Home][home], [Favourites][fav] and [Private navigator][privatenav] | B native retained keyword and publisher. Step 39 fixture-backed Android recheck preserved exact deep-control bounds on both tabs. | PASS | — |
| P05 · Return TalkBack focus to the origin after Details Back · [AC-15][ac15], [AC-40][ac40] | [Home][home] and [Favourites][fav] | R/B Step 39 could not establish the origin focus reliably before opening. Focus restoration remains unverified. | BLOCKED | L1 · Manually establish focus, open Details, go Back and verify focus returns to the same control. |
| P06 · Refresh retains existing cards and freshness on transient failure · [AC-11][ac11] | [Home][home] and [recovery][recovery] | R fixtures preserve cards and the previous successful timestamp, then replace them after successful Retry. [Step 39][s39] | PASS | — |
| P07 · Attribute article and open only valid original-source links · [AC-16][ac16], [NFR-13][nfr13] | [Article visual][visual] and [Details][details] | B live Chrome open and Back. R fixtures reject unsafe URLs and separate 404/410 from recoverable failure. | PASS | — |
| P08 · Provider-specific image display approval and credited fallback policy · [FR-DISC-01][disc01], [FR-DET-01][det01], [BR-07][br07] | [Image allowlist][images] and [Article visual][visual] | R can load a curated set with source credits and placeholders otherwise. OD-02 still requires dated approval and provenance for the exact enabled list. The technical checks do not establish that approval. [Step 09 provider rights][rights] | BLOCKED | L5 · Verify rights evidence for each enabled image and the bundled Login asset, or restore placeholders where approval is missing. |
| P09 · Superseded search responses do not overwrite active results and clear actions cancel pending work · [AC-19][ac19], [AC-21][ac21] | [Home][home] | R fixtures prove late success/error isolation and distinct Clear search, Reset publisher and Clear all semantics. [Step 39][s39] | PASS | — |
| P10 · Offline state, Retry and in-process reconnect · [AC-22][ac22], [NFR-07][nfr07] | [Recovery][recovery] and [Home][home] | R fixtures distinguish unavailable from no matches. B release airplane-mode run showed Retry, then completed on reconnect. | PASS | — |
| P11 · Serialize favourite writes and recover before durable success · [AC-24][ac24], [AC-25][ac25] | [Library repository][favrepo] | R fixtures prove UI acknowledgement, readback, ordered writes and preserved bytes on failed read. G4’s separate native interruption checkpoints remain open. [Step 31][s31] · [G4][g4] | PASS | — |
| P12 · Same-installation account isolation and permitted persisted fields · [AC-26][ac26], [FR-FAV-03][fav03] | [Library snapshot][snapshot] and [store][store] | B native A → B → A retained only A’s ID for A. R source and fixtures bound stored snapshots to IDs and timestamps and reject leaked or invalid metadata. | PASS | — |
| P13 · Provider removal keeps a removable unavailable row · [AC-27][ac27] | [Favourites][fav] and [store][store] | R fixtures distinguish definitive removal from timeout and verify explicit removal survives reload. [Step 39][s39] | PASS | — |
| P14 · Verify Android large-text keyboard and screen-reader coverage and the iOS reference viewports · [AC-40][ac40], [NFR-03][nfr03], [NFR-04][nfr04] | [Route frame][frame], [tokens][tokens] and [control metrics][metrics] | Step 37 partial native Android coverage and Step 41 targeted measurements. Full landscape keyboard and TalkBack flow remain unverified. The Windows host cannot run Xcode or VoiceOver. | BLOCKED | L1 · Repeat native large-text keyboard and TalkBack checks and retain the unverified iOS scope until tested. |
| P15 · Validate native library integrity at storage-interruption checkpoints · [FR-FAV-03][fav03] and [G4][g4] | [Library repository][favrepo] | R fixture reconciliation and B acknowledged restart survival pass. Native interruption before, during and after replacement is still open. | BLOCKED | L3 · Run the Step 08 native interruption checkpoints at representative record sizes and verify the scoped snapshot reopens. |
| P16 · Redacted storage and diagnostics release evidence · [AC-41][ac41] | [Protected adapter][protected] and [release scanner][scanner] | B release scan found no sensitive patterns in 2,790 retained log lines or decoded artifacts. Direct private-file reads were blocked by the release sandbox. Live refresh remained unobserved on this release. | BLOCKED | L3 · Observe a controlled physical release refresh and record permitted, redacted storage evidence or equivalent approved coverage. |
| P17 · Dependency and clean-build verification tied to the candidate and public CI · [NFR-12][nfr12], [AC-44][ac44] | [Build configuration][androidbuild] and [CI][ci42] | S passed clean locked install, quality and coverage targets, scan gates, unsigned academic release assembly and lint, and all three hosted jobs. AC-44's physical reference-device evidence is tracked under P18. [Step 42][s42] | PASS | — |
| P18 · Physical Android release, startup and browsing performance · [NFR-05][nfr05], [NFR-06][nfr06], [NFR-10][nfr10], [AC-44][ac44] | [Release probe][probe] | B emulator medians were 2.217 s signed out and 2.790 s restored local. No physical release device was attached. Emulator jank does not establish physical results. | BLOCKED | L3 · Measure startup and browsing on a named physical Android release device. |
| P19 · Preserve independent academic and commercial build boundaries · [BR-01][br01] | [Build variants][config] and [Android build][androidbuild] | S passed build configuration tests and the commercial Metro graph recheck. The unconfigured commercial bundle excludes the academic auth provider, composition and store. [Step 42][s42] | PASS | — |

Project-only optional items retain their existing dispositions. Home pagination stays deferred under AC-12/13. Durable article caching stays deferred under AC-29, with in-process reconnect evidence credited under P10. Pull-to-refresh is implemented and covers the core AC-11 refresh behaviour. None are alternate twist claims. [Scope][prd] · [Step 36][s36] · [Step 39][s39]

## Prioritized gaps and ownership

| Key | Open evidence required | Owner | Planned step |
|---|---|---|---|
| L2 | Supply three decisions in the student’s own words. Confirm AI tools and uses and describe one actual correction with the original suggestion, what changed, why, and how it was checked. Setup, architecture, screenshots and verified Codex-use notes are present. | Student | **43**, awaiting student input |
| L4 | Record and open the final video from an assessor-accessible link. Record its total length and timestamps for login/list/Details/save/restart/restored favourite/Smart Search and for the narrated code walkthrough. Check source link and submit both by the PDF deadline. Retain confirmation. | Student | **45** |
| L1 | Manually check full TalkBack and landscape keyboard paths, including the originating item after Back. Record exact focus and scroll targets. iOS reference-viewport and 44 pt evidence needs an iOS-capable host/device. | App QA and access owner | **42** regression reproduction, **44** physical follow-up |
| L3 | Record device/OS/ABI and candidate SHA for a physical signed release, startup and browsing timing, secure restart/logout and allowed refresh evidence. Check G4 storage interruption through authorized tooling so failures can be distinguished from normal acknowledged survival. The Step 42 clean checkout and CI are evidenced in P17. | Release engineer and Android device owner | **44** physical release and remaining native evidence |
| L5 | Link item-by-item permission evidence for runtime-enabled curated imagery and the bundled asset, or demonstrate approved placeholders instead. Keep this separate from the PDF’s image-or-icon requirement. | Content and product owner | **42** candidate review and **44** final asset verification |

[github]: https://github.com/Akeel-Rishan/Orbit-Pro
[github-tree]: https://github.com/Akeel-Rishan/Orbit-Pro/tree/57c96b688d60a3005834fbb8c07a974bab550af0
[github-history]: https://github.com/Akeel-Rishan/Orbit-Pro/commits/57c96b688d60a3005834fbb8c07a974bab550af0
[ci42]: https://github.com/Akeel-Rishan/Orbit-Pro/actions/runs/48966693739
[s42]: ../verification/step-42-clean-checkout-and-ci.md
[step04]: ../decisions/decision-register.md
[ledger]: ../product/step-03-requirements-traceability-ledger.md
[prd]: ../02-product-requirements-document.md#4-release-scope-and-priorities
[scenarios]: ../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue
[gate]: ../02-product-requirements-document.md#a--academic-release-gate
[rights]: ../architecture/api-integration-specification.md#attribution-display-and-retention
[logout-limit]: ../security/security-and-privacy-specification.md#durable-local-logout
[config]: ../verification/step-15-config-and-build-isolation.md
[theme]: ../verification/step-18-theme-and-feather.md
[s24]: ../verification/step-24-secure-session.md
[s29]: ../verification/step-29-article-details.md
[s31]: ../verification/step-31-favourite-writes.md
[s36]: ../verification/step-36-offline-recovery.md
[s37]: ../verification/step-37-accessibility-and-responsive-layout.md
[s38]: ../verification/step-38-automated-tests.md
[s39]: ../verification/step-39-academic-journey.md
[s40]: ../verification/step-40-academic-release.md
[g3]: ../verification/g3-discovery-search.md
[g4]: ../verification/g4-library-settings.md
[public-endpoints]: ../../src/config/publicEndpoints.ts
[readme]: ../../README.md
[readme-captures]: ../../README.md#screenshots
[readme-architecture]: ../../README.md#architecture-and-state-management
[readme-decisions]: ../../README.md#key-decisions
[login-image]: ../screenshots/login.png
[home-image]: ../screenshots/home.png
[details-image]: ../screenshots/details.png
[favourites-image]: ../screenshots/favourites.png
[smart-image]: ../screenshots/smart-search.png
[ai-usage]: ../../AI_USAGE.md
[pkg]: ../../package.json
[app]: ../../App.tsx
[androidbuild]: ../../android/app/build.gradle
[ts]: ../../tsconfig.json
[boundaries]: ../../tools/eslint-rules/module-boundaries.js
[authnav]: ../../src/navigation/AuthNavigator.tsx
[forms]: ../../src/navigation/AuthForm.tsx
[rules]: ../../src/features/auth/forms.ts
[dummy]: ../../src/infrastructure/auth/dummyJson.ts
[protected]: ../../src/infrastructure/auth/protectedSessionStore.ts
[authcontroller]: ../../src/features/auth/controller.ts
[rootnav]: ../../src/navigation/RootNavigator.tsx
[privatenav]: ../../src/navigation/PrivateNavigator.tsx
[routes]: ../../src/navigation/routes.ts
[profile]: ../../src/navigation/ProfileRoute.tsx
[home]: ../../src/navigation/HomeRoute.tsx
[fav]: ../../src/navigation/FavouritesRoute.tsx
[details]: ../../src/navigation/DetailsRoute.tsx
[visual]: ../../src/navigation/ArticleVisual.tsx
[images]: ../../src/navigation/approvedArticleImages.ts
[card]: ../../src/navigation/FeedArticleCard.tsx
[recovery]: ../../src/navigation/discoveryRecovery.ts
[favctl]: ../../src/navigation/FavouriteControls.tsx
[frame]: ../../src/navigation/RouteFrame.tsx
[store]: ../../src/app/store.ts
[discovery]: ../../src/features/discovery/index.ts
[favrepo]: ../../src/features/favourites/repository.ts
[snapshot]: ../../src/features/favourites/snapshot.ts
[appearance]: ../../src/infrastructure/storage/academicAppearance.ts
[tokens]: ../../src/theme/tokens.ts
[actions]: ../../src/theme/ui/Actions.tsx
[metrics]: ../../src/theme/ui/controlMetrics.ts
[feather]: ../../src/theme/FeatherIcon.tsx
[scanner]: ../../tools/step40/scan-evidence.py
[probe]: ../../tools/step40/ReleaseProbe.java
[t-auth]: ../../__tests__/authForms.test.tsx
[t-home]: ../../__tests__/homeFeed.test.tsx
[t-detail]: ../../__tests__/articleDetails.test.tsx
[t-api]: ../../__tests__/discoveryApi.test.ts
[t-fav]: ../../__tests__/favourites.test.tsx
[t-theme]: ../../__tests__/appearance.test.tsx
[auth02]: ../product/step-03-requirements-traceability-ledger.md#id-fr-auth-02
[auth03]: ../product/step-03-requirements-traceability-ledger.md#id-fr-auth-03
[set01]: ../product/step-03-requirements-traceability-ledger.md#id-fr-set-01
[nav01]: ../product/step-03-requirements-traceability-ledger.md#id-fr-nav-01
[disc01]: ../product/step-03-requirements-traceability-ledger.md#id-fr-disc-01
[det01]: ../product/step-03-requirements-traceability-ledger.md#id-fr-det-01
[fav02]: ../product/step-03-requirements-traceability-ledger.md#id-fr-fav-02
[fav03]: ../product/step-03-requirements-traceability-ledger.md#id-fr-fav-03
[srch01]: ../product/step-03-requirements-traceability-ledger.md#id-fr-srch-01
[br01]: ../product/step-03-requirements-traceability-ledger.md#id-br-01
[br07]: ../product/step-03-requirements-traceability-ledger.md#id-br-07
[nfr03]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-03
[nfr04]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-04
[nfr05]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-05
[nfr06]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-06
[nfr07]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-07
[nfr08]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-08
[nfr09]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-09
[nfr10]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-10
[nfr12]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-12
[nfr13]: ../product/step-03-requirements-traceability-ledger.md#id-nfr-13
[ac01]: ../product/step-03-requirements-traceability-ledger.md#id-ac-01
[ac02]: ../product/step-03-requirements-traceability-ledger.md#id-ac-02
[ac03]: ../product/step-03-requirements-traceability-ledger.md#id-ac-03
[ac04]: ../product/step-03-requirements-traceability-ledger.md#id-ac-04
[ac05]: ../product/step-03-requirements-traceability-ledger.md#id-ac-05
[ac06]: ../product/step-03-requirements-traceability-ledger.md#id-ac-06
[ac07]: ../product/step-03-requirements-traceability-ledger.md#id-ac-07
[ac08]: ../product/step-03-requirements-traceability-ledger.md#id-ac-08
[ac09]: ../product/step-03-requirements-traceability-ledger.md#id-ac-09
[ac10]: ../product/step-03-requirements-traceability-ledger.md#id-ac-10
[ac11]: ../product/step-03-requirements-traceability-ledger.md#id-ac-11
[ac14]: ../product/step-03-requirements-traceability-ledger.md#id-ac-14
[ac15]: ../product/step-03-requirements-traceability-ledger.md#id-ac-15
[ac16]: ../product/step-03-requirements-traceability-ledger.md#id-ac-16
[ac17]: ../product/step-03-requirements-traceability-ledger.md#id-ac-17
[ac18]: ../product/step-03-requirements-traceability-ledger.md#id-ac-18
[ac19]: ../product/step-03-requirements-traceability-ledger.md#id-ac-19
[ac20]: ../product/step-03-requirements-traceability-ledger.md#id-ac-20
[ac21]: ../product/step-03-requirements-traceability-ledger.md#id-ac-21
[ac22]: ../product/step-03-requirements-traceability-ledger.md#id-ac-22
[ac23]: ../product/step-03-requirements-traceability-ledger.md#id-ac-23
[ac24]: ../product/step-03-requirements-traceability-ledger.md#id-ac-24
[ac25]: ../product/step-03-requirements-traceability-ledger.md#id-ac-25
[ac26]: ../product/step-03-requirements-traceability-ledger.md#id-ac-26
[ac27]: ../product/step-03-requirements-traceability-ledger.md#id-ac-27
[ac28]: ../product/step-03-requirements-traceability-ledger.md#id-ac-28
[ac40]: ../product/step-03-requirements-traceability-ledger.md#id-ac-40
[ac41]: ../product/step-03-requirements-traceability-ledger.md#id-ac-41
[ac44]: ../product/step-03-requirements-traceability-ledger.md#id-ac-44
