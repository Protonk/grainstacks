# Three sittings

[See the three oils](../../trio/README.md) · [Open the accounts](../../trio/key.md)

Deno 2.9.10 on Apple silicon made the saved prints. From the root of the `storyboards` branch, try

```sh
deno task trio
deno task trio work/quick proof flat
deno task trio work/move fine broken shift
deno task sheet
deno task follow broken 15755
deno task check-trio
```

The first command paints all three into `work/trio/`. The next two print selections. Use a fresh
folder below `work/` to keep a trial. The three [print sizes](#print-sizes) change how many tufts
meet the cloth. The last command runs the tests and replays the four fine sittings, both guides in
both positions and one pass. It compares every saved byte using `diff` and `cmp`. For a quick test
use `deno task check-boards`.

To work offline, take just this directory. From inside it run

```sh
deno test --no-config --cached-only
deno run --no-config --cached-only -W=work trio.js work/oils fine veil broken flat shift
deno run --no-config --cached-only -W=work sheet.js
deno run --no-config --cached-only follow.js broken 15755
```

## Where to put the brush

1. In [orders.js](orders.js) choose the tools. The [meadow](meadow.js) and [bales](bales.js) make
   the drawing decisions for each sitting. Try giving `flat` a lighter `turn`. Keep its dips and
   relief fixed.
2. The [sheet](current.js) has 34 centres. Partial circles share the [same three taps](#three-taps).
   We taper the openings, give the distant crests more weight and compress the sum where several
   meet. The relief is sampled a drawing unit apart, interpolated and added to the weave. Four local
   slopes give a direction along the rings. Crossings and level places give a weaker turn. Long
   lines yield less. The field knows the size of the drawing and where we hung it.
3. The [travelling strokes](runs.js) follow arcs about those centres. Positive numbers in a row give
   lengths, negative numbers leave rests. Try moving one rest. At each new stroke the
   [hand](painting.js) looks at exposed colour under the middle and both tips. A jump above 23
   levels in any channel can shorten and narrow the path. It mixes a new dip with the colour it saw.
   A rise in drag during the stroke can still lift the brush.
   [Follow one](../../trio/pass-15755.json).
4. For another subject, pass `paint` a study and a function that calls
   `put(points, colour, width, options)` for each movement. Name each passage with `options.group`.
   A travelling layer with `before` runs just before the named passage. List them in order. The hand
   returns to the drawing after each. Unscheduled layers go last. `mixDip` can choose a new colour,
   width and load at the dip. `move` translates the rings. `hang` prints a finished sitting.

## The weave

Each [opening](membrane.js) spans 2.5 drawing units. These are chosen settings for a picture. A
short repeat varies the room available from gap to gap. Any tuft touching the opening can take up
some of its damp colour, even in the same pass. Dampness eases drag. Some of the new paint goes
below the surface. An existing ridge narrows access, closing it at height 4.2. Lifting the ridge can
open it again. The mobile fraction decays with a time constant of 280 ticks. Dry paint stays in the
weave. The two colours have separate records.

The cloth holds the surface plus the contents of the openings. The account compares that total to
deposits less pickup and to the load less waste and the last brush. The
[inside print](../../trio/key.md#inside-the-cloth) shows a pixel per opening. Its opacity is one
minus the exponential of negative three times the fraction filled. To replay on sealed cloth with
the very same movements, use `compare: true`. To let the painter choose again on sealed cloth, omit
`linen` from the study and leave `compare` off. These are different tests.

## Earlier work

Print a storyboard from the [drawing](land.js), the [roll](hay.js) and one
[order of work](field.js). With Deno 2.9.10, from the root of the `storyboards` branch, run

```sh
deno task field
deno task sky
deno task crossing
deno task check-boards
```

The pictures and accounts land in `work/field/` and `work/crossing/`. The commands replace files of
the same names. Give a fresh directory under `work/` to keep an experiment. For a separate studio
copy this folder alone and run these commands from inside the copy.

```sh
deno run -W=work field.js
deno run -W=work sky.js
deno run -W=work crossing.js
deno test
```

All four work offline. The new painter has no dependencies on the gallery, the players, a random
sequence or a reference image. The first studio keeps its original instruments.

## Make a change

- In [land.js](land.js), find `boughs`. Change the first 311 to 299 to raise the highest spray in
  the right grove. The first pair gives the root, the next the tip. Run
  `deno task field work/taller`. Compare the sky over the trees and check the three details against
  the earlier prints. The taller spray takes 27 more ticks here.
- In [hay.js](hay.js), follow `shadow`, `side`, `sunlight` and `loose`. In the lettered rows of a
  sheaf a run of one colour gives a longer stroke. A space leaves a gap. To change the last stroke
  alone, edit `wisp` at the end.
- In [field.js](field.js), `before` draws the field and roll, wipes and takes the last dip. `answer`
  copies that wet state for each return. Try resting, completing the wisp or lifting on a rise in
  resistance. All three pay for the same dip and 32 ticks. A return that would overrun its time
  fails. Keep the rise fixed when comparing changes to the drawing.
- In `field.json`, `passages` gives the pass numbers, clock, charge and travel for each group.
  `last` gives the interpolated route, width, colour and load. Under `returns` look for the reading
  at each advance, the balance, the printed files and the hashes of full oil and height.

## Print sizes

```sh
deno task field work/rough coarse
deno task field work/trial proof
deno task field work/full fine raw
```

| Cloth          |     Samples | Samples across one viewing pixel |
| -------------- | ----------: | -------------------------------: |
| coarse         |   720 × 540 |                                1 |
| proof          | 1440 × 1080 |                                2 |
| fine (default) | 2880 × 2160 |                                4 |

Open `01.png`, `02.png` and `03.png` first. All three sizes give 720 × 540 prints. The two finer
ones also give 1440 × 1080 prints. Reduction averages light. The detail always shows one sample per
pixel. `window` gives its left, top, width and height in samples. A new sitting at a coarser scale
can change the decision to lift. The tests keep an example.

The optional `raw` adds all four unreduced views and the thickness files under `raw/`. Otherwise the
extra views are for 02 at viewing size. Each pass here starts with a clean brush. Most of the loaded
paint goes in the rag. To keep the paint across a change of colour, try `carry: true` with the same
brush width. For the costs and limits see below.

## Try a different sky

```sh
deno task sky
deno task sky work/compare fine 04 05 06
deno task sky work/quick proof 05
```

The first command prints the whole study into `work/sky/`. To work with this folder alone, run
`deno run -W=work sky.js` here. The same folder, scale and selection arguments work. Use a fresh
output folder for each trial. The last run replaces `sky.json` there.

- Keep the resting hand from 01. In [air.js](air.js) adjust a lift in `washes` or leave a space
  among the letters in a group. These are the short movements of 04, 05 and 06. The painter still
  makes the long, low passes that carry the light into the hills.
- In [ripple.js](ripple.js) move a centre, change the spread or omit a fan. The measured profile is
  linear between samples. Two copies add their heights to the woven ground before any paint goes
  down. They fade from y = 220 to 296 on the 1200 × 900 drawing. This changes contact, pickup,
  deposit and the slope under the lamp.
- In [sky.js](sky.js) change one gain at a time. Zero gives the plain weave. The light trial uses
  0.005 units of relief per millimetre of water. The accent uses four times that. For the same paths
  over the light relief, leave `steer` off as in `cloth`. For the original sweeps on the stronger
  relief use `sweep`.
- With `steer` on, take the slope across one brush width at the middle knot of each short upper
  stroke. Rotate the whole gesture there towards the nearer direction along the contour. A slope of
  1/1150 in model height per drawing unit gets the whole turn. Smaller slopes get a fraction. Ease
  out between y = 164 and 244. A broad wash always follows the original instruction. The two
  centres, gain and response are choices of the painter. The water measurement supplies the spacing
  and heights of the rings.

Each record gives the sky passages, time, paint account, full oil and thickness hashes. `strips`
covers the top 204 rows of the small print in flat colours. The two controls print this upper part
in oil, unlit colour and white cast. The grey guide shows just the added profile at 14 grey levels
per millimetre, with rest at 128. Compare the `protected` hashes at like scales. One covers the full
width from drawing y = 340 down. The other starts at (780, 300) above the tallest tree. Both are
taken from the full oil after painting. No part of a previous image is pasted into the new field.

## Three taps

The painter keeps [97 readings](taps.json) from the
[Freeboard pool](https://github.com/Protonk/a-pulso/blob/2239b991c8f7af1a910caec4abedae03af1c4b65/site/freeboard/fluid.js#L210-L245).
You only need the other checkout to repeat the measurement. Set `A_PULSO` to its local path at the
revision in [studio/revisions](../revisions). From the Grainstacks root, run

```sh
mkdir -p work
deno run --no-remote -R="$A_PULSO" studio/boards/sample.js "$A_PULSO" > work/taps.json
cmp work/taps.json studio/boards/taps.json
```

[The sampler](sample.js) checks the four local modules before starting the pool at rest. Press and
release at (5, 2.5) metres before steps 0, 18 and 36. After 54 steps at 120 Hz, sample the height
above or below 1.12 m on 64 bearings every 25 mm out to 2.4 m. The readings are closer together than
the grid cells. Freeboard interpolates. Average around each circle and round to the nearest
micrometre. That discards the differences between directions.

The
[generated arithmetic](https://github.com/Protonk/a-pulso/blob/2239b991c8f7af1a910caec4abedae03af1c4b65/examples/EmitWater.lean)
in Freeboard includes the isolated mixing step and work of a push. The rings are a measurement of a
numerical run. Turning this reading into [relief on cloth](ripple.js) is a drawing choice. The pool
stays in its own checkout. Its [MIT notice](../../site/studio/vendor/LICENSE) is also in the first
studio.

## The crossing

Cross a ridge of fresh blue with one dip of yellow. What might make the hand lift? Try the
[two movements](crossing.js). Open the three oils in `work/crossing/` first.

1. Lay the blue. Wipe. Charge a brush with yellow and save the wet cloth and loaded brush together.
   Make the entire crossing in one copy. In the other, lift after the first rise in mean resistance
   of at least 0.055 between two consecutive advances with contact.
2. Move the blue one brush width (44 drawing units) to the right. Make the yellow crossing again
   with the same rule. In this exercise the two lifts come at about 88 and 132 units of travel. Look
   for the first change in resistance and the next missing deposit in `crossing.json`. The first
   advance has no earlier reading to beat.
3. Change the dip in the file. Try less yellow, then a longer pass. Can you tell which change you
   made by looking at the first few millimetres?

## What the brush knows

[The brush](brush.js) takes a colour in six-digit display RGB, full width and charge per unit width
at the dip. Distances on this drawing use half millimetres. Each tuft has an assigned reach,
compliance and share of the charge. A dip adds that charge even on a used brush. A wipe and a dip
each take two ticks. A wipe discards what remains. `stroke` asks for a clean dip unless the maker
sets `carry`. Use `follow` for another pass with the load still in the hairs.

Give a movement as a sequence of points, each with an optional width multiplier. The
[drawing tools](drawing.js) can interpolate those instructions. Changing a knot can redraw the
preceding curve. Keep the interpolated points fixed when testing a shared approach. Each tick
travels up to four units, followed by a one-tick lift at the end of the pass. The instrument clock
gives relative age only. A closed route touches each sample at most once per pass. Pivoting the
brush costs no time. A ridge increases contact and resistance. Wet pigment mixes into the hairs on
pickup. Charge controls release. Resistance can change the next movement. A stop leaves time unused
and paint on the hairs.

Height is in model units. Volume is height times area on the drawing. The account checks charge
against cloth, waste and remainder. The surface lives in Float32. Pickup cannot reveal a buried
colour. The model carries no drying chemistry, frame motion or flow after deposit.

## Four views of each return

The PNGs show colour before shading, oil lit across the relief, a white cast under stronger raking
light and the same passes as opaque strips of the requested colour. Strips record swept samples even
if nearly dry. `z.f32` gives paint thickness above the woven ground in native Float32, rows from the
top left. A thickness file alone cannot restore wet paint. For replay we clone the whole state in
memory or rebuild it from the instructions. The JSON lists dimensions through the drawing and scale,
tick readings, balance and SHA-256 sums of the files and uncompressed RGB. Compare like resolutions.
A change of scale changes the number of tufts and samples in contact.

The studio code here follows the [project terms](../../NOTICE.md).
