# nusaangka

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/masadawasesa-cloud/nusaangka/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/masadawasesa-cloud/nusaangka/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

**NusaAngka — Indonesia in Numbers.** An independent portal of Indonesia's official statistics: headline indicators, full time series with tables and CSV downloads, a 38-province explorer, and a population pyramid — every figure carrying its BPS source, its observation period and its release, so any number can be traced back to the document it came from. NusaAngka is not an official BPS website. The site is fully static and works offline: no network requests, no framework, hand-drawn SVG charts.

**Try it live:** https://masadawasesa-cloud.github.io/nusaangka/

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — `serve.ts` serves the `app/` folder exactly as the entry is judged. Any static file server rooted at `app/` works just as well.

## What's inside

- **Home** — the five latest headline indicators (inflation, GDP growth, unemployment, poverty, population), each with its own latest reference period, an explicit comparison basis, and a link to its full page and source.
- **Indicator pages** — finding first, then the latest value, the main chart, the full table from the same data, a CSV download, and definitions, sources and revision notes next to the figures.
- **Regions** — a choropleth and ranking of all 38 provinces for the two measures verified complete for every province at one period: poverty rate (March 2026) and GRDP per capita (2025, very preliminary).
- **Population** — mid-year population and an age–sex pyramid for the projection years 2020–2050 (BPS–Bappenas projection based on the 2020 census), with a data table alternative.
- **Sources & glossary** — every series with its publication, period and retrieval date, the site's series policy, and honest notes on codes, rounding and comparability.

## Repository structure

- `app/` — the site itself: plain HTML, CSS and JavaScript modules, with all data as local files under `app/data/`. Nothing is fetched at runtime.
- `main.ts` — the hand-in program (Node 22, standard library only): copies `app/` and `screenshots/` to the output directory and writes the dossier with `vendor/makefun-frontend.ts`.
- `vendor/makefun-frontend.ts` — the competition kit's dossier helper, unchanged.
- `screenshots/` — four screenshots of the site as shipped.
- `tools/` — build-time converters that turn the audited CSV data into the site's data modules and SVG map paths. Not used at runtime.

## Data sources

All figures come from Badan Pusat Statistik (BPS) publications and releases, retrieved on 28 November 2026 and stored locally with the site: CPI inflation releases, the GDP release of 5 November 2026 (BRS No. 111/11/Th. XXIX), the labour force release of 5 November 2026 (BRS No. 113/11/Th. XXIX), the poverty profile of March 2026, the provincial GRDP publication, and the BPS–Bappenas population projection 2020–2050. Map geometry: Indonesia 38-province TopoJSON by denyherianto (data CC BY 4.0); the geometry's upstream source is not stated in that repository and the site's Sources page says so.

## License

MIT — see `LICENSE`. Third-party statistics and map data remain under their own terms, as noted in `LICENSE` and on the site's Sources page.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
