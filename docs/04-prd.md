# Deliverable 4: Product Requirements Document

**The MVP has 35 functional requirements out of 40 identified.** Each one is testable. Anything outside this list is out of scope until the decision log changes.

## 1. Scope in one table

| Included in the MVP | Not included in the MVP |
|---|---|
| Reading, meaning, memorizing, adaptive review, private reflection, search, reminders, backup | Accounts, sync, audio, speech recognition, groups, sharing cards, translations, payments |

## 2. Requirement summary

| ID | Requirement | Area | Priority | Release |
|---|---|---|---|---|
| FR-001 | Next action on Today | Core learning | Must have (MVP) | MVP |
| FR-002 | Paced new Hadith | Core learning | Must have (MVP) | MVP |
| FR-003 | Hadith page | Core learning | Must have (MVP) | MVP |
| FR-004 | Source and grading panel | Core learning | Must have (MVP) | MVP |
| FR-005 | Meaning and vocabulary | Core learning | Must have (MVP) | MVP |
| FR-006 | Comprehension check | Core learning | Should have | MVP |
| FR-007 | Library browsing | Hadith management | Must have (MVP) | MVP |
| FR-008 | Search | Hadith management | Must have (MVP) | MVP |
| FR-009 | Favorites | Hadith management | Should have | V1 |
| FR-010 | Learn by segment | Memorization | Must have (MVP) | MVP |
| FR-011 | Progressive hiding | Memorization | Must have (MVP) | MVP |
| FR-012 | Fill in the blank | Memorization | Must have (MVP) | MVP |
| FR-013 | Full recall with self-assessment | Memorization | Must have (MVP) | MVP |
| FR-014 | Listening | Memorization | Should have | V1 |
| FR-015 | Private recording | Memorization | Should have | V1 |
| FR-016 | Adaptive schedule | Reviews | Must have (MVP) | MVP |
| FR-017 | Daily queue within a time limit | Reviews | Must have (MVP) | MVP |
| FR-018 | Mark the weak segment | Reviews | Must have (MVP) | MVP |
| FR-019 | Support for repeated difficulty | Reviews | Must have (MVP) | MVP |
| FR-020 | Return after absence | Reviews | Must have (MVP) | MVP |
| FR-021 | Private reflection | Reflection | Should have | MVP |
| FR-022 | Practical intention | Reflection | Should have | V1 |
| FR-023 | Learning reminder | Notifications | Must have (MVP) | MVP |
| FR-024 | Pause and quiet | Notifications | Must have (MVP) | MVP |
| FR-025 | Use without an account | User accounts and data | Must have (MVP) | MVP |
| FR-026 | Backup and restore | User accounts and data | Must have (MVP) | MVP |
| FR-027 | Optional account and sync | User accounts and data | Should have | V1 |
| FR-028 | Delete my data | User accounts and data | Must have (MVP) | MVP |
| FR-029 | Two-step start | Personalization | Must have (MVP) | MVP |
| FR-030 | Reading comfort | Personalization | Must have (MVP) | MVP |
| FR-031 | Verification states | Content management | Must have (MVP) | MVP |
| FR-032 | Two-person approval | Content management | Must have (MVP) | MVP |
| FR-033 | Signed content release | Content management | Must have (MVP) | MVP |
| FR-034 | Correction and withdrawal | Content management | Must have (MVP) | MVP |
| FR-035 | Revision history | Content management | Must have (MVP) | MVP |
| FR-036 | Roles and permissions | Administration | Must have (MVP) | MVP |
| FR-037 | Report handling | Administration | Must have (MVP) | MVP |
| FR-038 | Report a problem | Reporting | Must have (MVP) | MVP |
| FR-039 | My progress | Reporting | Must have (MVP) | MVP |
| FR-040 | Consented, minimal measurement | Reporting | Should have | MVP |

## 3. Detailed requirements

### Core learning

#### FR-001 Next action on Today

| Field | Specification |
|---|---|
| Description | The opening screen offers one next step. |
| User value | Starts learning without a decision |
| Priority and release | Must have (MVP), MVP |
| Preconditions | At least one content pack is installed |
| Main flow | 1. Open the app. 2. The app checks due reviews, then unfinished memorization, then new Hadith. 3. It shows one primary button. |
| Alternative flow | Learner opens "Choose something else" and picks from the library |
| Error handling | If local data cannot be read, show the last backup option and a way to continue reading |
| Dependencies | FR-016, FR-017 |

