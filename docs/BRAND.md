# Brand

> ⚠️ **TAG has not commissioned an identity.** Everything described here is a
> provisional development treatment, built from the site's own editorial
> language so the product does not look unbranded during review. It is **not**
> the company's legal logo. Do not register it, print it, or use it off this
> website.

Everything lives in two places:

```
src/lib/brand/index.ts     the definition — text, geometry, colour tokens, asset paths
src/components/brand/      the renderers — BrandMark, BrandLockup, Motif
public/brand/              generated artwork (committed)
```

```bash
npm run brand:build            # regenerate the assets
npm run brand:build -- --check # fail if any is out of date
```

---

## The three assets

| Asset | What it is | Where it is used |
| --- | --- | --- |
| **Mark** | A serif **T** with the accent rule beneath it, in a filled tile | Favicon, app icon, social card |
| **Wordmark** | `TAG` in the display serif, with the rule under the final letter | — |
| **Lockup** | Wordmark + `Thái Anh Giang` | Header, footer |

The mark is deliberately **not** part of the lockup. A "T" tile beside the word
"TAG" reads as "T TAG". The mark's job is the sizes the wordmark cannot survive.

The rule is the whole identity: the mark repeats it under one letter, the lockup
puts it under the final letter, and every section eyebrow on the site repeats it
again. It is the accent at its smallest, everywhere.

### Why the wordmark is live text, not outlines

The descriptor carries Vietnamese diacritics that should stay real text — for
screen readers, for selection, and because flattening them into a decorative
path is how diacritics quietly go wrong. Newsreader's outlines are also not ours
to redistribute.

---

## Colour is never a literal

`brand/index.ts` names **tokens**, not hex values:

```ts
export const colorTokens = { ink: 'ink-950', accent: 'magenta-600', … }
```

- React components use Tailwind classes and never see a resolved value.
- `scripts/build-brand-assets.ts` resolves the tokens against the `@theme` block
  in `globals.css` when it writes the SVGs, and emits
  `src/lib/brand/palette.generated.ts` for the icon routes — Satori cannot read
  CSS variables, so `app/icon.tsx`, `app/apple-icon.tsx` and
  `app/opengraph-image.tsx` import the generated constants.

So the palette has exactly one definition, and the brand assets cannot drift
from the site.

---

## Icons

| Route | Output | Declared as |
| --- | --- | --- |
| `/brand/favicon/icon.svg` | Static SVG | `rel="icon" type="image/svg+xml"` |
| `/icon` | 48×48 PNG (`app/icon.tsx`) | `rel="icon" sizes="48x48"` |
| `/apple-icon` | 180×180 PNG | `rel="apple-touch-icon"` |
| `/manifest.webmanifest` | Web manifest | `rel="manifest"` |

All four are **declared explicitly in `lib/seo.ts`**, not left to Next's file
conventions. The root layout is `app/[locale]/layout.tsx`, and a metadata file at
`app/` does not inject into a head rendered inside `[locale]`. They are also
**exempted from the locale proxy** — a rewrite to `/vi/icon` would 404, and a
browser fetching an icon does not follow redirects.

The Apple icon renders at `radius: 0` on purpose: iOS applies its own mask and
treats transparency as black, so rounding the corners twice leaves them bitten.

---

## Imagery: `Motif`

The site has no photography, and the shortcut is dishonest — a stock classroom
photo on a course page asserts that this is TAG's classroom, and a stock portrait
beside a teacher's name asserts that this is that teacher. Those are claims.

So covers are generated: line drawings built from the mark's vocabulary — a
lavender field, geometry on its 64-unit grid, and exactly one magenta element —
seeded from the entity's id, so every course, article and teacher has a stable,
distinctive cover that claims nothing.

Four variants: `arc`, `rings`, `weave`, `field`.

> An earlier version drew **filled bars** and every card looked like a loading
> skeleton. That is the worst thing generated artwork can read as, because it
> tells the visitor the page has failed rather than that it was designed. The
> vocabulary is linework for that reason, and the single accent is always a
> line or a dot, never a block.

**Replace this wholesale the day real photography exists.** Every call site
passes a `seed` and a `className` and nothing else.

---

## Replacing this with a real identity

1. Drop the supplied SVGs into `public/brand/logo/`.
2. Point `brand.assets` at them and set `isOfficial: true`.
3. Rewrite `components/brand/BrandMark.tsx` to render the supplied artwork.
4. `npm run brand:build` to regenerate the favicon set.

Nothing outside `src/lib/brand/` and `src/components/brand/` changes.
