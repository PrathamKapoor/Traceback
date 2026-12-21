# Traceback

An AI tutor that tests why two students chose the same answer

Pratham Kapoor · LearningPanda National AI Agents Hackathon 2026

*Feature deck transcript. The examples are scenarios for a proposed pilot.*

## A wrong answer can hide two different rules

Two students choose a route that costs 9. Another route costs 8. Where did each student go wrong?

### Student A

“I took the path with the fewest edges and added up the costs.”

### Student B

“I stopped as soon as Dijkstra found a route to the destination.”

**Each student needs a different explanation. The first answer alone cannot tell us which one.**

- Cornell CS 2110, Shortest paths. https://courses.cs.cornell.edu/courses/cs2110/2026sp/lectures/lec23/

## What the research leaves open

Existing tutors can track mistakes and personalise practice. How much can we infer from a single answer?

### Diagnosis

In one Dijkstra study, the researchers’ models explained 16% of 451 incorrect traces. Traceback asks for another step before assigning a cause.

### Teaching

A student who can correct a simulated learner can show where a shortcut fails. We still need to test whether the skill transfers.

### Retention

A correct retry may reflect recent help. We check an unseen task without hints and schedule another for the next day.

**The 16% figure describes the study’s coverage. Traceback has no measured student outcomes yet.**

- Tilanterä et al., ITiCSE 2025. https://doi.org/10.1145/3724363.3729081
- Prasad et al., CAV 2025. https://cs.brown.edu/people/sk/Publications/Papers/Published/pgnk-ltl-tutor/
- Chase et al., 2009. https://aaalab.stanford.edu/assets/papers/2009/Protege_Effect_Teachable_Agents.pdf
- Pan and Rickard. https://doi.org/10.1037/bul0000151

## One change separates the predictions

Traceback lowers the cost from B to C from 7 to 3. The cheapest route still costs 8. What does each method predict now?

### 9 again

The route through A takes two edges. A learner counting edges sticks with the same route.

### 10 instead of 9

The route through C now reaches the destination first during the search. Stopping there misses two later improvements.

### 8 again

The path through B and D still costs 2 + 5 + 1. Dijkstra keeps improving tentative distances until the minimum is final.

**The student explains one step before the tutor reveals its interpretation.**



## How the agent chooses a lesson

Traceback compares a student’s route and explanation with predictions from a graph solver.

### Counting edges

Ask the learner to compare the two-hop route with a cheaper three-hop route. They choose which cost matters.

### Stopping early

Replay the destination cost as it falls from 10 to 9 to 8. Ask when the search can safely stop.

### Uncertain evidence

If the student guessed or disagrees, withdraw the label. Walk through the example and keep the attempt open for review.

**A student can challenge the explanation and inspect the evidence behind it.**

- Cornell CS 2110. https://courses.cs.cornell.edu/courses/cs2110/2026sp/lectures/lec23/

## Can the student make the tutor fail?

The student takes control of the graph. A simulated pupil follows the suspected shortcut.

### Before the edit

The direct route costs 3. Two edges cost 2 each. The pupil and the solver both choose the direct route.

### After the edit

Raise the direct cost to 5. The pupil still takes that route. The student must predict why the solver now chooses 4.

**The student supplies a counterexample and predicts both results before seeing the replay.**

- Chase et al., The protégé effect. https://aaalab.stanford.edu/assets/papers/2009/Protege_Effect_Teachable_Agents.pdf

## What carries over to a new problem?

The same shortest-path principle appears in algorithms and link-state routing on the GATE CS syllabus.

### Independent check

The learner chooses a route through a new network without hints. The system records the first attempt separately from coached work.

### Concept map

Each skill links to attempts that support it. Students can see why the agent recommends revisiting a prerequisite.

### Next-day review

A new routing problem becomes available after 24 hours. Missing responses stay separate from incorrect answers.

**These tasks test the same underlying idea in a different setting. Broader transfer remains untested.**

- IIT Guwahati, GATE CS syllabus, sections 5 and 10. https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/CS_2026_Syllabus.pdf
- Cepeda et al., spacing. https://pubmed.ncbi.nlm.nih.gov/19076480/

## Which explanation should the tutor try next?

A two-arm bandit compares a worked example with a prompt to explain a choice. Both teach the same concept.

### Lesson choice

Thompson sampling draws from each format’s estimated success rate. The higher draw suggests a format for the next lesson.

### Learning signal

The first unaided answer on the delayed task updates the format the student actually saw. Repeated attempts earn no extra credit.

### Pilot design

For a controlled pilot, assign lessons at random and record recommendations separately. Report missing responses and sample sizes.

**The prototype can demonstrate policy updates. A larger study would have to establish learning gains.**

- Russo et al. https://arxiv.org/abs/1707.02038
- Schmucker et al., preprint. https://arxiv.org/abs/2508.00270

## What would convince us that it works?

The first release focuses on weighted paths and network routing. A small pilot can test usability and reveal failure cases.

### Software checks

Compare the solver with exhaustive path enumeration. Test both explanations, uncertainty and corrections, including a browser reload.

### Student evidence

Invite 8–12 volunteers. Report how often the agent abstains and how often reviewers agree with its diagnosis. Count unaided first attempts the next day.

**The central question is whether students can explain the rule and apply it again without help.**

- Bastani et al., PNAS 2025. https://doi.org/10.1073/pnas.2422633122
- Competition rules. https://learningpanda.ai/hackathon