Acceptance criteria:

- With three reviews due, the primary button starts a review.
- With nothing due and nothing unfinished, one new Hadith is offered, subject to the weekly pace.
- With nothing at all, a calm "nothing due today" state is shown.
- Only one primary button is visible.

#### FR-002 Paced new Hadith

| Field | Specification |
|---|---|
| Description | New Hadith arrive at the pace the learner chose, not forced daily. |
| User value | Prevents overload |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Pace is set or default (three a week) |
| Main flow | 1. A new-Hadith slot opens. 2. The next one in the chosen collection is offered. |
| Alternative flow | Learner skips it; it stays available and another is offered |
| Error handling | If the collection is complete, offer review only and suggest another collection |
| Dependencies | FR-001, FR-029 |

Acceptance criteria:

- No more than one new Hadith is offered per day.
- Skipping creates no penalty message.
- New Hadith pause while any item has the flag in FR-019.

#### FR-003 Hadith page

| Field | Specification |
|---|---|
| Description | Shows the text with narrator, source and grade together. |
| User value | Trustworthy reading |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Hadith is published |
| Main flow | 1. Open a Hadith. 2. Read the text. 3. Turn diacritics on or off, change size. |
| Alternative flow | Open from search, library, review or reminder |
| Error handling | Missing optional fields are hidden; missing mandatory fields block display and are logged |
| Dependencies | FR-033 |

Acceptance criteria:

- Source and grade are visible without another tap.
- Hiding diacritics changes display only, never the stored text.
- At 200% text size no word is cut.
- The narrator introduction is visually separate from the Prophet's words.

#### FR-004 Source and grading panel

| Field | Specification |
|---|---|
| Description | Lists collection, book, chapter, number, edition, grade, grading scholar, reviewer and version. |
| User value | Verifiable reference |
| Priority and release | Must have (MVP), MVP |
| Preconditions | FR-003 |
| Main flow | 1. Tap the source line. 2. The panel opens. 3. Tap the external link. |
| Alternative flow | Copy a formatted reference |
| Error handling | If offline, the link explains that it needs a connection |
| Dependencies | FR-031 |

Acceptance criteria:

- Every grade shows a named scholar and a reference.
- The numbering scheme is named.
- The copied reference contains collection, number and grade.

#### FR-005 Meaning and vocabulary

| Field | Specification |
|---|---|
| Description | Short meaning first, word meanings on tap, full explanation on request. |
| User value | Understanding before memorizing |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Explanation is approved |
| Main flow | 1. Read the short meaning. 2. Tap a marked word. 3. Open the full explanation. |
| Alternative flow | Vocabulary shown as a list for screen readers |
| Error handling | If no approved explanation exists, the Hadith cannot be published |
| Dependencies | FR-032 |

Acceptance criteria:

- The explanation always shows its author and source.
- Explanation never appears inside the Hadith text block.
- Each marked word opens its meaning in one tap.

#### FR-006 Comprehension check

| Field | Specification |
|---|---|
| Description | One or two reviewer-approved questions on meaning. |
| User value | Confirms understanding |
| Priority and release | Should have, MVP |
| Preconditions | Hadith was read |
| Main flow | 1. Answer. 2. See the correct answer with its reason. |
| Alternative flow | Skip |
| Error handling | If no question exists, the step is omitted |
| Dependencies | FR-005 |

Acceptance criteria:

- Questions are about meaning, never about choosing between altered wordings.
- A wrong answer shows the explanation and does not block progress.

### Hadith management

#### FR-007 Library browsing

| Field | Specification |
|---|---|
| Description | Browse by collection and topic. |
| User value | Finds a Hadith by theme |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Content installed |
| Main flow | 1. Open Library. 2. Choose a topic or collection. 3. Open a Hadith. |
| Alternative flow | Sort by collection order |
| Error handling | Empty topics are not shown |
| Dependencies | FR-033 |

Acceptance criteria:

- Each published Hadith is reachable in three taps or fewer.
- The learner's state (new, learning, memorized) is shown in text, not color alone.

#### FR-008 Search

