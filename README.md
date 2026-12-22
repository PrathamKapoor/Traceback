# Traceback

**Two students answer 9. Which lesson would help each one?**

Pratham Kapoor · LearningPanda National AI Agents Hackathon 2026

Traceback is an offline tutor for weighted shortest paths and link-state routing. It changes a single edge to distinguish two ways of getting the same wrong answer. Students can inspect the evidence, challenge the interpretation and teach a simulated pupil by constructing a counterexample. A fresh problem and a next-day check measure what they can do unaided.

[Open Traceback](https://traceback-eight-nu.vercel.app) · [Watch or download the original 2 min 45 s demo](docs/Traceback-Demo.mp4) · [Transcript](docs/DEMO.md) · [Captions](docs/Traceback-Demo.srt) · [Feature deck](docs/Traceback-Feature-Deck.pdf) · [Research review](docs/Traceback-Literature-Review.pdf)

[Design and motion notes](docs/DESIGN.md) · [Compare six treatments](docs/hero-studies.png) · [Watch the original motion studies](docs/hero-motion.mp4)

![Traceback opens on two selectable routes through an orange wireframe mountain](docs/terrain.jpg)

**Jet black** and **Terrain** are the defaults. The hills move continuously, with a play or pause control at the lower right. Browsers with reduced motion enabled start paused. The original walkthrough uses Vermilion and the route tracer. You can choose either illustration in the split-circle menu.

![Practice screen with an interactive weighted graph](docs/practice.jpg)

![The adaptive follow-up changes one edge while keeping the same cheapest route.](docs/probe.png)

## Run it

With Python 3, open a terminal in this folder and start a local server.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [localhost on port 8080](http://127.0.0.1:8080). On Windows, use `py -m http.server 8080 --bind 127.0.0.1`. No account, API key, database or package installation is required to run the app.

For one portable HTML file, run `node scripts/pack.mjs` with Node 22 or newer and open `dist/Traceback.html` in a modern browser. A stable local web address is recommended for the next-day check because browsers handle file storage differently. The build embeds the styles, scripts, fonts and font licences.

## What to try

On **Overview**, increase the middle cost on A from 3 to 4. Both routes now cost 8. Increase it again and follow Route B to see the cheaper alternative. The illustration is unscored. The split circle in the header lets you switch between the terrain and route tracer in six palettes.

Use **Start practice** to open the first graph. Visiting the skill map or evidence keeps an unfinished route in memory until you submit it, reset the session or reload the page.

The examples below reveal answers. Start with the app if you want to solve it yourself.

1. Select S → A → T and enter 9. The agent checks 77 possible edits and reduces B → C from 7 to 3.
2. For the fewest-edges case, choose S → A → T again, enter 9 and report counting edges. For the first-discovery case, choose S → B → C → T, enter 10 and report stopping at the first offer. Use separate profiles to compare cases without losing an attempt.
3. Try a declared guess or a conflicting explanation. Traceback leaves the interpretation open. The student can also withdraw a proposed interpretation.
4. Compare the replay with the explanation prompt. In the teaching lab, set the direct cost to 5. Predict 5 for the pupil and 4 for the minimum. A direct cost of 3 is an example where both rules agree.
5. Solve the network task. Keep the same browser and address for the review 24 hours later. There is no production time-skip control. After the review, a new round changes the practice network weights.
6. Use **Skill map** to inspect an attempt. Open **Evidence → Test the agent** after the reasoning check and set B → C to 2. This starting graph leads the agent to edit another edge. Sandbox actions are unscored.

## What the agent learns

A Bayesian model maintains competing explanations for an observed route. A solver searches for a question that separates them. A student-confirmed procedure determines the lesson content. A two-arm Thompson sampler selects a worked example or a self-explanation prompt, with delayed feedback credited to the delivered format. Under **On this device**, a separate randomised pilot option assigns formats by coin flip.

The agent uses explicit probabilistic inference and graph search. It runs entirely on the device without a hosted language model. Its assumed response likelihoods have not been calibrated on students. The demonstration uses scripted responses, fixed lesson draws and a simulated day. No improvement in student outcomes has been established.

- [Review and research gaps](docs/RESEARCH-GAPS.md)
- [Feature deck with source notes](docs/FEATURES.md)
- [Model, constraints and update rules](docs/AGENT.md)
- [Feasibility pilot and reporting protocol](docs/PILOT.md)

## Check the implementation

Run the JavaScript suite from this directory. No npm install is needed.

```sh
node --test test/*.test.mjs
node scripts/pack.mjs
```

The optional browser suite requires Python, Playwright and a Chromium installation. Use a disposable environment. Set the CHROMIUM environment variable to an existing executable if preferred.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 test/browser.py
python3 test/appearance.py
python3 test/motion.py
```

The 23 automated JavaScript tests include 500 seeded solver comparisons, all 84 settings in the graph editor, uncertainty, delayed credit and synthetic pilot data. The five browser journeys exercise widths from 320 to 1440 pixels, both source and portable builds, local reloads, correction, exported records and a controlled test clock. The appearance suite checks both illustrations, all six palettes, replay, keyboard navigation and reduced motion at seven widths. The motion suite checks changing pixels above the route after more than five seconds, pause and resume, both cost limits and preservation of unfinished answers. These checks cover software behaviour. Learning outcomes still require a student study.

## Privacy and scope

Records live in browser storage. The app sends no analytics and makes no external requests. A JSON export contains answer choices, procedure evidence, timestamps and policy information. Keep it private. **On this device → Reset progress** clears all rounds on that browser origin after confirmation. Clearing local storage or changing browsers can lose a review. A local device owner can alter their clock or records. This is a practice tool for one concept family.

## AI assistance and credits

OpenAI ChatGPT and Codex assisted with literature synthesis, product design, implementation, testing, documentation and demo assembly. OpenAI image generation assisted with the presentation artwork. Demo narration uses Piper with the [LJ Speech medium voice](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/medium). Captions are provided. The interface uses [Inter](assets/inter-OFL.txt) and [DM Mono](assets/dm-mono-OFL.txt). The original [DM Sans](assets/dm-sans-OFL.txt) files are also in the source tree. All three include their SIL Open Font Licences.

MindMesh informed the idea of linking concepts to evidence. The earlier GATE study desk informed the compact study workflow. The application and its question graphs were written for this build. No code or question bank was copied from either project.
