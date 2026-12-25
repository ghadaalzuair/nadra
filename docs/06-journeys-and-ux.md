# Deliverable 6: Learning Design, User Journeys and UX

**One principle shapes every session: try to recall, then reveal.** The app opens on a single next step, runs for five to ten minutes, and never punishes absence.

## 1. Learning science, translated into behavior

| Principle | Evidence | Product behavior |
|---|---|---|
| Retrieval practice | Practice testing was rated high utility across ages and materials [S10] | The text stays hidden until the learner has tried |
| Free recall over recognition | Generating an answer is described as more effective than fill-in or multiple choice [S13] | Blanks are a step toward full recall, never the final proof |
| Spacing | Distributed practice was rated high utility [S10] | Reviews are spread over days, weeks and months |
| No universal interval | In one study of over 1,350 people, the best gap was 20 to 40% of a one-week delay but 5 to 10% of a one-year delay [S11] | No fixed 1-3-7-14-30 rule; intervals adapt |
| Chunking and cognitive load | Professional judgment; not reviewed here | Long Hadith are split at meaning breaks by an editor |
| Interleaving | Professional judgment; not reviewed here | Reviews mix Hadith; new learning stays on one |
| Desirable difficulty | Professional judgment; not reviewed here | Hints are available but reduce the assessed grade |
| Feedback | Professional judgment | The exact text appears at once, with differences marked by the learner |
| Habit formation | Average 66 days, range 18 to 254; one missed day did not matter materially [S12] | A chosen daily cue; no streak loss |
| Memory consolidation | Follows from spacing | The first review comes on another day |

These studies did not test Hadith memorization. The product must measure its own results.

## 2. Memorization methods assessed

| Method | Decision | Reason |
|---|---|---|
| Reading and repetition | First exposure only | Rereading alone was rated low utility [S10] |
| Memorizing by phrase | **MVP** | Small, meaningful units |
| Progressive hiding | **MVP** | Smooth bridge from reading to recall |
| Fill in the blank | **MVP** | Targets weak words; quick |
| First-word hints | **MVP**, as a hint | Helps recovery without giving the answer |
| Full recall with self-assessment | **MVP**, the main proof | Closest to the real goal |
| Listening | V1 | Valuable, but needs licensed audio |
| Recording and self-comparison | V1 | Useful and private; needs no recognition |
| Word ordering | Could have | Good variety, weak proof |
| Multiple choice for wording | Not for wording | Shows wrong versions of the Prophet's words |
| Automatic speech recognition | Future, after validation | See below |

**Why speech recognition waits.** An untuned Whisper-medium model reached a 16.7% word error rate on a classical Arabic test set and produced almost no diacritics [S14]. Newer Arabic-adapted models do better on diacritics, but errors remain [S15]. A false "you made a mistake" on a Hadith damages trust. Self-assessment must be labelled as self-assessment.

**Rule on distractors.** Never display an altered Hadith as if it were a possible text. Blanks offer real words from the same Hadith, or are answered from memory.

## 3. Adaptive review

**Recommendation:** use the open FSRS algorithm on the device. A Dart version exists under the MIT license [S16]. Anki offers it as an alternative to SM-2 and says it aims to schedule more efficiently [S17]. Start with default parameters and a 90% target recall. That target needs validation with learners.

A long Hadith is scheduled by segment while it is being learned. After the learner recalls all segments together on two different days, it becomes one item.

| Learner result | Stored grade | What the learner sees | What happens next |
|---|---|---|---|
| Correct, fluent | Good (or Easy, if chosen) | Short confirmation, then meaning in one line | Interval grows |
| Correct with hesitation or a small slip | Hard | Exact text with the place to watch | Interval grows slowly |
| Forgot part of the text | Again, for that segment only | The missing segment is rebuilt with hiding | Segment returns next day; the rest keeps its schedule |
| Could not recall | Again | Listen or read, then guided recall, no negative wording | Returns the same day if time allows, then next day |
| Fails four times in the same item | Flagged "needs a new approach" | Smaller segments, vocabulary first, option to pause | New Hadith are held until it recovers |

**Daily load.** The default limit is ten minutes. If more is due, the app chooses the items closest to being forgotten and quietly spreads the rest. It never shows a large red backlog.

## 4. Example cycle for one Hadith

| Stage | When | Content shown | Time |
|---|---|---|---|
| 1. First exposure | Day 0 | Text, narrator, source, grade | 1 min |
| 2. Reading | Day 0 | Same text, slow reading | 1 min |
| 3. Understanding | Day 0 | Three to five key words, a short meaning | 2 min |
| 4. Memorization | Day 0 | One segment at a time, words fading | 3 to 4 min |
| 5. Immediate recall | Day 0, end of session | Blank page, first word on request | 1 min |
| 6. Scheduled review | Next day, then adaptive | Recall, reveal, assess | Under 1 min each |
| 7. Long-term recall | Weeks and months | Whole Hadith, mixed with others | Under 1 min |
| 8. Reflection | After first success, optional | One open question | Free |
| 9. Application | Optional | One small intention, chosen by the learner | Free |

At most one new Hadith a day. The learner may choose fewer. Durations are design targets to test, not findings.

## 5. First and returning experience

**First use:** promise in one sentence, choose a starting point ("I am starting" or "I have memorized before"), then the first Hadith. No account. No permission requests before the first Hadith ends. The reminder question comes after the first success.

