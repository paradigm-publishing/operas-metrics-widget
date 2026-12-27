## [3.0.3](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v3.0.2...v3.0.3) (2026-12-27)

### Bug Fixes

* widen the default colour range of the world map ([#12](https://github.com/paradigm-publishing/operas-metrics-widget/issues/12)) ([5f2c263](https://github.com/paradigm-publishing/operas-metrics-widget/commit/5f2c26393741ba815b675738f26e2a3dbe4bf01e)), closes [#243a8](https://github.com/paradigm-publishing/operas-metrics-widget/issues/243a8) [#899de2](https://github.com/paradigm-publishing/operas-metrics-widget/issues/899de2)

## [3.0.2](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v3.0.1...v3.0.2) (2026-12-22)

### Bug Fixes

* keep the annotations tab working when an annotation is deleted ([#11](https://github.com/paradigm-publishing/operas-metrics-widget/issues/11)) ([eecca6b](https://github.com/paradigm-publishing/operas-metrics-widget/commit/eecca6b9c4744d9aafd472077bfcdc16a4854a99))

## [3.0.1](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v3.0.0...v3.0.1) (2026-12-08)

### Bug Fixes

* give table headers the host page's background colour ([#10](https://github.com/paradigm-publishing/operas-metrics-widget/issues/10)) ([c075f13](https://github.com/paradigm-publishing/operas-metrics-widget/commit/c075f13bfef8b8c49dec3e3e9c5f0d7dcb31c114))

## [3.0.0](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.1.0...v3.0.0) (2026-12-08)

### ⚠ BREAKING CHANGES

* 2.1.0 shipped breaking changes as a minor.
`mw__country-table-item`, `-item-key` and `-item-value` are removed;
for `line` and `world_map`, `options.height` sizes the drawing area only
and `maxHeight` is ignored; the line graph legend is HTML above the
chart; `fill` charts default to a 2px `--color-surface` gap; line
graphs no longer fall back to `--color-primary`.

### Bug Fixes

* release the accessibility changes from 2.1.0 as 3.0.0 ([#9](https://github.com/paradigm-publishing/operas-metrics-widget/issues/9)) ([1731f2e](https://github.com/paradigm-publishing/operas-metrics-widget/commit/1731f2e9ca5ea339f4269826195b3e366fdf6850)), closes [#8](https://github.com/paradigm-publishing/operas-metrics-widget/issues/8)

## [2.1.0](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.7...v2.1.0) (2026-12-08)

### ⚠ BREAKING CHANGES

* `mw__country-table-item`, `-item-key` and
`-item-value` are removed (cells are now `<th>`/`<td>` in
`mw__country-table`). For `line` and `world_map`, `options.height`
sizes the drawing area only and `maxHeight` is ignored. The legend is
HTML above the chart. `fill` charts default to a 2px `--color-surface`
gap instead of a 1px series-colour border, and line graphs no longer
fall back to `--color-primary`.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

### Features

* make line graphs, maps and country tables accessible (PLAT-3169) ([#8](https://github.com/paradigm-publishing/operas-metrics-widget/issues/8)) ([67bc6ae](https://github.com/paradigm-publishing/operas-metrics-widget/commit/67bc6aee312fb7e0139419598ef6cdf9f3cfc18c))

## [2.0.7](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.6...v2.0.7) (2026-12-04)

### Bug Fixes

* use the host app's DOMPurify in the npm build ([#7](https://github.com/paradigm-publishing/operas-metrics-widget/issues/7)) ([b4557a6](https://github.com/paradigm-publishing/operas-metrics-widget/commit/b4557a682b5623039ec5ef6804b7c9c7cbe832e8))

## [2.0.6](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.5...v2.0.6) (2026-10-21)

### Bug Fixes

* **ci:** pin compatible changelog preset and validate release notes ([#6](https://github.com/paradigm-publishing/operas-metrics-widget/issues/6)) ([bcc2d18](https://github.com/paradigm-publishing/operas-metrics-widget/commit/bcc2d18190c5d894e26a92453a98678d2b26bfa5))
* correct chart totals and keep mobile legends readable ([#5](https://github.com/paradigm-publishing/operas-metrics-widget/issues/5)) ([71351a0](https://github.com/paradigm-publishing/operas-metrics-widget/commit/71351a0dc4a510162666bff267c745fb5e40c378))

## [2.0.5](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.4...v2.0.5) (2026-09-15)

## [2.0.4](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.3...v2.0.4) (2026-07-01)

## [2.0.3](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.2...v2.0.3) (2026-07-01)

## [2.0.2](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.1...v2.0.2) (2026-05-27)

### Bug Fixes

* export GraphRowObject type from package entry point ([cb69a92](https://github.com/paradigm-publishing/operas-metrics-widget/commit/cb69a92d793447c18e1993e15f3f238c444aeb0c))

## [2.0.1](https://github.com/paradigm-publishing/operas-metrics-widget/compare/v2.0.0...v2.0.1) (2026-05-27)

### Bug Fixes

* widen GraphTab to allow mixing Graph and GraphRowObject entries ([22b3ccb](https://github.com/paradigm-publishing/operas-metrics-widget/commit/22b3ccb4ad57ef2fbfbdac6d9a536394e6d8f2fc))

## [2.0.0](https://github.com/ubiquitypress/operas-metrics-widget/compare/v1.4.0...v2.0.0) (2026-05-14)

### ⚠ BREAKING CHANGES

* This release drops the webpack-era polyfill stack
(@babel/preset-env + core-js@usage). The embed and npm bundles now
target the browsers Vite considers "baseline widely available" --
roughly the last ~30 months of major browsers. Consumers on older
browsers (notably Safari < 16, Chrome/Edge < 100, anything pre-2022)
will see new failures; React 19 already excludes most of these, so the
practical impact should be small, but the contract has changed.

Two other observable changes that may matter to integrators:

- Subresource Integrity hashes change. Anyone pinning the embed via
  <script integrity="sha384-..."> needs to regenerate the hash.

- The CDN no longer emits the lazy chunk files (e.g. 304.widget.js,
  349.widget.js, ...). New versions ship widget.js + widget.css only.
  The versioned CDN layout means cached old loaders keep resolving
  their chunks at their original version path, so this only breaks if
  historical CDN versions get wiped. Initial widget.js payload is
  ~75% larger than the previous main chunk, but total bytes for a
  user who opens a graph are lower (no second fetch).

### Features

* line-graph tooltip restyle + drop conflicting world-map title ([ee50d0e](https://github.com/ubiquitypress/operas-metrics-widget/commit/ee50d0ee6aac3710809b0d083b9bdedf8ca30741))

### Bug Fixes

* **ci:** bump runner Node to 24 to satisfy pnpm 11 ([0280213](https://github.com/ubiquitypress/operas-metrics-widget/commit/0280213d4fba2f37656bafed0594d9b522a8a1dc))

### Miscellaneous Chores

* migrate build from webpack to vite ([110e392](https://github.com/ubiquitypress/operas-metrics-widget/commit/110e392bfb1d664e17f55ec466ef575902177621))

## [1.4.0](https://github.com/ubiquitypress/operas-metrics-widget/compare/v1.3.17...v1.4.0) (2026-04-29)

### Features

* add semantic-release with conventional-commit enforcement ([1afe5ad](https://github.com/ubiquitypress/operas-metrics-widget/commit/1afe5ad5168144687189da0b6ad4ce3e4c74608b))

### Bug Fixes

* **a11y:** tab keyboard nav, contrast, region labels, focusable regions ([eeef315](https://github.com/ubiquitypress/operas-metrics-widget/commit/eeef315c88d0b61fc2e29e4aff5c127329c39391))
* **ci:** split npm publish from semantic-release, opt into Node 24 ([ef18975](https://github.com/ubiquitypress/operas-metrics-widget/commit/ef18975e3214d74519ebe17dbd292609194ee6c6))
