# Deliverable 8: Islamic Content Governance Framework

**No Hadith is published until a qualified human has checked its text, source and grade, and a second person has approved it.** Software and AI may prepare and compare. They never authenticate.

## 1. Why strictness is a product requirement

The same Hadith appears with different wording in different places. This was checked for "Actions are by intentions":

| Place checked | Wording after "ما نوى" | How it was checked |
|---|---|---|
| Sahih al-Bukhari, first Hadith, Sultaniyya edition 1/6 and al-Bugha edition 1/3 | فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا، أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا | Text excerpt from a digital library search |
| The version shown in Nawawia, from HadeethEnc record 66511 | فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى اللَّهِ وَرَسُولِهِ فَهِجْرَتُهُ إِلَى اللَّهِ وَرَسُولِهِ، وَمَنْ كَانَتْ هِجْرَتُهُ لِدُنْيَا يُصِيبُهَا أَوْ امْرَأَةٍ يَنْكِحُهَا | Read on the page |

Neither display is thereby wrong. A learner memorizing one wording and tested on another would be told, incorrectly, that they had erred. **Every text must therefore be tied to one named place in one named edition.** A specialist must confirm the example above against the printed books before it is used publicly.

There is also a store risk. Apple's rules bar inaccurate or misleading quotations of religious texts (guideline 1.1.5) [S18].

## 2. Source evaluation

| Source | Best role | Verified terms | Decision |
|---|---|---|---|
| HadeethEnc | Starting content: text, grade, explanation, word meanings, references | Free API without a key; offline storage and commercial use allowed; credit required; meaning must not be altered; translations may not be paywalled [S09] | **Primary digital source**, with written confirmation |
| Dorar Al-Saniyyah | Independent check of grading | Content is Dorar's exclusive property; bulk extraction and full storage prohibited; text may not be shown without its grading summary [S19] | **Checking and links only**; not a stored source |
| Sunnah.com | Cross-reference and numbering | Scraping and mass reproduction not allowed; individual Hadith for teaching allowed; data through its API; notes that some numbers may be inexact [S23] | **Links and cross-checks** |
| Printed critical editions | Final authority for wording | Classical text is old; the editor's introduction, notes and layout may be protected | **Final check** by the reviewer |
| King Salman Complex for the Prophetic Hadith, Madinah | Institutional endorsement or partnership | Established by royal order in 1439H [S24]; reusable digital content was not verified | **Approach early** |
| "Dalail" and Shamela research tools | Finding places and variants | Digital texts can contain errors; the tool used states that it does not grade | **Research aid only** |

HadeethEnc shows two versions of its terms. The older one bars any modification, addition or deletion [S25]. Splitting a Hadith into segments and writing questions could be read as modification. **Obtain written permission before content production.**

## 3. Reference collections

| Collection | Treatment |
|---|---|
| Sahih al-Bukhari and Sahih Muslim | Preferred for the MVP. Record the exact place |
| Sunan of Abu Dawud, al-Tirmidhi, al-Nasa'i and Ibn Majah | Allowed only with a named scholar's grade for that narration |
| Muwatta Malik and Musnad Ahmad | Same rule |
| The Forty Nawawi | A selection, not a primary source. Always cite the original collection. Later scholars discussed the grading of some entries, so each needs its own check |

No collection-wide grade is ever applied automatically to the Sunan, the Muwatta or the Musnad.

## 4. Hadith record

**Mandatory:** publication is blocked if any is missing.

| Field | Rule |
|---|---|
| Hadith ID | Permanent; never reused |
| Arabic text with diacritics | Exactly as in the named edition |
| Plain search text | Generated from the diacritized text, never edited by hand |
| Companion narrator | From the narrators list |
| Primary source, book, chapter, number | With the numbering scheme and edition |
| Edition, volume and page | Needed for the text check |
| Grade, grading scholar, grading reference | One or more; no unsigned grade |
| Short meaning, its author, its license | Kept apart from the text |
| Source link | Tested automatically each week |
| Verification state, reviewer, review date | Set by the workflow only |
| Content version | Increases with every published change |
| Segments | Made by an editor, approved by the reviewer |

**Optional:** full chain, takhrij, other references, variant wordings, full explanation, vocabulary, lessons, topics, related Hadith, related verses, circumstances of the Hadith when established, common misunderstandings, audio, editorial notes.

**Takhrij** is stored as structured references (source, number, narrator, note), not as one paragraph. This allows each line to be checked.

