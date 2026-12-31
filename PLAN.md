# The Other Side

_A plan for the second instrument in Grainstacks_

**30 December 2026.** The flat instrument is now in use. [The instrument book](studio/README.md)
records the first game, controls and open questions. [The new sittings](site/studio/index.html)
replace the first edition. The amphitheatre remains a proposal. The account below describes the
starting point.

Can a musician, trying to deliver a phrase through a painting, change the painter’s mind about where
to lift the brush? Can the painter, trying to turn the rim of a bale, give the musician enough
breath to finish the phrase?

Start with transmission through a flat painting. Later, listen to reflections from an enlarged cast
bent into an amphitheatre. Both instruments should help us find out what we have built.

## Permission to spoil the picture

The first three paintings and their studio can always be visited at
[0cf3691](https://github.com/Protonk/grainstacks/tree/0cf3691). Keep them as witnesses. **The
working painter is free to lose everything we like about them.** Make the new instrument the
ordinary means of making the next paintings, even through a long stretch of bad ones.

A checksum can tell us whether we delivered the print we meant to hang. It has no authority over a
new sitting. Keep the checks on the published files separate from tests of the working studio.
Retire an old recipe when it gets in the way. Keep a dated proof of the loss and say what we think
was doing the work. Resist adding marks, noise, colour exceptions or a finishing pass to put the
resemblance back. A worse picture can be a successful experiment.

Leave the present exhibition up during the work. Hanging a new edition is a separate editorial
decision. The visitor always gets finished, silent stills. Sound and running clocks belong in the
studio by invitation.

## What we are replacing

A repeat of _The turn_ at full size reproduced both raw plates byte for byte. Drawing its 60,331
instructions as opaque strips still gave us the turning hay and the eddies in the sky. Removing both
players changed the oil by a mean absolute 0.34 levels per eight-bit channel. Removing the drive
from both players and brush changed it by 5.75. These comparisons need repeating as the instrument
changes. They measure image differences, not artistic merit.

- [The drawing](studio/field.js) supplies the painter with positions, colours, directions and
  lengths. [The sitting](studio/first.js) carries them out. All 60,331 strokes in II start wiped. At
  loading, the charge already knows the length of the journey.
- [The hand](site/studio/oil.js) tells the players about a rise in drag. In II, 29,962 of 36,505
  reports came on the first tick of a stroke, when previous drag defaults to zero. The accounts call
  receiving a report an answer.
- [The frame](site/studio/band.js) gets an impulse at the start of every 20 ms block under contact.
  We gave the brush a 50 Hz source. The players get their reports even if the sound could never
  reach them.
- [The gallery settings](studio/first-fixtures.js) allow a deposit four ticks of flow. The fastest
  fresh musical response takes at least seven. A response can affect later work. The painter has no
  decision to make about waiting for it.

Keep the present instructions as a useful control. Build a second way to arrive at a stroke.

## The common wall

Put two playable strings in a source room. Stretch a primed membrane across the opening into a
second room. Paint on the far face. Put the musicians’ listening positions there too. No direct
audio path joins the two rooms. Start with a small patch and one ear, then separate the ears. Keep
the human monitor downstream of the computation.

| Participant     | Can know                                                                         | Must discover                                               |
| --------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Painter         | Local appearance, hand position, force, charge, available assistance             | Whether a ridge will give, where to go, when to return      |
| Each musician   | Part, private clock, own instrument and commitments, samples at their ear so far | What sounded, who contributed, what the wall will pass next |
| Conductor       | External cut and release policy                                                  | Nothing about the quality of the result                     |
| Studio observer | Full state, histories and counterfactual forks                                   | Which differences mattered                                  |

Only the observer can inspect the other parties’ intentions. The painter never gets a note event.
The players never get a brush event or the true transfer function. A player may mistake an earlier
return for a colleague. An exploratory sound costs work and may spoil the very passage it is
testing.

### The first bench

1. Drive the bare membrane with one measured pluck. Record source work, membrane motion, transmitted
   pressure and arrival at the ear. Disconnect the wall and check for silence from the source on the
   far side. Move the ear and measure the change.
2. Lay a single stripe. Let deposited and removed mass, stiffness and damping follow the material
   across the support. Couple brush force to relative motion at the contact. Hold the hand still. A
   static restraint can change a resonance without supplying a train of fresh attacks. Change the
   simulation block length and look for spurious tones.
3. Retain signed motion through the coupling. Test two plucks in and out of phase before reducing
   anything to an envelope. Distinguish recoverable strain from lasting flow. Keep A pulso’s
   generated column calculation independently pinned. Test its contribution against a one-mode
   coast. Account locally for the direction, forcing, units and boundary conditions we supply.
   Measure how long a disturbed patch remains responsive.
4. Fork at contact. Lift in one copy and leave the brush down in the other. Repeat with a deposited
   load that initially sounds like a held brush. Record the first time the two ears could
   distinguish the histories, including propagation and listening time.

Keep the sample clock, the intervals over which listeners collect evidence and the times at which
hands can act independent. Advance to the next causal boundary. Deliver only evidence that has
arrived. Record intended actions, irrevocable commitments, actual work and continuing motion
separately. Changing a later cut must leave an identical earlier history.

## A resource game

The painter owes a passage of the painting. The orchestra owes an original phrase at the listening
positions, with specified liberties of timing, dynamics and substitution. Give each an initial
allowance sufficient to begin. Both have deadlines. Silence and waiting are useful moves with
opportunity costs. A permanent drone cannot discharge a changing musical obligation.

**The painter** has finite pigments, medium, clean rag, hand work and time. Load before choosing how
far to travel. Pay for reaching the palette, wiping, mixing, maintaining pressure and correcting an
earlier application. Keep the pigment a brush recovers and the contamination it brings home. Give
the painter reasons to stop, turn, persist, change tools or leave well alone.

**A musician** has finite work, a physical instrument, a part and some freedom to accommodate the
others. A fresh attack may arrest useful vibration. A correction may cost the next entry. Adapt the
delayed decisions and commitments studied in Mode Collapse. Admit an observation only after a
listener has extracted it from samples. Compare that listener with the old perfectly informed
messenger in a separate diagnostic run.

**The support** has local stores. Begin with a passive load at one patch feeding a finite
accumulator there. Harvested work can assist a later movement of the hand at that patch. Give the
store a capacity, a maximum rate of withdrawal and leakage. Measure the difference between the
empty, full and disconnected load at the ear. Later add other patches and charge for moving work
between them. Declare the scale of mechanical assistance. If amplification needs an outside supply,
meter it.

For every interval balance work from strings, hand and any outside supply against changes in stored
energy, energy leaving the instrument and irreversible losses. Include the rooms, strings, support,
paint and accumulator inside that boundary. Count a withdrawal spent on the brush once as an
internal transfer. Track pigment and medium separately. Run the unattended instrument down from a
known store and check that no cycle produces free work.

A musician may commit to a stronger attack under restraint and find the brush gone when it lands.
The resulting vibration might charge the store, ease a stroke, ruin an edge or escape. **No award
for overshooting.** Record separately the work captured and the work a painter actually saves. Test
whether an ordinary well-judged phrase can be just as useful.

## First game · The join

Give the hand two adjacent colours and a low ridge. Ask it to join the passages, preserve a small
optical distinction and leave room for one later application. Give the strings a short phrase that
crosses the interval of contact. Score each occupation separately on what it delivered by the cut
and what it spent. Keep the individual obligations visible even when comparing totals.

Run the painter alone, the orchestra alone against the prepared ground, both following fixed plans,
each adapting in turn, and both adapting. Exchange partners. Hold initial resources, ground, scores,
seeds and conductor fixed wherever applicable. Repeat the same attack with the harvester
disconnected and with the same mechanical load dumping its proceeds as heat. This separates the
benefit of assistance from the sound of collecting it.

The first result worth keeping is a pair of histories in which we can follow a change at the wall to
evidence at an ear, a changed commitment, a different material opportunity and a different decision
of the hand. Try to explain the reverse journey too. Keep failures, including the case where all the
accounts differ and the two paintings look alike.

Bring the cut forward across a commitment. Refuse new decisions at the cut, honour committed
actions, then observe free decay for a declared interval. Save the state at the cut and at hanging.
Never let the future duration of a note leak into an earlier decision.

## Back into the field

Move from the join to a square of the rim of the bale early. Take a proof of the whole field at each
major change. Look before opening the accounts.

- Separate the common landscape, observer and incident light from the hands. Keep field lengths,
  tool dimensions on the cloth and viewing distance independent.
- Let one hand pay to keep a wet edge, one pay to preserve small observed differences, and one be
  unusually reluctant to surrender a load. Swap hands and players independently. The declarations
  should express ways of spending attention and materials.
- Grow the language from the decisions the game actually needs. Use one engine for the offline
  studio and invited touches. Let a visitor play either part, interrupt, fork, inspect a cast and
  return. No excitation, excitation with silent monitors and listening remain distinct. The last two
  must give identical material histories.
- Repeat the opaque-strip control, remove hearing, remove the players, remove frame drive and remove
  flow in separate sittings. Compare oil and plaster at several viewing distances. Report a changed
  decision separately from a received observation. Keep the unflattering comparisons.

## Later · The echoing amphitheatre

What could an orchestra learn about a painting by listening to the country it made?

Begin with a private, frozen cast. Enlarge its horizontal distances, exaggerate elevations and bow
the support into a concave room. Vary the three controls independently. Record the mapping from a
seat or reflecting patch back to the original cloth. Preserve an unbent copy. A change of scale
alters the experiment even when every sounding rod agrees.

Put sources and ears on the same side. Give the players only the returning sound. Retain direct
sound on a separate diagnostic channel to test isolation. Begin with a flat reflector at a known
distance, then a smooth bowl, then the same bowl with the actual relief. Check arrival times, energy
loss and sensitivity to changing the spatial resolution. State which wavelengths the solver can
resolve. Keep a geometric ray study distinct from a wave calculation capable of interference and
diffraction.

Move one ear through the room. Hold the phrase still and compare sky, wall and hay at several
enlargements. Trade the three casts under the same orchestra. Repeat on the
[small volumetric specimen](studio/rods.js) and its rod-filled twin. A rigid exterior model cannot
hear a sealed bubble through identical outer surfaces. Give the material mechanical compliance
before asking that question. Test accessible undercuts separately.

The first deliverable is a listening touch with repeatable source and ear positions, a map back to
the cast and a record of the first distinguishable return. Only then consider letting the painter
work while an echo is in flight. Keep the earlier geometry in the history of that journey. The
finished gallery remains still and silent.
