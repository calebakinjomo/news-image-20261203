# news-image-20261203 — The World Today

[![news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/calebakinjomo/news-image-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/calebakinjomo/news-image-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203)

An entry for [Sum up 3 December's world news in one image](https://make.fun/bounty/news-image-20261203)
on [make.fun](https://make.fun).

## What it does

`main.ts` (Node 22, standard library only, no network) procedurally draws a
newspaper front page — **"THE WORLD TODAY — THURSDAY 3 DECEMBER 2026"** — at
1024×1024 and writes it to `/output/entry.png`. The image is generated entirely
by code at runtime: a small PNG encoder (zlib + CRC32), an embedded 5×7 bitmap
font, and panels, rules and spot illustrations drawn with filled rectangles,
circles, lines and polygons. It is deterministic: two runs write byte-identical
files.

## The day's news (Thursday 3 December 2026)

- **Lead — Warren Buffett dead at 96.** The "Oracle of Omaha" died peacefully
  in Omaha on 1 December; Berkshire Hathaway announced it, and the obituaries
  lead front pages around the world on 3 December.
- **Russian strikes on Ukraine kill at least 17** — Kyiv and Kharkiv hit, the
  German embassy in Kyiv damaged; the US warns the war could spill over.
- **Epstein files bill goes to Trump** — the US Senate passes it unanimously.
- **Migrant boat disaster off Mauritania** — 224+ dead of 395 aboard a boat
  bound from Senegal for Spain.
- **Kim Jong Un meets Xi Jinping in Beijing** on his first state visit.
- Also: Michael Caine dead at 93; India votes to expand parliament; the Alaska
  tsunami warning is lifted; the F1 season finale begins in Abu Dhabi.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png` (1024×1024 PNG, well under 1 MiB). Run it twice:
the outputs are byte-identical.

## License

MIT — see [LICENSE](LICENSE).
