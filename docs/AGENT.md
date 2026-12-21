# How decisions are made

## Observe a procedure

The hidden variable is a possible procedure for one question. The four categories are fewest edges, first discovery, minimum cost and an unspecified method. The solver implements breadth-first search with path costs reported afterwards, a Dijkstra variant returning on first relaxation of the destination, and a complete Dijkstra search. Costs are positive integers. The example graphs are small enough to enumerate all simple routes independently. The full solver records each relaxation and settlement so there is a checkable reason for every highlighted path.

Start with four equal weights. For each named method, assign probability 0.88 to its predicted route and correct sum. Spread 0.12 equally across every other feasible route and a single inconsistent-answer bucket. The unspecified method is uniform across all outcomes. Multiply the previous weights by the response likelihoods and normalise. A declared guess provides no update. Both the noise rate and threshold are design assumptions. They were not learned from student data.

## Choose the next observation

For each edge try every alternative integer cost from 1 through 12. Discard changes that move the optimum, change its total, introduce equal best paths, tie distances in the settlement trace or fail to produce three distinct predicted totals. For a surviving candidate, score its expected entropy reduction in bits. Prefer the highest score, then the smallest absolute edit. The initial graph admits only one edit. The separate editor in Evidence exposes alternate inputs, several eligible edits and abstentions.

| Procedure | Start | After B → C falls from 7 to 3 |
| --- | --- | --- |
| Fewest edges | S → A → T costs 9 | S → A → T costs 9 |
| First discovery | S → A → T costs 9 | S → B → C → T costs 10 |
| Lowest cost | S → B → D → T costs 8 | S → B → D → T costs 8 |

The tutor asks for a structured explanation. It proposes a specific interpretation only if exactly one method matches both paths and both sums, the learner reports that same procedure, neither answer was guessed and its model weight is at least 0.75. Otherwise the tutor explains the general rule. The student can withdraw the interpretation before the teaching lab. Withdrawal removes the recorded reason and displayed weights while retaining the attempted routes. A full reset removes the local record.

## Select and test an explanation

The selected method determines lesson content. The policy controls the presentation format. A worked replay walks through route costs. A self-explanation prompt asks the learner for a rule before the replay. A clean profile starts with Beta(1,1) for each arm. For integer shapes a and b the a-th smallest of a+b−1 independent uniform draws has a Beta(a,b) distribution. The implementation samples both arms this way. Adaptive mode shows the larger draw. Pilot mode records that suggestion but independently flips a fair coin. All randomness stays on the device.

A virtual pupil follows the shortcut. The learner edits a direct edge and predicts both totals. Success requires disagreeing totals and accurate predictions on the first try at that weight. The lab does not update the policy. Incorrect, correct and missing transfer outcomes are distinct. At least 24 hours after the immediate attempt, the first submitted review increments the delivered format's first shape for a correct path and total, or its second for a miss. Unanswered and skipped checks never update it. Guessed delayed answers still count as attempts and carry a flag. The next completed round can use the updated counts.

The policy is a two-arm reinforcement learning bandit with delayed binary feedback. It has no contextual features or shared training server. One observation cannot identify a reliable preference. Policy weights are local, editable by the device owner and unsuitable for high-stakes grading. The exercise demonstrates near transfer within weighted paths. It does not estimate readiness for the entire GATE exam.
