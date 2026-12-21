# Fonts used by Nexora Ink

All five faces are self-hosted from Fontsource packages and are under the
SIL Open Font License 1.1 (https://openfontlicense.org). Copyright notices:

| Face | Package | Copyright |
|---|---|---|
| Inter 4 | `@fontsource-variable/inter` 5.3.2 | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter) |
| Newsreader | `@fontsource-variable/newsreader` 5.3.1 | Copyright 2020 The Newsreader Project Authors (https://github.com/productiontype/Newsreader) |
| JetBrains Mono | `@fontsource-variable/jetbrains-mono` 5.3.1 | Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono) |
| Tiro Devanagari Hindi | `@fontsource/tiro-devanagari-hindi` 5.3.1 | Copyright 2020 The Indigo Project Authors (https://github.com/TiroTypeworks/Indigo) |
| IBM Plex Sans Devanagari | `@fontsource/ibm-plex-sans-devanagari` 5.3.1 | Copyright 2019 IBM Corp. All rights reserved. |

`src/assets/fonts/inter-rupee.woff2` is the rupee sign cut from Inter's own file
(`src/styles/ink-rupee.css` has the command), under the same licence.

The fallback metrics in `src/theme/inkFallbacks.json` are computed with
fontaine (MIT, https://github.com/unjs/fontaine) by `scripts/theme/ink-fallbacks.mjs`.
