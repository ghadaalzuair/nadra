# Deliverable 10: Database Blueprint

**Public content and private learning data are two separate databases that meet only through a Hadith ID and a text version.** This is a logical model, not an implementation.

## 1. Entity relationships

```mermaid
erDiagram
  HADITH ||--|{ TEXT_VERSION : has
  TEXT_VERSION }o--|| CHAPTER : "found in"
  CHAPTER }o--|| BOOK : "part of"
  BOOK }o--|| SOURCE : "part of"
  SOURCE ||--o{ EDITION : "printed as"
  TEXT_VERSION }o--|| EDITION : "copied from"
  TEXT_VERSION }o--|| NARRATOR : "companion"
  TEXT_VERSION ||--|{ SEGMENT : "split into"
  TEXT_VERSION ||--o{ REFERENCE : takhrij
  HADITH ||--|{ GRADING : has
  HADITH ||--|{ EXPLANATION : has
  HADITH ||--o{ VOCABULARY : has
  HADITH }o--o{ TOPIC : tagged
  HADITH ||--o{ QUESTION : checks
  TEXT_VERSION ||--|{ VERIFICATION : "verified by"
  HADITH ||--o{ REVISION : changes
  HADITH ||--o{ ERROR_REPORT : receives
```

The diagram above is public content. The one below is private to each learner.

```mermaid
erDiagram
  LEARNER ||--|| PREFERENCE : sets
  LEARNER ||--o{ LEARNING_ITEM : learns
  LEARNING_ITEM ||--o{ REVIEW_EVENT : records
  LEARNER ||--o{ SESSION : opens
  SESSION ||--o{ REVIEW_EVENT : contains
  LEARNER ||--o{ REFLECTION : writes
  LEARNER ||--o{ FAVORITE : marks
  LEARNER ||--o{ COLLECTION : creates
  LEARNER ||--o{ REMINDER : schedules
  LEARNING_ITEM }o--|| SEGMENT : "refers to"
```

## 2. Public content

Every entity has an ID that never changes. "PK" is the primary key.

| Entity | Purpose | Important fields | PK | Relationships | Validation |
|---|---|---|---|---|---|
| Hadith | The stable subject that all else refers to | short title, state, learning text version, content version | hadith_id | Text versions, gradings, topics | Published only with every mandatory field |
| Text version | Exact wording in one place | diacritized text, plain text, narrator introduction, body, edition, volume, page, number | text_id | Hadith, chapter, edition, narrator | Text locked after verification; checksum stored |
| Segment | Phrase for learning | order, start, end | segment_id | Text version | Together, segments equal the full text exactly |
| Narrator | Companion narrator | name, short biography, biography source | narrator_id | Text versions | Name approved by the reviewer |
| Source | Original collection | title, compiler, death year | source_id | Books, editions | From a controlled list |
| Edition | Printed or digital edition | editor, publisher, year, numbering scheme | edition_id | Source | Numbering scheme required |
| Book and Chapter | Position in a source | title, order | book_id, chapter_id | Source | Order unique inside its parent |
| Reference | One takhrij line | source, number, narrator, note | reference_id | Text version | Source and number required |
| Grading | One scholar's grade | grade, scholar, work, page | grading_id | Hadith | Scholar and work required; never averaged |
| Explanation | Meaning and lessons | type, text, author, license, source link | explanation_id | Hadith | Author and license required |
| Vocabulary | Word meanings | word, position, meaning, source | vocabulary_id | Hadith | Position must match the text |
| Topic | Browsing theme | name, parent | topic_id | Hadith | Controlled list |
| Question | Meaning check | prompt, options, answer, reason | question_id | Hadith | Separate approval; no altered Hadith text |
| Verification | One signed step | step, person, result, evidence, time | verification_id | Text version | Cannot be edited; approver differs from verifier |
| Revision | History of change | field, old, new, reason, person, time | revision_id | Hadith | Add only |
| Error report | Message from a learner | part, note, content version, optional email, state | report_id | Hadith | Email deleted 90 days after closing |

## 3. Private learner data

In the MVP these live only on the device. "Learner" is a local profile with a random ID, not a person's name.

| Entity | Purpose | Important fields | PK | Relationships | Validation | Sensitivity |
|---|---|---|---|---|---|---|
| Learner | Owner of the data | random ID, created date, app version | learner_id | All private data | No name required | Low alone |
| Preference | Choices | pace, text size, diacritics, theme | learner_id | Learner | Known values only | Low |
| Learning item | Memory state of a segment or a Hadith | type, state, stability, difficulty, due date, failures | item_id | Segment or Hadith, text version | One active item per learner and target | High: reveals religious learning |
| Review event | One result | time, local date, result, hints, weak segments, duration | event_id | Learning item, session | Add only | High |
| Session | One sitting | start, end, type | session_id | Review events | End after start | Medium |
| Reflection | Private thought or intention | text, prompt, follow-up date | reflection_id | Hadith | Never measured or sent | **Very high** |
| Favorite | Marked Hadith | time | learner_id + hadith_id | Hadith | Unique | High |
| Collection | Personal list | name, order | collection_id | Hadith | Name length | High |
| Reminder | Notification choice | time, days, paused until | reminder_id | Learner | Valid time | Low |

"Learning progress" is **calculated** from learning items and review events. It is not stored as a separate truth, so it cannot disagree with them.

## 4. Rules between the two sides

1. Private data refers to `hadith_id`, `text_id` and `segment_id`. It never copies Hadith text.
2. A corrected text gets a new `text_id`. The old one stays readable for history, but is not taught.
3. If segments change, the learner's items move to the new segments and restart at a shorter interval.
4. A withdrawn Hadith is hidden and its reviews stop. Reflections remain with the learner.
5. Schedule fields also store the algorithm version, so a later upgrade can recalculate from events.

## 5. Example of one verified record

The structure below is filled only with items checked in this study. Empty fields show what the reviewer must complete.

| Field | Value | State |
|---|---|---|
| Hadith | Actions are by intentions | Working title |
| Text version | «إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى…» | Excerpt matched in two digital editions |
| Companion narrator | Umar ibn al-Khattab, may Allah be pleased with him | As shown by HadeethEnc through Nawawia |
| Source and number | Sahih al-Bukhari, Hadith 1 | Matched in the digital library |
| Edition, volume, page | Sultaniyya edition, 1/6 | Matched in the digital library |
| Grade | Sahih, as shown by HadeethEnc | Reviewer must record the grading reference |
| Reviewer and approver | To be assigned | **Not verified for publication** |
