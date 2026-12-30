# Sources and terms

The Grainstacks studio and viewer code are offered under [GPL version 3 or later](LICENSE). The
licence applies to code. No separate licence is granted here for the paintings, casts or prose.

[Revisions](studio/revisions) records each default branch tip fetched on 30 December 2026. Each line
pairs a full commit with the repository it came from. The ignored research directory is disposable.
Only one upstream source file ships verbatim.

- **A pulso**, Adam Hyland, MIT. [motion.js](site/studio/vendor/motion.js) is the unchanged
  generated file from upstream site/motion.js. Its
  [copyright and permission notice](site/studio/vendor/LICENSE) accompanies it. The restore script
  checks both byte for byte.
- **Mode Collapse**, Sage Ross / ragesoss, GPL-3.0-or-later for code. [band.js](site/studio/band.js)
  adapts the phase correction and tempo relaxation of ambient/musician.py, simplified and rewritten
  in JS on 30 December 2026. [The guest](studio/guest.py) imports the upstream Python implementation
  from a separate pinned checkout. Only a parameter preset and code are used, with our own notes and
  chords. The upstream tunes, recording collections, web runtimes and their separate licences do not
  accompany this project.
- **Red Sky** provided examples of a studio, proofs, looking and a division of labour. No general
  permission assumed. No code or images copied.
- **Rounded Oscillators** (code GPL-3.0-or-later, waltz CC BY 4.0) and **Gimme Something with a
  Beat** (code GPL v3, original figures, text and audio CC BY 4.0) were reading visits. We use no
  files or music from them.
- The Ugly Duckling String Band documentation, artist reproductions, catalogues and papers are
  linked in the [looking books](site/studio/sources.html). All pictures in the gallery and the early
  proofs are original outputs of this instrument. No third-party audio, fonts, painting
  reproductions or catalogue images are served.

The optional test and printing tools run outside the site. No browser, Deno, Python or Pillow
distribution is included.
