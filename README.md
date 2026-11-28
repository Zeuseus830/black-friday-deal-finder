# Zeuseus830/black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Zeuseus830/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Zeuseus830/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealSignal, a real Black Friday deal finder: 51 Black Friday and Cyber Monday deals that were found and price-checked on Saturday 28 November 2026 (11:15–11:35 UTC) in the Black Friday coverage of The Shortcut, Popular Science, Benzinga, FIN Channel, The Points Guy, Good Housekeeping and NYT Wirecutter, each with its product, store, a link to the product at that store, its sale price, its usual price and the minute its price was read. The board is searchable and filterable by category, store, discount band and deal signal, and every deal carries a score from one published formula — 55 points for discount depth (capped at 70% off), 30 for cash saved (log scale, full points at $400), 15 for evidence (a source calling the price a record low earns all 15) — with verdicts from Exceptional down to an honest Modest, a full score breakdown and the checking evidence on each deal's own page, and the whole method on a How we score page. The site is static files under app/ (no build step, no network requests, works on a desktop and a phone); main.ts copies app/ and screenshots/ to /output and writes the dossier with the kit's vendored library.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/app, out/screenshots and out/dossier.json
# then serve the site locally with: node serve.ts  (http://localhost:8080)
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=zeuseus830&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
