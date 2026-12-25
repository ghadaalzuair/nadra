# Deliverable 11: Privacy and Security Requirements

**Treat learning activity as sensitive data, and keep it on the phone.** Saudi law classes data that reveals religious belief as sensitive [S32]. Whether Hadith-learning records fall under that definition is a question for a qualified lawyer. The product should behave as if they do.

This section reports published texts. It is not legal advice.

## 1. What the law says and what we do

| Topic | Verified finding | Product requirement |
|---|---|---|
| Sensitive data | Includes data revealing religious, intellectual or political belief (Art. 1) [S32] | Classify progress, favorites and reflections as sensitive |
| Consent | Generally required, and may be withdrawn; exceptions exist (Arts. 5 and 6) [S32] | Separate, plain choices; nothing pre-selected |
| Consent as a condition | Not allowed unless directly related to the service (Art. 7) [S32] | Declining measurement changes nothing |
| Privacy policy | Must be available before collection (Art. 12) [S32] | Arabic notice before any data is sent |
| Rights | To be informed, to access, obtain a copy, correct and request destruction (Art. 4) [S32] | Export and delete inside the app |
| Transfer abroad | Allowed for listed purposes with conditions, including minimum necessary data (Art. 29) [S32]; updated regulation and standard clauses since 1 September 2024 [S33] | No personal data on servers in the MVP; legal review before V1 |
| Breach | Notify the authority, and individuals when harm is possible (Art. 20) [S32] | Written response plan before V1 |
| Penalties | Up to SAR 5 million for general violations; up to two years or SAR 3 million for harmful disclosure of sensitive data (Arts. 35 and 36) [S32] | Avoid holding the data |

## 2. Data inventory

| Data | MVP | V1 | Retention |
|---|---|---|---|
| Progress and review history | Device | Device, plus server by choice | Until deleted |
| Reflections | Device, encrypted | Device; sync only by separate choice | Until deleted |
| Name, birth date, contacts, location | Never collected | Never collected | None |
| Email | Only if given in an error report | Account, by choice | Report email: 90 days after closing |
| Anonymous measurement | After consent | After consent | Raw 90 days; totals 24 months |
| Crash information | After consent | After consent | 90 days |
| Audio recordings | Not present | Device only | 7 days unless kept |

Retention periods are proposals for legal review. "Anonymous" must be tested: small groups and rare combinations can identify people.

## 3. Security requirements

| ID | Requirement | Check |
|---|---|---|
| SEC-01 | Encrypt reflections and backup files; keep keys in the system keystore | Code review and device test |
| SEC-02 | Use current TLS for all traffic; refuse invalid certificates | Network test |
| SEC-03 | Sign content packages; refuse altered ones | Tampering test |
| SEC-04 | Optional app lock with device biometrics for reflections (V1) | Functional test |
| SEC-05 | Second factor and least privilege for editors | Access review each quarter |
| SEC-06 | Permanent audit record of approvals and releases | Attempt to alter it |
| SEC-07 | No advertising or tracking libraries | Dependency list in every build |
| SEC-08 | Hide reflections in the app switcher preview | Device test |
| SEC-09 | Test restoring the content database every quarter | Recorded exercise |
| SEC-10 | Independent security review before public launch and before accounts | Report with no open high finding |
| SEC-11 | V1: isolate each learner's data at database level | Automated cross-account tests |

## 4. Access

| Role | Hadith content | Error reports | Learner data |
|---|---|---|---|
| Editor | Create drafts | Read assigned | None |
| Reviewer | Verify | Decide | None |
| Scholarly lead | Approve, withdraw | Decide | None |
| Administrator | Manage users, no approval | Manage | None in the MVP; support cases only in V1 |

## 5. Third parties

| Service | MVP | Condition |
|---|---|---|
| Content delivery network | Yes | Receives an IP address; disclose it and limit logs |
| Crash reporting | Optional | Consent; no Hadith titles or text |
| Measurement | Self-hosted or privacy-focused | Consent; batched counts |
| Sign-in and database | V1 | Agreement, location and transfer review |
| AI services | None in the app | Editorial use without learner data |

## 6. Needs qualified legal review

1. Whether learning records are sensitive data, and the lawful basis for each use.
2. Registration duties and the need for a data protection officer.
3. Hosting location and transfer safeguards before V1.
4. Children: minimum age, guardian consent and store age rating.
5. Whether publishing religious educational content from Saudi Arabia needs a license or approval. **No verified answer was found in this study.**
6. Rules on collecting donations in the Kingdom.
7. Content licenses with HadeethEnc, authors and readers.
8. Duties in other Arab countries before expanding there.
