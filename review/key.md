# One last wisp

[First pair](README.md) · [Second pair](again.md) · [Print the field](../studio/boards/)

In **01** the brush stays up. Follow the dark line under the roll until it breaks.

![01. A piece of deep violet sits between the cut end of the roll and the field.](prints/01-detail.png)

In **02** one pale straw crosses the line. Does it bed the roll in the field or prop it up?

![02. A straw reaches down to the left through that piece of violet.](prints/02-detail.png)

In **03** the brush can lift if it meets enough resistance. It finished the movement.
[The third detail](prints/03-detail.png) matches 02, as do the entire oil and the thickness of the
paint. The rise needed to lift was 0.055. The greatest rise was 0.04148.

These details show the original samples from (720, 1560) on a 2880 × 2160 cloth. In the 720 × 540
prints, just 342 pixels change from 01 to 02, all in a 42 × 29 patch. The bright centre, the trees
and the far end of the shadow stay put.

## What did the brush add?

**The drawing.** Give every point swept by the brush the colour in the dish. The spiral, the little
prop and the opening in the trees are already there. Look at the hard steps in the sky.

![The same passes as opaque strips.](prints/02-strips.png)

**Paint before light.** A stroke runs thin. The edge of the next one picks up some of its colour.
The steps soften and a little of the pale straw goes into the field.

![Surface colour before relief shading.](prints/02-colour.png)

**A white cast.** The horizontal ridges cross the lightest part of the sky. At full size the weave
shows through the dark under the roll.

![The height of the paint and cloth under raking light.](prints/02-cast.png)

**Oil.** Light catches the edges of the strokes. It also brings back lines across the sky.

[![02. The lit oil.](prints/02.png)](prints/02-large.png)

## Would the hand ever lift?

With a single dip the yellow travels across a wet ridge of blue. It thins on the far side.

![One uninterrupted crossing.](crossing/complete-oil.png)

Keep the dip and the movement. Let a rise of 0.055 in mean resistance from one advance to the next
call for a lift. The hand feels it at tick 62 and lifts at 63, after 88 drawing units.

![The yellow stops as it climbs onto blue.](crossing/lift-oil.png)

Move the blue one brush width to the right. The first change in pickup comes at tick 61. This time
the rise comes at 73. The hand lifts at 74, after 132 units.

![The yellow travels one brush width further.](crossing/shift-oil.png)

[See the readings for all three crossings](crossing/crossing.json). The account also lists views and
thickness files available by running the exercise.

## The cost of one straw

[The painter](../studio/boards/field.js) makes 7,443 common passes, wipes the brush and dips it in
pale yellow. Each return starts at tick 128,449 with a copy of the wet field and the loaded brush. A
full [wisp](../studio/boards/hay.js#L531-L537) takes twenty advances and one lift. The hand rests
for the remaining eleven ticks.

| Fine cloth, in model units |            01 |     02 and 03 |
| -------------------------- | ------------: | ------------: |
| End tick                   |       128,481 |       128,481 |
| Paint loaded               | 19,258,224.59 | 19,258,224.59 |
| In the rag                 | 14,045,110.41 | 14,045,110.41 |
| On the cloth               |  5,211,990.41 |  5,212,554.20 |
| Still on the brush         |      1,123.78 |        559.99 |

Each new stroke here starts with a clean dip. Nearly three quarters of the paint goes in the rag.
The two ways of accounting for the paint on the cloth agree to within 0.012 unit at this scale.

A [coarse sitting](coarse.png) changes the answer. Paint directly at 720 × 540 and the hairs meet
fewer samples. The rise reaches 0.08221 after eight units. The hand lifts and leaves just a fleck.
Both the intermediate and fine sittings finish the wisp. The review prints above come from the fine
sitting.

[Passes, balances and hashes](prints/field.json) · [Make a change](../studio/boards/#make-a-change)
· [Back to the field](README.md)