| Field | Specification |
|---|---|
| Description | Search text, narrator, source and topic without diacritics. |
| User value | Finds a remembered phrase |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Index is installed |
| Main flow | 1. Type. 2. Results show matched words. 3. Open one. |
| Alternative flow | Filter by source or topic |
| Error handling | No result: say it is not in this collection and offer Dorar; never imply weakness |
| Dependencies | FR-007 |

Acceptance criteria:

- A query with or without diacritics gives the same results.
- Variants of alef, ya and ta marbuta match.
- Results appear within 300 ms on the reference device for 1,000 Hadith.

#### FR-009 Favorites

| Field | Specification |
|---|---|
| Description | Mark a Hadith to find it again. |
| User value | Personal access |
| Priority and release | Should have, V1 |
| Preconditions | None |
| Main flow | 1. Mark. 2. Find it in My Hadith. |
| Alternative flow | Remove mark |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-026 |

Acceptance criteria:

- Works offline.
- Included in the backup.

### Memorization

#### FR-010 Learn by segment

| Field | Specification |
|---|---|
| Description | Memorize one meaningful phrase at a time. |
| User value | Manageable effort |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Segments approved |
| Main flow | 1. Read segment. 2. Recall it. 3. Join with the earlier ones. |
| Alternative flow | Repeat or go back |
| Error handling | Interrupted session resumes at the same segment |
| Dependencies | FR-031 |

Acceptance criteria:

- Progress is saved after each segment.
- Closing the app loses at most the current segment.
- Short Hadith with one segment skip the joining step.

#### FR-011 Progressive hiding

| Field | Specification |
|---|---|
| Description | Words disappear in steps until the text is blank. |
| User value | Moves from reading to recall |
| Priority and release | Must have (MVP), MVP |
| Preconditions | FR-010 |
| Main flow | 1. Full text. 2. Some words hidden. 3. Most hidden. 4. Blank. |
| Alternative flow | Tap a hidden word to reveal it |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-010 |

Acceptance criteria:

- At least three hiding levels exist.
- Revealed words are counted as hints.
- The space of a hidden word does not reveal its exact letters to a screen reader unless requested.

#### FR-012 Fill in the blank

| Field | Specification |
|---|---|
| Description | Complete missing words from the same Hadith. |
| User value | Strengthens weak words |
| Priority and release | Must have (MVP), MVP |
| Preconditions | FR-010 |
| Main flow | 1. See text with blanks. 2. Place or recall words. 3. See the exact text. |
| Alternative flow | Switch to recall only |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-010 |

Acceptance criteria:

- Offered words come only from the same Hadith.
- No altered wording is displayed as a complete Hadith.
- Can be completed with a screen reader.

#### FR-013 Full recall with self-assessment

| Field | Specification |
|---|---|
| Description | Recite from memory, reveal, choose the result. |
| User value | The real proof of memorization |
| Priority and release | Must have (MVP), MVP |
| Preconditions | All segments practiced |
| Main flow | 1. See title and first word. 2. Recite. 3. Reveal. 4. Choose the result and the weak part. |
| Alternative flow | Ask for a first-word hint |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-016 |

Acceptance criteria:

- Text is hidden until the learner reveals it.
- The result is labelled "self-assessed" wherever it appears.
- Using a hint prevents the "fluent" result.

#### FR-014 Listening

| Field | Specification |
|---|---|
| Description | Listen to a licensed recording by segment. |
| User value | Correct pronunciation; learning while moving |
| Priority and release | Should have, V1 |
| Preconditions | Audio rights signed |
| Main flow | 1. Play. 2. Repeat a segment. 3. Change speed. |
| Alternative flow | Download for offline |
| Error handling | Missing file: hide the button |
| Dependencies | D-14 |

Acceptance criteria:

- Plays with the screen locked.
- Speed 0.75 to 1.25.
- The reader is named.

#### FR-015 Private recording

| Field | Specification |
|---|---|
| Description | Record a recitation and compare it by ear. |
| User value | Finds slips without automatic marking |
| Priority and release | Should have, V1 |
| Preconditions | Microphone permission |
| Main flow | 1. Record. 2. Play beside the text. 3. Assess. |
| Alternative flow | Continue without recording |
| Error handling | Permission denied: the feature explains itself and steps aside |
| Dependencies | FR-013 |

Acceptance criteria:

