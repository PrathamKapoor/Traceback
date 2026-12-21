# Traceback demo

Pratham Kapoor · LearningPanda National AI Agents Hackathon 2026

The video uses two scripted learner profiles, reproducible lesson draws and a simulated 24-hour interval. Screens come from the working app. Captions and synthetic narration accompany the recording. There is no pilot result.

**0∶00 · Traceback**

Two students give the same wrong answer. How do you know which lesson each one needs?

**0∶05 · Student A**

Both students choose the route through A. Six plus three gives nine. The cheapest route actually costs eight.

**0∶12 · Two explanations**

One student counts edges. The other stops as soon as the search reaches the destination. Both rules predict nine.

**0∶19 · The probe**

Traceback tests seventy-seven ways to edit one edge. Only one separates the three predictions while keeping the same best route and avoiding ties.

**0∶29 · Student A**

The cost from B to C drops to three. Our first student still takes the two-edge path and answers nine.

**0∶35 · Student A**

They confirm that they counted edges. Now the tutor has a reason to compare hop count with total cost.

**0∶42 · Student A**

The tutor shows how an extra edge saves a unit of cost. Two plus five plus one makes eight.

**0∶49 · Student B**

Start again with the second student. Same first answer, same edit. This time they choose the path through C, costing ten.

**0∶58 · Student B**

They say they stopped when the destination was first reached. The agent checks that explanation against both routes.

**1∶04 · Check the evidence**

Here is its interpretation. Students can challenge it. A guess or conflicting evidence leaves the question open.

**1∶11 · Replay**

Watch the search. The first offer to the destination costs ten. That value is tentative.

**1∶17 · Replay**

The route through A brings it down to nine. There is still a cheaper node waiting.

**1∶21 · Replay**

The route through D brings it down to eight. Now the destination can be settled.

**1∶26 · Teach the pupil**

Now the student takes over. A virtual pupil follows the same shortcut. Can the student break it?

**1∶32 · Counterexample**

With a direct cost of three, both methods agree. That example cannot show why the shortcut fails.

**1∶39 · Counterexample**

Raise the direct cost to five. The student predicts five for the pupil and four for the real minimum.

**1∶45 · Counterexample**

The solver confirms both predictions. The student has constructed a counterexample.

**1∶51 · Transfer**

Next comes a fresh routing problem without hints. The first attempt is recorded separately from the guided exercise.

**1∶58 · Transfer**

The new path costs twelve. A second network unlocks a day later to check what stuck.

**2∶03 · Skill map**

Every skill links back to the actual attempts. The learner can inspect the evidence and the next review time.

**2∶11 · Agent lab**

Change the starting graph in the lab. The agent searches again and can recommend a different edit.

**2∶16 · 24 hours later**

We advance the test clock by a day for this demonstration. The next check uses another network.

**2∶23 · Feedback loop**

Only the first delayed answer updates the lesson format that was shown. A skipped review earns no credit.

**2∶29 · Lesson policy**

Thompson sampling uses these outcomes to choose between a worked example and asking the learner to explain a step.

**2∶37 · Traceback**

Traceback runs offline. These are scripted examples. A student pilot is the next step to measure learning.
