# A brush on its own

Cross a ridge of fresh blue with one dip of yellow. What might make the hand lift? Try the
[two movements](crossing.js) with Deno 2.9.10 from the root of this first-edition branch.

```sh
deno task crossing
deno task check-boards
```

Look in `work/crossing/`. The command replaces files of the same names. Pass another folder under
`work/` to keep a trial. In isolation, copy just this directory, change into it and use
`deno run -W=work crossing.js` and `deno test`. No downloads or music. All example prints use a
fixed cloth. The gallery and the first studio keep their old instruments.

## Two movements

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