- The recording stays on the device.
- Deleted after 7 days unless kept.
- No upload occurs.

### Reviews

#### FR-016 Adaptive schedule

| Field | Specification |
|---|---|
| Description | Sets the next review from past results. |
| User value | Retention with less effort |
| Priority and release | Must have (MVP), MVP |
| Preconditions | One full recall |
| Main flow | 1. Result saved. 2. Algorithm updates the item. 3. Next date stored. |
| Alternative flow | None |
| Error handling | If the clock changes, never schedule before the last review |
| Dependencies | FR-013 |

Acceptance criteria:

- Same inputs always give the same date.
- Works offline.
- The four results map as defined in BR-07.
- The first review never falls on the same day as learning.

#### FR-017 Daily queue within a time limit

| Field | Specification |
|---|---|
| Description | Builds today's reviews inside the chosen minutes. |
| User value | Prevents backlog pressure |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Items exist |
| Main flow | 1. Rank by risk of forgetting. 2. Fill the time limit. 3. Spread the rest. |
| Alternative flow | Learner continues beyond the limit |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-016 |

Acceptance criteria:

- The default limit is 10 minutes.
- Postponed items are never shown as failures.
- The total overdue count is not displayed.

#### FR-018 Mark the weak segment

| Field | Specification |
|---|---|
| Description | Learner points to the forgotten part. |
| User value | Targeted repair |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Hadith has two or more segments |
| Main flow | 1. Choose "forgot a part". 2. Tap the segment. 3. It is rebuilt. |
| Alternative flow | Choose several |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-013 |

Acceptance criteria:

- Only the chosen segments return the next day.
- Other segments keep their dates.

#### FR-019 Support for repeated difficulty

| Field | Specification |
|---|---|
| Description | Detects four failures in the same item and changes the method. |
| User value | Avoids frustration |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Four "Again" results |
| Main flow | 1. Flag. 2. Offer smaller segments and vocabulary. 3. Hold new Hadith. |
| Alternative flow | Pause this Hadith |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-016 |

Acceptance criteria:

- The flag appears after the fourth failure, not before.
- Pausing removes it from the queue without deleting history.

#### FR-020 Return after absence

| Field | Specification |
|---|---|
| Description | A light restart after four days or more. |
| User value | Brings people back without guilt |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Last session at least four days ago |
| Main flow | 1. Welcome. 2. Offer five minutes. 3. Spread the rest. |
| Alternative flow | Choose ten minutes or one Hadith |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-017 |

Acceptance criteria:

- No overdue total and no lost-streak message appears.
- The first session fits the chosen time.

### Reflection

#### FR-021 Private reflection

| Field | Specification |
|---|---|
| Description | Write a thought linked to a Hadith. |
| User value | Connects learning to life |
| Priority and release | Should have, MVP |
| Preconditions | None |
| Main flow | 1. See one question. 2. Write. 3. Save. |
| Alternative flow | Skip |
| Error handling | Storage failure: keep the text on screen and offer to copy it |
| Dependencies | FR-026 |

Acceptance criteria:

- Skip and Save have equal prominence.
- Stored on the device and excluded from analytics.
- Editable and deletable at any time.

#### FR-022 Practical intention

| Field | Specification |
|---|---|
| Description | Choose one small action and an optional follow-up. |
| User value | Application |
| Priority and release | Should have, V1 |
| Preconditions | FR-021 |
| Main flow | 1. Choose or write. 2. Set a follow-up day. |
| Alternative flow | No follow-up |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-023 |

Acceptance criteria:

- No score, count or percentage is shown.
- One follow-up at most.

### Notifications

#### FR-023 Learning reminder

| Field | Specification |
|---|---|
| Description | One daily reminder at a chosen time. |
| User value | Supports a habit |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Permission granted |
| Main flow | 1. After the first success the app asks. 2. Choose time and days. 3. System permission. |
| Alternative flow | Decline; the app works fully |
| Error handling | Permission denied: show how to enable it later in Settings only |
| Dependencies | FR-024 |

Acceptance criteria:

- Permission is not requested before the first Hadith is finished.
- At most one notification a day.
- Text on the lock screen contains no Hadith text by default.
- No more than 64 pending local notifications on iOS.

#### FR-024 Pause and quiet

