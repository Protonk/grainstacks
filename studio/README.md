# The Other Side

_Second instrument · 30 December 2026_

[Play The join](https://protonk.github.io/grainstacks/?touches) ·
[The paintings](https://protonk.github.io/grainstacks/paintings/) · [Plan](../PLAN.md) ·
[First instrument](first.md)

## The join

The two colours meet at a ridge. Disturb it, keep a difference between its banks and leave enough in
hand for a return. Each musician has a short part and a limited supply of work. Try to deliver the
part on the painted side of the wall. You can lose the game quite profitably for your partner.

**Compute**, then **Compare** with fixed attacks. Try the plaster, then open the difference plate.
**Repeat**, **Play**, **Pause** with the hand down, **Keep a fork**, and advance by single steps.
Return to the fork to spend the same work another way. Changing parts or loading a score starts a
fresh sitting.

- As **Painter**, drag a stroke before starting or during play. It will begin at the next available
  lift. Choose the next colour and width. A manual gesture asks the hand to persist as far as work
  allows.
- As **Strings**, the two buttons offer the next pitch on each course. Try the first at tick 0, the
  second at 3. Press a button to commit now. You can also play early, miss, or spend the available
  effort on fewer entries. Try for 100% on each reading.
- **Both** accepts gestures and plucks together. Repeat includes your decisions. Loading the score
  clears them. **Observer** lets both parties choose.
- The default monitor is silent. Switch to listening and press Play for the ears in stereo.
  Switching between those two monitors pauses the clock and preserves the sitting. Brush alone
  starts again with no players or contact drive. Compute never opens audio. Escape closes the
  monitor and the private world.

A tick is 20 ms. The score under the controls is editable. This example keeps the original ground
and spends a little more of the rag.

```text
hand work 0.12 charge 19 tolerance 46
wall tuning 116 yield 0.016 capacity 0.09
strings pace 15 effort 3.6 ring 1
draw 6 231 64 146 160 39 butter
draw 36 177 157 258 92 31 blue
draw 67 172 158 241 62 23 chalk
stop 80
```

Settings apply to the whole sitting. Charge is fresh film volume per unit width, tolerance is a
colour distance before wiping, tuning is the bare fundamental in Hz and capacity belongs to each
store. Pace is the first clock's period in ticks. Ring multiplies the strength sought at each ear. A
draw names an earliest tick, two points on the 400 × 240 support, width and one of butter, blue,
chalk or lake. A line may end early, extend or go unpainted. Lines starting with # are comments.

For a computational sitting open the invited page and use the console.

```js
const studio = grainstacks.touches
const hand = studio.open()
hand.step(11)
const here = hand.fork()
const plaster = hand.cast()
const test = studio.compare(here, { listen: false })
studio.open(here).play()
```

The fork includes paint, acoustic delays, ears, promises and both inventories. The API compares from
that instant. The Compare button repeats the whole sitting including user inputs. A shorter cut is
measured from the same origin. Both clocks run to the later release for the comparison.

## What the ear can change

Run `deno task bench` to repeat [these measurements](../site/studio/bench.json). The test of a bare
membrane puts 0.48 work into one string. Counting from zero, motion begins at sample 6 and the ears
first receive sound at 13 and 16. Moving the ears changes this to 17 and 13. Disconnecting the wall
produces exact silence across it. The test with a stationary brush consumes no new drive. Splitting
the 40 samples into 1, 3, 17 and 19 leaves the ear histories identical.

For a more difficult test, keep a second copy of the prepared ground under a stationary restraint.
Play the same first two attacks into it. Lend the first musician its last 80 ms of samples at just
two instants, ticks 11 and 15. Restore the actual listening history after each decision. The
painter, stores and room receive nothing from the second bench.

| Event                             | Tick | Ordinary | Borrowed ear |
| --------------------------------- | ---: | -------: | -----------: |
| 110 Hz reading through sample 439 |   11 | 0.008142 |     0.006759 |
| Work promised for 147 Hz          |   15 | 0.234189 |     0.327657 |
| Work sounded                      |   20 | 0.234189 |     0.327657 |
| First different pressure          |   38 | 0.915229 |     0.918474 |
| Cost to the hand that tick        |   38 | 0.001285 |     0.001236 |

Here the second hand presses a little harder and pays a little less. Both lift at the same time.
Removing all adjustments instead changes the fourth lift by one tick. The
[old clocks](../site/studio/band.js) are guests in a separate test. Ten privileged catch reports
produce twenty arrivals and change several commitments, leaving all six lift times unchanged.

The join measures 100 rows. A row counts as still apart if the centre red channel lies within ten
levels of either bank, sampled 12 units away. Separation is the mean absolute difference between the
banks. Ridge measures departure from their average height. The return tests for 0.025 work, 171
paint and 32.49 medium, a reference allowance for a small chalk touch. These are coarse tests. A
streak of red can fool the first one.

Each course owes one point per non-rest. Six ticks after an attack the listener projects the last
160 samples on the requested pitch. Credit falls linearly from one at the target to zero at silence
or twice the target. In manual play the appointed readings stay on the original part, regardless of
what was played. In automatic play a delay of up to two ticks moves the reading with the attack. A
missed entry earns nothing. Only completed readings count at the cut. The listener cannot separate
its own contribution from a colleague's. In this sitting adaptation actually hurts the score.
Changing seats helps.

## What moves and who pays

[The wall](../site/studio/wall.js) runs at 2 kHz. The strings meet at a signed junction. The
difference port absorbs, the sum travels through a reflected delay and a flight to three standing
modes. The far room takes work from the painted face at two positions. Each path has a reflection
and a flight. There is no wire from a hand event to a player. The browser upsamples copies to 16
kHz. A late browser may stutter.

[The duet](../site/studio/duet.js) reviews evidence through the last completed sample. Each player
knows a private clock, its own commitments and one ear. It can change effort or yield a little time
when the pitch is already strong. Commitment reserves work five or eight ticks ahead. Refretting
damps the old vibration. A correction can cost a later entry. The receipt counts changed commitments
relative to the nominal attack of 0.48 at the usual lead. The comparison with a fresh fixed
performance is a separate experiment.

Normalised squared amplitudes are units of work. Each sample rotates the oscillator coordinates.
Couplings are passive rotations or dissipative projections. The moving brush sends a signed change
of drag through a contact whose impedance depends on resistance and location. Holding still
restrains motion. The moving port is prepaid from the stroke, with unused work lost to friction. The
account is

```text
initial energy + plucks + external hand work
  = stored energy + energy out at the ears + heat + residual
```

Stored energy includes delay lines, strings, membrane and the four stores. The usual initial energy
is zero. The full-store trial counts its preload. A collector at a quadrant centre retains up to 80%
of its extraction. It loads less as it fills, leaks about a thousandth per tick and releases at most
0.012 per advance. The field permits moving work to a poorer patch at 20% loss. A unit withdrawn
buys a unit of motion. Capture and help are internal transfers. Open removes the mechanical load.
Dump keeps the load and wastes withdrawals. Under identical fixed gestures with ample work, dumping
costs the hand 0.104673 more and leaves the same relief.

[The oil](../site/studio/wet.js) lives on a [primed weave](../site/studio/support.js). The pigment
stock is pooled across hues. Medium is charged separately on mixing. A clean rag absorbs a finite
volume. Leftover and recovered colour returns to a mixed pool at lift. The price of a dip includes
travel, mixing and an optional wipe. The amount drawn depends on tool, stock and carry. A nominal
reach is proposed in advance. The painter buys each advance separately and can hold for one tick,
persist, extend once, skip or lift. Colour uses optical RGB mixing. It cannot reconstruct a buried
layer after pickup.

Deposit, pickup and flow change a 12 × 9 grid of loads. Their projections change modal inertia,
stiffness and loss. Signed modal velocities interfere before local RMS reduction. A disturbance can
ring without passing yield. A new dab starts a column with a little mean motion and shear. The first
sweep uses 20 ms. Four more use 80 ms each, accumulating the intervening stress. Higher age raises
yield. Freshness for pickup decays on a separate clock, 2.2 seconds in the field.

[A pulso's generated coast](../site/studio/vendor/motion.js) integrates each column with normalised
thickness, rate 0.68 and seconds. We supply excess force, choose the steepest descent to a cardinal
neighbour, integrate surface velocity and move at most 32% of the height difference. The outside
edge cannot flow out. The one-mode control projects the shear onto the slow mode. We retain scalar
memory and reselect direction at each sweep.

The work account covers the acoustic and hand ports. It does not model heat chemistry or a potential
energy of each ridge. The film uses a mobility rule driven by the measured motion. Mass changes
frequencies in normal coordinates without a separate retuning cost. No pressure in pascals or
efficiency of a real generator is implied. A large cast and its vertical sounding rods agree by
construction. See the [separate volume experiment](first.md) and
[section](../site/studio/first.html).

## Back to the field

The [survey](survey.js) provides incident colour and a tangent in a shared picture plane. Straw
length varies with depth. The landscape is invented and the observer is fixed.
[The hand](painter.js) inspects five samples and the actual cloth at a succession of tool widths.
Its search still follows rows. Direction and much of the colour organisation come from the survey.
Work, drag, paint on the tool, local colour and assistance determine which proposals survive and how
far they travel. [The three declarations](fixtures.js) use a 600 × 450 mm cloth with coordinates in
half millimetres.

```sh
deno run -W=work studio/paint.js 3 123 work
python3 studio/press.py 3 123 work
```

After scale, selection and directory the optional arguments are cut, sample tick (or `cut`),
control, hand and ensemble number. A dash skips a cut, sample or hand. To give the first hand to the
second ensemble and keep a cast at the earlier signal, try

```sh
deno run -W=work studio/paint.js 0.6 2 work/trade 175990 cut ordinary veil 2
python3 studio/press.py 0.6 2 work/trade
```

At the signal no new commitment, extension, dip or hold is admitted. A stroke finishes its booked
path at nominal pressure as resources allow. Committed notes sound. The join allows 175 more ticks,
the field 200, including free decay. The receipts separate the cut from hanging. A requested sample
writes a white impression and native Float32 arrays of tooth and thickness before that tick. A ray
meets their sum. The support alone is the lower datum.

The ordinary run also writes opaque strips along the executed paths. They use the proposed colour
and full projected width, ignoring tufts, transport, relief and mixing. The path already contains
decisions made while painting. This asks how much the gestures carry. It cannot isolate sound. For
that, repeat the sitting.

```sh
for mode in ordinary deaf alone rest dry slow dump open; do
  deno run -W=work studio/paint.js 0.6 2 work/comparison/$mode - - "$mode"
done
python3 studio/compare.py work/comparison
```

[The measurements](../site/studio/controls.json) use 720 × 540 sittings. Mean absolute differences
are in eight-bit channel levels before JPEG compression, after box reduction at 1, 4 and 16. Each
trial starts with the same opportunity and cut. A different choice can change all subsequent
applications.

| Control                   |    Oil | Oil at 1/16 | Plaster | Starts |
| ------------------------- | -----: | ----------: | ------: | -----: |
| Ordinary                  |      0 |           0 |       0 | 39,068 |
| Fixed attacks             |  6.385 |       1.446 |  22.044 | 39,170 |
| No players                | 11.790 |       2.777 |  37.252 | 26,909 |
| No players or brush drive | 11.790 |       2.777 |  37.252 | 26,908 |
| No flow                   | 12.241 |       2.782 |  42.999 | 37,855 |
| Slow mode                 |  6.045 |       1.267 |  20.617 | 39,033 |
| Dump                      | 10.414 |       2.580 |  30.522 | 26,190 |
| Open                      | 10.459 |       2.596 |  30.610 | 26,110 |
| Strips                    | 11.268 |       2.694 |       — | 39,068 |

Two uncomfortable findings. The hand alone hardly excites this instrument. And much of the turning
bale survives opaque strips. The stores can buy thousands of visits without ever buying the
composition. Follow the [sitting notes](../site/studio/index.html) and
[first proofs](../site/studio/other/) for what changed at the easel.
