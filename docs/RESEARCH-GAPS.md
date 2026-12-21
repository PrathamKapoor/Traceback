# From published evidence to testable design choices

Pratham Kapoor · 21 December 2026

This targeted review extends the [research brief](Traceback-Literature-Review.pdf). It samples official product descriptions, primary papers, meta-analyses and preprints. It cannot establish that a feature has never been built. The questions below apply to a short GATE CS study session.

## 1. Which second question is worth asking?

[LearningPanda](https://www.learningpanda.ai/features) adapts quiz difficulty and [GateAI](https://www.trygateai.com/) offers mistake review. [Prasad et al.](https://cs.brown.edu/people/sk/Publications/Papers/Published/pgnk-ltl-tutor/) already tailor practice to misconceptions. [Tilanterä et al.](https://doi.org/10.1145/3724363.3729081) modelled Dijkstra mistakes, yet their rules explained only 16% of 451 incorrect traces from non-CS majors. The open question is whether a small change can separate two plausible procedures that predict the very same response.

**Build** a solver and two explicit shortcut models. Enumerate positive single-edge edits and prefer ones with different predictions and the same correct cost. Require the learner's own account of the decisive step. Permit uncertainty, correction and withdrawal.

**Measure** identical predictions before and after a probe. Have a reviewer independently label student explanations before revealing the prediction. Publish the fraction of attempts labelled alongside agreement among labelled attempts. Synthetic cases only test internal logic.

## 2. Can the learner break their own shortcut?

[Teachable-agent research](https://aaalab.stanford.edu/assets/papers/2009/Protege_Effect_Teachable_Agents.pdf) explored what changes when students teach a virtual pupil. Here the pupil follows a precisely defined graph rule. Whether creating a counterexample improves GATE performance remains untested.

**Build** a sandbox where the student changes a cost, predicts the pupil's answer and the optimum, and checks both with a solver. If the answers agree, explain why the edit failed to distinguish them.

**Measure** valid counterexamples, predictions and number of edits. Later compare to watching a matched worked example for the same duration.

## 3. What survives without help?

[Pan and Rickard](https://doi.org/10.1037/bul0000151) report variable transfer benefits from testing. [Bastani et al.](https://doi.org/10.1073/pnas.2422633122) separate supported practice from independent performance. [Schmucker et al.](https://arxiv.org/abs/2508.00270) report immediate feedback-policy gains, with limited incremental value for personalisation in some settings.

**Build** a new network routing task without hints, a delayed check and a two-arm Thompson sampler. Use the first eligible delayed response for credit. Store skips separately. The learner can inspect the evidence behind each suggestion.

**Measure** correct first attempts, eligible returns, missing outcomes and time elapsed. Randomise actual lesson assignment in a pilot while logging policy suggestions separately. A local demonstration cannot establish an effect across students. Never pool local records without informed consent.

## Delivery constraints

The [organiser](https://learningpanda.ai/hackathon) now specifies 21–25 December 2026 IST. The earlier research plan used the previous dates. All implementation here begins during the revised window. Prior personal projects inspired the interaction design. No source code or question banks were imported from them.