| Field | Specification |
|---|---|
| Description | Turn off, pause for a period, or choose days. |
| User value | Respects attention |
| Priority and release | Must have (MVP), MVP |
| Preconditions | FR-023 |
| Main flow | 1. Open Reminders. 2. Pause for a week, or change days. |
| Alternative flow | Turn off |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-023 |

Acceptance criteria:

- A pause ends on the chosen date without another prompt.
- After seven ignored reminders the app offers fewer reminders, once.

### User accounts and data

#### FR-025 Use without an account

| Field | Specification |
|---|---|
| Description | All MVP features work without sign-in. |
| User value | Privacy and speed |
| Priority and release | Must have (MVP), MVP |
| Preconditions | None |
| Main flow | 1. Install. 2. Learn. |
| Alternative flow | None |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | None |

Acceptance criteria:

- No sign-in screen exists in the MVP.
- A new user reaches a Hadith within 60 seconds in testing.

#### FR-026 Backup and restore

| Field | Specification |
|---|---|
| Description | Export and import personal data as one file. |
| User value | Protects years of work |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Local data exists |
| Main flow | 1. Export. 2. Choose a place. 3. Restore on another device. |
| Alternative flow | Replace or merge |
| Error handling | Wrong or damaged file: explain and change nothing |
| Dependencies | None |

Acceptance criteria:

- Restoring gives the same schedule and reflections.
- The file is encrypted with a password if the learner sets one.
- A reminder to back up appears at most once a month.

#### FR-027 Optional account and sync

| Field | Specification |
|---|---|
| Description | Sign in to sync between devices. |
| User value | Continuity |
| Priority and release | Should have, V1 |
| Preconditions | Legal review completed |
| Main flow | 1. Choose Apple, Google or email. 2. Confirm what is synced. 3. Sync. |
| Alternative flow | Stay local |
| Error handling | Conflict: apply BR-14 |
| Dependencies | FR-025 |

Acceptance criteria:

- Reflections sync only after a separate choice.
- Two devices reach the same state after connecting.
- Signing out keeps local data unless the learner chooses to delete it.

#### FR-028 Delete my data

| Field | Specification |
|---|---|
| Description | Delete all personal data; from V1 also the account. |
| User value | Control |
| Priority and release | Must have (MVP), MVP |
| Preconditions | None |
| Main flow | 1. Open Data. 2. Read what will go. 3. Confirm. |
| Alternative flow | Export first |
| Error handling | Server failure: keep the request and retry |
| Dependencies | FR-027 |

Acceptance criteria:

- Local data is removed at once.
- V1: account deletion can be started inside the app.

### Personalization

#### FR-029 Two-step start

| Field | Specification |
|---|---|
| Description | One promise, one question: beginning or returning. |
| User value | Quick start |
| Priority and release | Must have (MVP), MVP |
| Preconditions | First launch |
| Main flow | 1. Read promise. 2. Choose. 3. First Hadith. |
| Alternative flow | Skip |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-001 |

Acceptance criteria:

- Two screens at most before the first Hadith.
- A learner who memorized before can mark known Hadith and test them.

#### FR-030 Reading comfort

| Field | Specification |
|---|---|
| Description | Text size, diacritics, light or dark. |
| User value | Comfort |
| Priority and release | Must have (MVP), MVP |
| Preconditions | None |
| Main flow | 1. Open Reading. 2. Adjust with live preview. |
| Alternative flow | Follow the device |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-003 |

Acceptance criteria:

- Follows the device text size.
- Choice persists offline.

### Content management

#### FR-031 Verification states

| Field | Specification |
|---|---|
| Description | Each record moves through the approved workflow. |
| User value | Accuracy |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Role assigned |
| Main flow | 1. Draft. 2. Checks. 3. Approval. |
| Alternative flow | Reject with a reason |
| Error handling | Missing field blocks the step |
| Dependencies | FR-036 |

Acceptance criteria:

- A record cannot skip a state.
- Mandatory fields are enforced.
- Rejection requires a reason.

#### FR-032 Two-person approval

| Field | Specification |
|---|---|
| Description | The approver differs from the reviewer. |
| User value | Reduces error |
| Priority and release | Must have (MVP), MVP |
| Preconditions | All checks signed |
| Main flow | 1. Lead reviews. 2. Approves or returns. |
| Alternative flow | None |
| Error handling | Same person tries: blocked |
| Dependencies | FR-031 |

