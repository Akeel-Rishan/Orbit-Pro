# Step 31 — Durable, user-scoped favourite writes

The academic build uses AsyncStorage **3.1.1** and one named database per build namespace. The repository derives the key from the trusted build namespace, environment, and authentication provider plus the verified subject. Each V1 snapshot stores only canonical article IDs and UTC save timestamps. The repository checks shape, version, uniqueness, ordering, and timestamps before modifying a value. A missing value is a valid empty baseline. [Step 08 storage and recovery contract](../architecture/data-model-and-database-specification.md) · [WF-10](../03-mvp-scope-and-business-workflow-specification.md#8-favourites-and-personal-library-workflows) · [Acceptance catalogue](../03-mvp-scope-and-business-workflow-specification.md#12-acceptance-scenario-catalogue)

Home and Details use one confirmed Redux projection. A favourite button on Home is separate from the card's Details action. Pending Save and Remove display their intention while retaining the last confirmed state. The repository serializes the read, modification, replacement, and any recovery read at the exact scoped key. A rejected write requires a readback. A stored target confirms the outcome, a confirmed prior value offers Retry, and unreadable or unexpected data blocks queued writes until the user retries the read. Retry retains the accepted intent and timestamp. Session retirement drops pending projections and queued writes. A native write already in flight can finish on its captured account key.

## Fixture results

| Acceptance | Evidence |
|---|---|
| **AC-23** | Home Save left the card in place and showed **Saving…** while storage was pending. Details reflected confirmation once the write completed. A duplicate Save kept the single entry and original timestamp. Removing in Details updated Home and persisted an empty snapshot. |
| **AC-24** | A delayed Save followed by Remove and Save, with a second article saved concurrently, produced four ordered replacements. A fresh repository recovered both final saved IDs. An old Retry could not replay the save after a newer removal. |
| **AC-25** | A rejected write left the item unsaved until Retry. Failed reads, corrupt records, and future snapshot versions blocked writes and preserved their bytes. A committed write with a lost acknowledgement was confirmed by readback. An unreadable readback discarded queued intents and required an explicit read before further changes. |
| **Account isolation** | After A started a native-adapter call, logout retired the projection and dropped A's queued removal. B signed in and kept its own library, stored value, and error state when A's held call later resolved or rejected. |

`npm run verify` passed TypeScript, ESLint, Prettier, and **174 tests in 15 suites**.

## Android results

On 10 December 2026, the academic debug APK built with AsyncStorage for arm64 and x86_64. The Android 16 x86_64 emulator used the normal product entry, a public demo sign-in, and the live NASA story **NASA’s Space Station Research Advances Future Moon, Mars Infrastructure** (`snapi:41159`). Home Save displayed **Saved on this device** and left the reader on Home. Its named SQLite database held one V1 entry with only the ID and timestamp under the expected account key. Details showed the same saved state. Removing there and pressing Android Back showed **Save to favourites** on Home, and the database held zero entries. A second acknowledged save remained on disk after the process was stopped. APK SHA-256 `00f57b93d2157d5754e1d3c4932254f9dd8a45bfec8dedbdad054496f36ae606`.

The first demo sign-in timed out and a retry succeeded. Android compiled with an upstream KSP/Kotlin compatibility warning. Native interruption during the SQLite replacement, physical power loss, concurrent writers from separate runtimes, iOS and physical handset behavior remain unverified. The full restart and native account-switch walkthrough belongs to Step 32.

## Changed files

- [Repository](../../src/features/favourites/repository.ts), [snapshot and key validation](../../src/features/favourites/snapshot.ts), [contracts](../../src/features/favourites/contracts.ts), [controller](../../src/features/favourites/controller.ts), [Redux state and selectors](../../src/features/favourites/state.ts), [context](../../src/features/favourites/context.ts), and [public entry](../../src/features/favourites/index.ts).
- [AsyncStorage adapter](../../src/infrastructure/storage/academicFavourites.ts), [academic composition](../../src/app/composition/academic.tsx), [composition contracts](../../src/app/bootstrap/authConfiguration.ts), [product App](../../App.tsx), and [store wiring](../../src/app/store.ts).
- [Shared favourite controls](../../src/navigation/FavouriteControls.tsx), [Home route](../../src/navigation/HomeRoute.tsx), [Home card](../../src/navigation/FeedArticleCard.tsx), and [Details route](../../src/navigation/DetailsRoute.tsx).
- [Acceptance tests](../../__tests__/favourites.test.tsx), [Jest setup](../../jest.config.js), [package manifest](../../package.json), and [lockfile](../../package-lock.json).
