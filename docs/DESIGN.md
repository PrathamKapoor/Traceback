# Traceback design study

**How did you get there?** The question asks for a path through a graph and a reason for choosing it. The current landing page traces two routes across the same wireframe hill. Switch between Route A and Route B to see the difference. The black surface (#000000) keeps the orange route (#FF5200) and the dotted white alternative visible. The tallest peaks rise and fall as the camera turns. The selected route and tracer follow that same changing surface.

![The moving jet-black terrain](terrain.jpg)

In the alternate illustration, the route lifts off a small instrument. Underneath it are the edge that can change, the solver that checks the answer and the board that retains the learner’s evidence.

![The route tracer, opened to show the edge, solver and record of the attempt](overview.png)

## Try the alternatives

Open **Overview → Appearance** using the split circle in the header. Pick any illustration and colour combination. The browser remembers both choices when local storage is available. The study screens use the same colours. Illustration controls are available on Overview.

[Watch the early motion study](hero-motion.mp4)

![Six hero studies labelled A to F](hero-studies.png)

| Study | Illustration and palette | What to look for |
| --- | --- | --- |
| A | Route tracer · Vermilion | Fine brick-red lines separate cleanly on warm paper. The dark path stands out. |
| B | Terrain · After hours | The original amber study led to the current jet-black and orange default. |
| C | Route tracer · Carbon | Citron marks the dial and primary action. Fine details stay black. |
| D | Terrain · Evergreen | Dark pine for the relief and a distinct orange signal for the route. |
| E | Route tracer · Iris | Pale lines and a peach signal separate the circuit from the dark board. |
| F | Terrain · Blueprint | Blue hatching and a contrasting route give the two paths the feel of a diagram in a textbook. |

The two models are drawn at runtime. The [terrain renderer](../src/terrain.mjs) projects a 54 × 54 grid of cells onto a canvas. Grid points and both routes share the same six peaks, time and camera. A pointer adjusts the view. Touch scrolling works without dragging the model.

**Route A** starts at 2 + 3 + 2. **Route B** stays at 3 + 2 + 3. The middle edge of A can vary from 1 to 9. At 4 the routes tie. At 5 the shorter route is B. Switching paths only moves the tracer. These edits stay out of the evidence record.

## Motion

Pause or resume using the control beside the terrain. A reduced-motion preference starts the model paused. The page suspends drawing while hidden or outside the viewport and releases the frame callback and observers on navigation. The [motion regression](../test/motion.py) compares pixels above both routes after several seconds so a moving dot alone cannot pass.

[The route tracer](../src/instrument.mjs) projects local component coordinates onto stacked SVG planes. Each part has its own drawing and transform origin. CSS moves the planes, rotates the indicator and fades in annotations. Vector geometry keeps the annotations selectable in code, makes colour changes immediate and keeps the standalone app independent of a GPU or remote asset host.

| Time from launch | Movement |
| --- | --- |
| 0.20–1.20 s | The student’s route draws across the closed plate. |
| 1.50–3.00 s | The face lifts in two stages. The intermediate position is at 33% of the lift. |
| 2.00–3.00 s | The lower board and spacer separate. The registration lines appear. |
| 2.00–3.80 s | The weighted edge slides out and settles. The solver dial and pointer move into place. |
| 3.00–4.00 s | Five labels fade in. The diagram stays open for inspection. |

The lift uses the CSS ease curve (0.25, 0.1, 0.25, 1). The dial uses ease-in-out (0.42, 0, 0.58, 1). **Replay** resets the entire sequence. A reduced-motion preference shows the finished diagram immediately.

## Reference notes

- [Making Software](https://www.makingsoftware.com/) by Dan Hollick, found through [Minimal Gallery](https://minimal.gallery/making-software/), inspired the exploded illustration, staggered motion and annotations. We studied the reveal timings and easing. Traceback has its own geometry, travel distances, labels, secondary motion and interactions. No artwork or executable code from the reference ships with the tutor.
- [AI Website Cloner Template](https://github.com/JCodesMore/ai-website-cloner-template) informed the inspection process. We mapped the page, checked movement and compared the rendered result at multiple widths.
- [Missing API](https://github.com/PrathamKapoor/Missing-API) informed the question-led heading and line illustrations. [SAT-SA with PQC](https://github.com/PrathamKapoor/SAT-SA-with-PQC) informed the compact study layout and separation of primary actions from inspection controls.

## Practice controls

Choose a route by tapping nodes, selecting a row or pressing the corresponding number key outside a form field. Hover or focus a route to preview it. **Undo** removes one hop. **Expand graph** gives the network more space and **Escape** restores the normal layout. The six stages go from a first route through a follow-up, lesson, teaching exercise, independent transfer and delayed review.

The [appearance checks](../test/appearance.py) cover both models, six palettes, reloads, guide and keyboard controls, animation timing, replay, reduced motion and horizontal fit at 320, 390, 768, 850, 851, 1024 and 1440 CSS pixels in Chromium. See the [project instructions](../README.md) for the five full tutor journeys.