Acceptance criteria:

- The system refuses approval by the person who verified.
- Name, time and version are recorded.

#### FR-033 Signed content release

| Field | Specification |
|---|---|
| Description | Approved records are released as a versioned package. |
| User value | Reliable offline content |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Approved records |
| Main flow | 1. Build. 2. Sign. 3. Publish. 4. Apps verify and install. |
| Alternative flow | Bundled package on first install |
| Error handling | Bad signature or interrupted download: keep the previous package |
| Dependencies | FR-032 |

Acceptance criteria:

- Only approved records are included.
- A changed package is refused.
- The version is visible in the app.

#### FR-034 Correction and withdrawal

| Field | Specification |
|---|---|
| Description | Withdraw or replace a Hadith after publication. |
| User value | Limits harm |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Confirmed error |
| Main flow | 1. Mark. 2. Withdraw. 3. Correct. 4. Release. |
| Alternative flow | Correct without withdrawal if normal severity |
| Error handling | Offline devices update on reconnection |
| Dependencies | FR-033, FR-037 |

Acceptance criteria:

- A withdrawn Hadith disappears at the next check.
- Learners affected by a changed text are told what changed.

#### FR-035 Revision history

| Field | Specification |
|---|---|
| Description | Every change is recorded permanently. |
| User value | Accountability |
| Priority and release | Must have (MVP), MVP |
| Preconditions | None |
| Main flow | 1. Open record. 2. Compare versions. |
| Alternative flow | None |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-031 |

Acceptance criteria:

- Who, when, old value, new value and reason are stored.
- History cannot be edited in the interface.

### Administration

#### FR-036 Roles and permissions

| Field | Specification |
|---|---|
| Description | Editor, reviewer, lead, administrator. |
| User value | Separation of duties |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Invited user |
| Main flow | 1. Administrator assigns a role. |
| Alternative flow | Remove access |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | None |

Acceptance criteria:

- An administrator without a scholarly role cannot approve.
- Sign-in requires a second factor.

#### FR-037 Report handling

| Field | Specification |
|---|---|
| Description | Queue for user reports with severity and target time. |
| User value | Fast correction |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Reports exist |
| Main flow | 1. Classify. 2. Assign. 3. Resolve. 4. Log. |
| Alternative flow | Close as not an error, with a reason |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-038 |

Acceptance criteria:

- Each report shows Hadith ID and version.
- Overdue critical reports alert the lead.

### Reporting

#### FR-038 Report a problem

| Field | Specification |
|---|---|
| Description | Learner reports an error in a Hadith. |
| User value | Shared accuracy |
| Priority and release | Must have (MVP), MVP |
| Preconditions | None |
| Main flow | 1. Choose part. 2. Write. 3. Send. |
| Alternative flow | Add an email |
| Error handling | Offline: saved and sent later |
| Dependencies | FR-037 |

Acceptance criteria:

- ID and content version are attached automatically.
- A reference number is shown.
- No personal data is required.

#### FR-039 My progress

| Field | Specification |
|---|---|
| Description | Shows learning, memorized and stable Hadith. |
| User value | Clarity without judgment |
| Priority and release | Must have (MVP), MVP |
| Preconditions | Learning data |
| Main flow | 1. Open My Hadith. 2. See the lists. |
| Alternative flow | None |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | FR-016 |

Acceptance criteria:

- "Stable" means recalled after a gap of 30 days or more.
- No points, ranks or religious scores.
- Data can be read as text, not only as a graphic.

#### FR-040 Consented, minimal measurement

| Field | Specification |
|---|---|
| Description | Anonymous counts to improve learning, off until accepted. |
| User value | Improvement without tracking |
| Priority and release | Should have, MVP |
| Preconditions | Clear choice given |
| Main flow | 1. Ask once. 2. Send batched counts. |
| Alternative flow | Decline; nothing is sent |
| Error handling | General rule: explain in plain Arabic, keep the learner's work, offer one way forward |
| Dependencies | D-10 |

Acceptance criteria:

- Nothing is sent before consent.
- No reflection, search text or Hadith title is sent.
- Can be changed in Settings.

## 4. Business rules