## 5. Verification workflow

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> SourceCheck
  SourceCheck --> TextVerification
  TextVerification --> GradingVerification
  GradingVerification --> ExplanationReview
  ExplanationReview --> Approval
  Approval --> Published
  SourceCheck --> Draft: rejected
  TextVerification --> Draft: rejected
  GradingVerification --> Draft: rejected
  ExplanationReview --> Draft: rejected
  Approval --> Draft: rejected
  Published --> UnderCorrection: error confirmed
  UnderCorrection --> TextVerification
  Published --> Withdrawn: serious error
  Withdrawn --> Draft
```

| Step | Who | Evidence required | Can software help? |
|---|---|---|---|
| Draft | Content editor | Record created from an allowed source | Import and field checks |
| Source check | Editor | Book, number and page confirmed | Compare with a second source |
| Text verification | Hadith reviewer | Letter and diacritic comparison with the edition | Highlight differences only |
| Grading verification | Hadith reviewer | Named scholar and reference | No |
| Explanation review | Hadith reviewer | Meaning, vocabulary, questions and segments are sound | Language checks only |
| Approval | A different person: scholarly lead | All steps signed | Blocks missing fields |
| Publication | System | Approved version packaged and signed | Yes |

Content waiting for verification **never appears in the public app**, not even with a warning label. Reviewers see it only in the content system.

## 6. Roles

| Role | Responsibility | Minimum for MVP |
|---|---|---|
| Content editor | Prepares records, segments and questions | 1 part-time |
| Hadith reviewer | Verifies text, grading and explanation | 1 with recognized Hadith qualifications |
| Scholarly lead | Final approval, disputed cases, method | 1, not the reviewer |
| Language editor | Diacritics and clear Arabic | 1 part-time |
| Product owner | Prioritizes; **cannot approve content** | 1 |

The reviewer and the lead should be named in the app, with their agreement. Naming the scholars is still an open decision.

## 7. Difficult cases

| Case | Rule |
|---|---|
| Scholars differ on the grade | Show each grade with its scholar. Do not merge or average. Exclude from the MVP |
| Weak narration | Not included in learning content |
| Fabricated narration | Never shown as a Hadith. A later "widely shared but not established" section would need separate approval |
| Wording variants | One learning text per Hadith; others listed as variants with their places |
| Sensitive legal topics | Excluded from the MVP unless the scholarly lead approves the explanation |
| Request for a ruling | The app gives no rulings and directs people to qualified authorities |
| Related verses | Only if the explanation's author made the link; verse text comes from an approved Mushaf source |

## 8. Corrections

| Severity | Example | First response | Resolution target |
|---|---|---|---|
| Critical | Wrong attribution, wrong grade, altered text | 4 working hours | Withdrawn the same day, corrected after review |
| High | Misleading explanation, wrong number | 1 working day | 5 working days |
| Normal | Typing error in a note, broken link | 3 working days | Next content release |

These are proposed service targets and need the reviewers' agreement.

1. The report arrives with the Hadith ID and content version.
2. The editor confirms it, and the reviewer decides.
3. A critical error is withdrawn remotely. Devices apply the withdrawal at their next connection.
4. The corrected version passes the full workflow again.
5. Learners who memorized a changed text see the old and new wording, with the reason.
6. The public correction log records the date, Hadith, change and reason.

An offline device cannot receive a withdrawal until it reconnects. The app shows the content version and date on the sources page.

## 9. Transparency on screen

Six things must always be distinguishable: the Hadith text, the source, the grade, the grading scholar, the explanation with its author, and the app's own learning notes. The narrator's introduction and the words of the Prophet ﷺ are visually separate. Questions and hints are labelled as the app's own.

## 10. Copyright and licensing

This is a reading of published texts, not legal advice.

| Material | Finding or position | Action |
|---|---|---|
| Classical Hadith text | Saudi law protects authors for life plus 50 years [S26]; the classical compilers died centuries ago | Low risk; confirm with counsel |
| Modern edited editions | Editing, alteration and creative compilations can be protected [S26] | Do not copy introductions, footnotes or layout |
| Modern explanations | Protected; short quotation needs source and author, within justified limits [S26] | Written license, or commission original text |
| Translations | Protected as separate works [S26] | Not in the MVP |
| Audio | Producers and performers are protected for 50 years [S26] | Record with a signed agreement |
| Databases | Protected when creative in selection or arrangement [S26] | Follow each source's terms |
| Fonts | License varies | Check embedding rights before design |

**Recommendation.** Begin with HadeethEnc content under written confirmation. Commission short original learning notes that the project owns. This avoids a dependence on any API at run time.

## 11. Limits on AI

| Allowed, with human approval | Never |
|---|---|
| Compare two texts and mark differences | Decide authenticity |
| Suggest topics and segments | Generate or complete Hadith text |
| Draft questions for review | Summarize scholarly opinion without a source |
| Find similar records | Publish or approve |
| Improve search ranking | Answer religious questions or give rulings |