**Returning:** one next action, in this order: due reviews, unfinished memorization, new Hadith, nothing due. "Nothing due today" is a good outcome and is presented as one.

## 6. Journey maps

### A. Learning a new Hadith

| Element | Detail |
|---|---|
| Goal | Meet and understand one authentic Hadith |
| Entry | Today screen or library |
| Actions | Read, tap a word for its meaning, open the source |
| Decisions | Memorize now, save for later, or stop |
| System | Shows text, narrator, source and grade together; records "read" |
| Friction | Too much explanation at once |
| Mitigation | Short meaning first; full explanation on request |
| Success | The learner can say the main meaning and knows the source |

### B. Memorizing a Hadith

| Element | Detail |
|---|---|
| Goal | Recite the exact wording without looking |
| Entry | "Memorize" from the Hadith or an unfinished session |
| Actions | Read a segment, recall as words fade, fill blanks, recite the whole |
| Decisions | Ask for a hint, repeat a segment, stop and keep place |
| System | Saves after each step; schedules the first review for another day |
| Friction | Long texts; frustration with similar phrases |
| Mitigation | Editor-made segments; smaller steps after failure |
| Success | One full recall without hints |

### C. Reviewing

| Element | Detail |
|---|---|
| Goal | Keep the wording alive |
| Entry | Today screen or reminder |
| Actions | See the title and first words, recite, reveal, assess |
| Decisions | One of four honest results |
| System | Updates the schedule; shows the next item |
| Friction | Over-generous self-assessment |
| Mitigation | Reveal by segment, ask "which part?" rather than "how good?" |
| Success | Queue finished within the chosen time |

### D. Understanding

| Element | Detail |
|---|---|
| Goal | Know what the Hadith teaches |
| Entry | Meaning section of any Hadith |
| Actions | Read the meaning, key words and lessons; answer one check |
| Decisions | Open the full explanation or the original source |
| System | Names the author of the explanation; separates it from the text |
| Friction | Confusing commentary with the Hadith |
| Mitigation | Different heading, source line and visual treatment |
| Success | Correct answer to a meaning question approved by the reviewer |

### E. Reflecting and applying

| Element | Detail |
|---|---|
| Goal | Connect the Hadith to life |
| Entry | After understanding or memorizing; always optional |
| Actions | Write a line, or choose a small intention |
| Decisions | Keep, edit or delete; allow one gentle follow-up |
| System | Stores it on the device only; never scores it |
| Friction | Feeling judged |
| Mitigation | No counters, no sharing prompt, skip is equal |
| Success | The learner felt it was theirs |

### F. Searching

| Element | Detail |
|---|---|
| Goal | Find a specific Hadith |
| Entry | Library search |
| Actions | Type part of the text with or without diacritics |
| Decisions | Filter by source or topic |
| System | Ignores diacritics and letter variants; shows matched words |
| Friction | The Hadith is not in our collection |
| Mitigation | Say so plainly and offer to search Dorar; never imply that it is weak |
| Success | Found, or clearly told that it is not included |

### G. Reporting questionable content

| Element | Detail |
|---|---|
| Goal | Correct an error |
| Entry | "Report a problem" on each Hadith |
| Actions | Choose the part, add a note, optionally add an email |
| Decisions | Send now or when online |
| System | Attaches Hadith ID and content version; gives a reference number |
| Friction | Never hearing back |
| Mitigation | Published correction log; reply if an email was given |
| Success | Report acknowledged and resolved within the service target |

### H. Returning after several days

| Element | Detail |
|---|---|
| Goal | Continue without shame |
| Entry | Opening the app after four days or more |
| Actions | Accept a light restart |
| Decisions | Five minutes, ten minutes, or choose one Hadith |
| System | Recalculates priority; spreads the rest over the following days |
| Friction | A large overdue pile |
| Mitigation | Never show the total; no broken-streak message |
| Success | One completed review on the day of return |

## 7. Main flows

```mermaid
flowchart TD
  A[Open the app] --> B{Reviews due?}
  B -- Yes --> C[Review: recall, reveal, assess]
  C --> D{Time left?}
  D -- Yes --> E{Unfinished Hadith?}
  D -- No --> Z[Calm finish]
  B -- No --> E
  E -- Yes --> F[Continue memorizing]
  E -- No --> G[Offer one new Hadith]
  G --> H[Read and understand]
  H --> I{Memorize?}
  I -- Yes --> F
  I -- Not now --> Z
  F --> J[Optional reflection]
  J --> Z
```

```mermaid
flowchart LR
  R[Recall from memory] --> S[Reveal by segment]
  S --> T{Result}
  T -- Fluent --> U[Longer interval]
  T -- Small slip --> V[Slightly longer interval]
  T -- Part forgotten --> W[Rebuild that segment]
  T -- Not recalled --> X[Guided recall today]
  W --> Y[Return next day]
  X --> Y
```

## 8. UX principles and refusals

| Principle | Testable meaning |
|---|---|
| One next action | The opening screen has one primary button |
| Text first | The Hadith is the largest element on its screen |
| Calm | No sound, badge or animation starts by itself |
| Honest | "Self-assessed" is written wherever results are shown |
| Interruptible | Closing at any step loses at most the current item |
| Respectful | No jokes, mascots or confetti around Hadith text |

**We refuse:** points, leagues, public comparison, religious scoring, guilt messages, ads, and sharing prompts after reflection.