| ID | Rule |
|---|---|
| BR-01 | Only records in the state Published may enter an app package. |
| BR-02 | Every Hadith display shows its source and grade. A grade without a named scholar is invalid. |
| BR-03 | No record may be approved by the person who verified it. |
| BR-04 | The Hadith text cannot be edited after verification without returning to Text Verification. |
| BR-05 | A learner is offered at most one new Hadith a day. |
| BR-06 | "Memorized" requires one full recall without hints. "Stable" requires a successful recall at least 30 days after the previous one. |
| BR-07 | Results map to the algorithm as: fluent = Good, very easy = Easy, slip or hesitation = Hard, forgotten part = Again for that segment, not recalled = Again. |
| BR-08 | The first review is always on a later calendar day than first learning. |
| BR-09 | Four failed results on one item trigger support mode and pause new Hadith. |
| BR-10 | Daily work stays within the chosen minutes. Postponed work is not reported as failure. |
| BR-11 | At most one notification a day. None before the learner agrees. |
| BR-12 | Reflections never leave the device in the MVP and are never measured. |
| BR-13 | A critical content error is withdrawn before it is corrected. |
| BR-14 | Sync conflicts: review history is merged as events; the schedule is recalculated; for text, the later edit is kept and the earlier one is saved as a copy. |
| BR-15 | All results from recall are described as self-assessed. |

## 5. Non-functional requirements

Targets are proposals by the study team. "Firm" means required for launch. "Needs validation" means a technical test must confirm the number first.

| ID | Quality | Target | How it is checked | Status |
|---|---|---|---|---|
| NFR-01 | Performance | Cold start to usable Today screen: 2.0 s or less at the 90th percentile on a reference mid-range Android phone | Device test | Needs validation |
| NFR-02 | Performance | Opening a Hadith: 200 ms or less from local storage | Automated test | Needs validation |
| NFR-03 | Availability | All learning functions work with no connection | Test in flight mode | Firm |
| NFR-04 | Availability | Content delivery 99.5% a month; an outage must not affect learning | Monitoring | Proposed |
| NFR-05 | Reliability | 99.5% or more of sessions without a crash in beta, 99.8% after launch | Crash reports, with consent | Proposed |
| NFR-06 | Reliability | No loss of saved review results after forced closing, 100 repetitions | Automated test | Firm |
| NFR-07 | Scalability | 1,000 Hadith and 10,000 review events per learner without missing the targets above | Load test | Needs validation |
| NFR-08 | Accessibility | WCAG 2.2 AA used as the reference, including 4.5:1 text contrast | Audit | Firm |
| NFR-09 | Accessibility | All tasks possible with VoiceOver and TalkBack in Arabic; touch areas at least 48 dp | Test with users | Firm |
| NFR-10 | Security | No high or critical open finding at launch; secrets in the system keystore | Independent review | Firm |
| NFR-11 | Privacy | No personal data leaves the device in the MVP without consent; tested by traffic inspection | Network test | Firm |
| NFR-12 | Maintainability | Scheduling and content rules covered by automated tests, 90% of branches | Build report | Proposed |
| NFR-13 | Localization | No text in code; Arabic first; a second language possible without layout change | Pseudo-language test | Firm |
| NFR-14 | Arabic typography | Diacritics never collide or clip in a set of 50 difficult lines, on both systems | Visual comparison and reviewer | Needs validation |
| NFR-15 | Arabic typography | Hadith text 24 pt or more by default, line height 1.8 or more, never fully justified by stretching | Design review | Proposed |
| NFR-16 | RTL | All screens designed right to left; numbers and references remain correctly ordered | Test set | Firm |
| NFR-17 | Dates and numbers | Follow device settings; Hijri date optional; scheduling uses the local calendar day | Test set | Firm |
| NFR-18 | Backup | Backup and restore reproduce data exactly for 1,000 items | Automated test | Firm |
| NFR-19 | Error recovery | A failed content update leaves the previous version working | Fault test | Firm |
| NFR-20 | Compatibility | Current and two previous major iOS versions; Android versions covering 90% or more of target users | Store data | Needs validation |

## 6. Definition of done for the MVP

1. Every MVP requirement passes its acceptance criteria on both systems.
2. Every published Hadith has complete mandatory fields and two signatures.
3. A learner can use the app for 30 days without a connection after installing it.
4. No high or critical security finding is open.
5. Six of six usability participants complete a review without help.
