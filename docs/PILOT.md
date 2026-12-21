# First pilot protocol

**Status** · Proposed. No student responses have been collected. A scripted demo exercises the software only.

## Decisions to make before recruitment

Use a small voluntary feasibility sample of 8–12 college students. Explain that the tool can be wrong, participation is optional, withdrawal is allowed and scores have no academic consequence. Agree what will be collected, where it will be kept, who can view it and when it will be deleted. Check any applicable course or institutional requirements. Keep written consent and contact information separate from answers. Never post student exports to the public repository.

Pick a return window before starting, such as 24–48 hours. Record technical failures and dropouts even if a participant has no export. A delayed answer after that window is late. The application accepts it and the policy uses it, so flag it separately when analysing the study. Record attendance and timing outside the app. Device time is untrusted.

## Run one session

1. Use a fresh browser profile per student. Avoid showing the demo, README, expected routes and scored examples first. Confirm the student has not seen the tasks before.
2. In **On this device**, enable **Randomised pilot** before the first route. The lesson assignment is a separate coin flip. Adaptive suggestions are still logged. Record all first exposure assignments and retain participants in their assigned groups for reporting.
3. Ask the student to explain their route before seeing the agent's interpretation. With consent, take de-identified notes. Give two reviewers only the problem, response and explanation, with no model label or lesson. Have each choose fewest edges, first discovery, total cost, other or unclear. Preserve disagreements before adjudication.
4. Let the student accept or challenge the interpretation, finish the lesson, teach the pupil and try the unaided task. Record technical difficulties, time on task and whether the assignment differed from the actual lesson. If a learner withdraws consent, delete the record according to the agreed process.
5. Return after 24 hours in the same profile. Record completion, skip or nonreturn. Use **Evidence → Export JSON** only with permission. Take a single latest export per participant. For a nonreturn, use a consented initial export if available. Distinguish people absent from the exported dataset.
6. Keep records private. Aggregate locally. Inspect any record the tool rejects. Do not silently discard an anomaly.

## Count before interpreting

| Endpoint | Numerator | Denominator |
| --- | --- | --- |
| Coverage | Retained, specific interpretations | All completed reasoning checks |
| Agreement | Adjudicated labels matching the agent | All retained interpretations with a review |
| Counterexamples | At least one valid new edit with both predictions | Students reaching the lab |
| Immediate | Correct first unaided transfer | First transfer attempts |
| Return | Answered within the prespecified window | Assigned participants due for review |
| Delayed | Correct first delayed responses in window | Delayed responses in window |

Show counts for each arm. Provide pending, skipped, late, overdue and unexported counts. Report guesses as a separate sensitivity check. Include bounds for missing responses. For example, report the fraction correct if all missing outcomes were incorrect and if all were correct. Do not report a comparison of learning gains as established by this small sample.

## Local aggregation

Run from the repository root with explicitly authorised files stored outside this checkout.

```sh
node scripts/pilot.mjs /private/study/01.json /private/study/02.json
```

This script counts randomised first rounds with assignments. It flags exact start and attempt timestamp duplicates, excludes adaptive sessions, validates the task scores and earliest return date, and prints aggregate counts. It cannot verify a person's identity, infer consent, identify different exports made before later actions, assess reviewer agreement or infer missed enrolments. For the coverage and counterexample denominators keep the separate attendance sheet described above. Review the timestamps separately for late responses.

A larger trial could compare active counterexample creation with a duration-matched replay. This build randomises the explanation format only. Self-reported methods, sparse observations, fixed initial puzzles, loss of local storage, learning from repeated items and the uncalibrated noise model all limit inference.
