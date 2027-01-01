# The three sittings

[Look at the oils first](README.md). Where did your eye come to rest?

| Oil                                              | Return to the first edition                                                                                      | Across the field                                                                                                                                      |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| [I · Milk](prints/veil-large.png)                | [I](https://github.com/Protonk/grainstacks/blob/0cf3691f74711a66988b6eafe3ed6b1a6f926b3f/site/plates/1oil.jpg)   | A thin wash and a few pulled lights. The space between the trees opens up. The face of the bale loses most of its individual fibres.                  |
| [II · The turn](prints/broken-large.png)         | [II](https://github.com/Protonk/grainstacks/blob/0cf3691f74711a66988b6eafe3ed6b1a6f926b3f/site/plates/2oil.jpg)  | Short knots. The eye can keep circling in the straw, or slip out by the loose ends. The far hill gets busier too.                                     |
| [III · The long way home](prints/flat-large.png) | [III](https://github.com/Protonk/grainstacks/blob/0cf3691f74711a66988b6eafe3ed6b1a6f926b3f/site/plates/3oil.jpg) | A loaded flat carries the yellow in large pieces. We put a little green back to join the low spray on the right. The top of the roll has corners now. |

We kept the light, the rise, the grove and the white wall close together across all three. The scale
of the marks changes most in the sky, the stubble and the roll. The first edition takes more
liberties with the differences between skies.

## Move the cloth

| II                                                        | Same drawing, sheet 98 units right and 44 up                         |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| [![The turn](prints/broken.png)](prints/broken-large.png) | [![Moved sheet](prints/shift.png)](prints/shift-large.png)           |
| [Relief](sheet/relief.png) · [Direction](sheet/flow.png)  | [Relief](sheet/shift-relief.png) · [Direction](sheet/shift-flow.png) |

Follow the bright spiral out to the upper right shoulder. It gathers tightly in the second print.
There is a small square bite out of the edge. We kept the first for the three sittings. The shift
moves the ring centres and the ground relief. The weave stays in the frame. Compare the matching
`drawing` and different `field` in the two accounts. The painter can make new decisions and some
runs enter or leave the frame.

## Inside the cloth

[![The early washes and a faint grove visible in the weave](prints/broken-inside.png)](prints/broken-inside.png)

In II, look where the bale should be. The hill goes right through it. The early washes got into the
weave before the straw arrived. These colours are the dry and damp pigment still inside each
opening, seen from the front against warm paper. Darker stains get more weight as an opening fills.
This view has its own scale of opacity.

Try [II on sealed cloth](prints/broken-sealed.png) beside [II](prints/broken.png). The second brush
follows every dip, movement and lift chosen on the porous cloth. There is very little to see. At 720
× 540, the mean absolute difference per channel is 0.227 out of 255. The largest is four. With the
painter free to choose, a small change of drag can also change the next lift.

## A mark under the trees

[Pass 15,755](pass-15755.json) in II crosses the top edge of the wall. The largest colour change
from the middle to an end was 81 levels. The hand took 41% off its intended length before touching
down. At 16 units of travel, drag rose by 0.147, just over the 0.14 limit. The brush lifted near
(871, 583) on the 1200 × 900 drawing. The weave took 0.0144 units of paint during this pass and
returned about 0.00029. Run `deno task follow broken 15755` to see the points, dip, readings and
deposits.

| Account                       | Passes |   Ticks |     Loaded | In weave | Shortened | Early lifts |
| ----------------------------- | -----: | ------: | ---------: | -------: | --------: | ----------: |
| [I](prints/veil.json)         |  8,365 | 168,012 | 20,475,279 |   34,209 |     1,232 |          19 |
| [II](prints/broken.json)      | 27,523 | 326,792 | 19,717,327 |   26,793 |     6,292 |         107 |
| [III](prints/flat.json)       |  5,717 | 120,934 | 21,205,143 |   26,101 |     1,077 |          58 |
| [Moved II](prints/shift.json) | 27,054 | 322,444 | 19,656,871 |   26,875 |     5,846 |         106 |

Each has 340,000 ticks and 34 million units of paint available. Amounts above are rounded. Most of
the load goes in the rag. The largest discrepancy between load and accounted paint is under 0.018
units. See `balance` for surface, pores, pickup, waste and the last brush.

|          | Pigment inside                    | Without light                      | White cast                     | Opaque strokes                     |
| -------- | --------------------------------- | ---------------------------------- | ------------------------------ | ---------------------------------- |
| I        | [Stain](prints/veil-inside.png)   | [Colour](prints/veil-colour.png)   | [Cast](prints/veil-cast.png)   | [Strips](prints/veil-strips.png)   |
| II       | [Stain](prints/broken-inside.png) | [Colour](prints/broken-colour.png) | [Cast](prints/broken-cast.png) | [Strips](prints/broken-strips.png) |
| III      | [Stain](prints/flat-inside.png)   | [Colour](prints/flat-colour.png)   | [Cast](prints/flat-cast.png)   | [Strips](prints/flat-strips.png)   |
| Moved II | [Stain](prints/shift-inside.png)  | [Colour](prints/shift-colour.png)  | [Cast](prints/shift-cast.png)  | [Strips](prints/shift-strips.png)  |

[At the easel](../studio/boards/) · [The three oils](README.md)
