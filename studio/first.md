# The first instrument

## A small sitting

Serve the site and open /?touches=first. Leave the monitor silent for the first trial. **Compute**
advances the private clock to the end. **Play** runs it in small batches, **Pause** interrupts and
**Step** works a single tick. Plaster can be taken at any tick. **Compare** makes two independent
copies and reports the first differing height and a final sum. Expand the difference plate for small
changes. A drag replaces future strokes with a red crossing. Keep a fork before trying one. Repeat
rewinds the current path, Load score restores the text. Escape returns to the undisturbed page.

The three conditions are brush alone (no plucks or frame drive), excited with monitors silent, and
excited with a Web Audio monitor. Changing the condition reloads the text. Only Play in the third
condition opens an AudioContext. The monitor consumes copies of samples and has no route back to the
support. It interpolates to 16 kHz in short blocks. The material integrates exactly 40 samples per
tick, even if a busy browser stutters.

```text
room tuning 116 gain 1 yield 0.28 skin 38 set 100
players pace 16 ring 1 voices 2 arrive 0
hear brush
brush 89 blue 0.8 1
draw 26 104 374 126 42
wait 13
brush 48 butter 0.12 1
draw 348 104 28 162 42 skip
wipe
wait 17
brush 22 chalk 0.48 0.94
draw 70 168 319 65 51
stop 145
```

One instruction per line. A hash begins a comment. The clock runs at **50 ticks per second**.

- Room and player clauses are whole-sitting settings, in any order. Tuning in Hz gives the bare
  fundamental. Gain drives the frame. Yield sets the fresh flow threshold. Skin limits the ticks of
  wave-driven transport. Set gives the e-folding time of removable paint. Feed changes the release
  rate.
- Pace is the first player's period in ticks. Ring scales decay times, voices selects zero to two
  listeners, arrive delays them until an absolute tick. Try `arrive 180` with `set 20` and insert
  `wait 170` after laying the blue. `hear nobody` closes just the brush channel. The players can
  still hear each other. `pluck 24 114` promises an independent wire at tick 24 tuned to 114 Hz. Use
  arrival zero for wires.
- Brush takes width in cloth samples, colour (blue, butter, chalk or lake), load per unit travel and
  pressure. Each draw takes x, y, destination x and y, then duration. The cloth is 400 by 240,
  origin at upper left. The optional skip lifts early when nearly half the tufts have less than 0.05
  load per unit left. The remaining time becomes a rest. Wipe discards carry at the next loading.
- Wait advances the hand’s schedule. Stop is an absolute external tick. Only decisions strictly
  before it can start new work. The player honours promises and the hand finishes the stroke already
  down. A later manual drag is a new intervention. A touch allows 110 tail ticks after the last
  obligation in the schedule. The gallery grants 250 after the last lift and its one-tick rest. The
  plate freezes there, however small the remaining vibration. No future cut enters a clock update.

From the console, after entering by invitation, try the following.

```js
const t = grainstacks.touches
const a = t.current
a.step(36)
const wet = a.fork()
const b = t.open(wet)
b.step(18)
const relief = b.cast() // shaded RGB
const oil = b.fork().a.z // thickness
b.close()
t.open(wet) // still at 36
```

The two-wire and after-silence scores are beside the parser in [score.js](../site/studio/score.js).
The [test suite](../tests/studio.js) also changes the setting history on a fork with identical
elevation, then returns with an identical tool.

## A large sitting

The [fixtures](first-fixtures.js) are a second, embedded vocabulary for a landscape. Each names the
sky, field and hay hands, the players and a cut. To borrow the first sky for II, change just its sky
to `'veil'`. The chair, horizon, crown skeletons, cylinder and incident light stay with
[the drawing](field.js). Seeds restart at passages. Hand changes redistribute marks, optical
mixtures, working time, material and therefore the later tuning. Opportunities are shared, amounts
spent are unequal. There is no finite paint budget or spectral model.

For a plaster impression during II at tick 50000 with an early cut at 51000 run

```sh
deno run -W=work studio/first.js 3 2 work 51000 50000
python3 studio/press.py 3 2 work
```

The fifth argument asks for the state after that many ticks, before another step. The extra cast is
RGB8 and gets a JPEG too. The support datum and paint thickness are row-major native Float32 arrays
at full dimensions. At a point with thickness h and support b, a rod first meets b + h and fills [b,
b + h]. This is the exact pseudocast of these graph surfaces. The [volume coupon](rods.js) admits
more than one interval and shows what the fill invents.

## What moves

[Oil](../site/studio/oil.js) lays a plain weave under a warm ground. Each tuft has a length,
compliance, charge and pigment mixture. The stroke sweeps once in the dominant coordinate with a
transverse quadratic bend. Pressure rises and releases. A protruding thread or old ridge increases
contact. Wet pigment leaves with the tuft and dilutes its load. Fresh paint partly hides the optical
surface beneath it. The bookkeeping conserves transferred height up to floating point error. Colour
is an opacity-weighted surface estimate in display RGB. Pickup cannot expose a buried colour layer.
The medium is represented by release, coverage, mobility and setting. Some square edges betray the
projected ferrule.

[The ensemble](../site/studio/band.js) accumulates unpitched catches and other players’ attacks in
separate delayed queues. Each listener assigns the nearest beat on its own clock, corrects a
fraction of phase and period, then eases back toward its own tempo. A commitment is immutable. A
rest consumes a beat. A course rings exponentially until a new attack arrests it. Our local meant
field records a decay timescale. Mode Collapse’s event field instead preserves intended duration
across later revisions. Its composition and performance interfaces can prepare and vary a plan, its
snapshots branch the player, and its offline and Web Audio renderers can sound events. We use our
own sample integrator so the identical force reaches the support offline and in a touch.

The guest study uses the actual Python composer preset, a new sixteen-beat tune, performance and
musician. The host sends a pitchless observation only after the contact tick, then advances the
guest to the next boundary. Commitments are rounded to the nearest tick for our one-course
instrument. The initial pickup is arranged before tick zero. The guest study measures timing only
and makes no attempt at a dobro recording.

A low-pass room feeds a transducer. Three standing support modes lose energy at the brush and gain
effective mass from the net load weighted by squared mode shape at contact. This is lumped
quadrature. Lateral redistribution does not reweigh the modes. Pressure also excites the frame.
Below threshold the support oscillates elastically. Above it a local envelope of modal speeds lets
fresh paint move down an existing slope. A smaller initial shear comes from the stroke itself. The
cellular transfer can move pigment and alter resistance on the next pass. The hand follows its
itinerary, with an optional load-sensitive lift. It does not listen to pitches.

For that transfer, A pulso’s Water library goes from a fitted two-mode column through
examples/EmitWater.lean to [motion.js](../site/studio/vendor/motion.js). Freeboard uses its coast
between kicks. Here the saved mean and half-difference are mobility readings along the current
downhill direction. Each step adds yield impulse, evaluates the local clock with thickness,
integrates surface velocity with slowMean, fastMean and surfaceMean, and advances both readings with
meanStep and shearStep. The volume moved is capped at 32% of the local height difference. This
closure chooses a new direction at each step and keeps scalar readings for recent deposits. A flat
cell waits. The library’s real-arithmetic results for its isolated column confer no proof about the
surrounding paint, floating point solver or vibrating sheet.

See [the sittings](../site/studio/first.html) for the observations,
[the receipt](../site/studio/return.json) for individual commitments and
[the looking books](../site/studio/sources.html) for transfer limits. The parameter values are
exploratory. No acoustic pressure, pigment sorting, drying chemistry or human perceptual threshold
has been measured.
