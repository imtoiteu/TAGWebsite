# Design system

Tokens live in `src/app/globals.css` under `@theme`. Tailwind v4 generates
utilities from them; there is no JS config file.

---

## The brief, in one line

Trustworthy, human, and unmistakably an *education* organisation — not an edtech
startup and not a template. Specifically avoided: gradient meshes,
glassmorphism, animated backgrounds, emoji as UI icons.

The reference point is **editorial and institutional** — university presses,
serious periodicals — rendered in a bright, modern palette rather than a
traditional one.

---

## Colour

**Soft lavender + white + vivid magenta + dark neutral.**

Lavender carries the large surfaces, white carries the content, and a single
vivid magenta carries interaction. The accent stays powerful precisely because
it is rare: it appears on the primary action, the active navigation state,
links, and a handful of small marks. There are no large magenta fields anywhere
on the site, and the primary button is very nearly the only solid one.

The palette has three layers. Prefer the one highest in this list that says what
you mean.

| Layer | Tokens | Use |
| --- | --- | --- |
| **Semantic** | `canvas` `canvas-deep` `surface` `surface-muted` `primary` `primary-hover` `primary-active` `primary-ink` `primary-soft` `border` `border-strong` `accent-soft` | Almost everything |
| **Ramps** | `lilac-50…950` `magenta-50…900` `ink-50…950` | When you need a specific step |
| **Feedback** | `success` `warning` `danger` | Status and validation only — never magenta |

### The hierarchy

| Role | Token | Value |
| --- | --- | --- |
| Page background | `canvas` | `#f4f0f8` |
| Deeper band | `canvas-deep` | `#ece6f3` |
| Cards, nav, form controls | `surface` | `#ffffff` |
| Dark sections | `lilac-900` | `#352b45` |
| Footer | `lilac-950` | `#1f1a2b` |
| Primary action | `primary` | `#e00049` |
| Links, accent text | `primary-ink` | `#b80039` |
| Active navigation | `magenta-800` | `#93002f` |
| Headings | `ink-950` | `#18171b` |
| Body | `ink-800` / `ink-700` | |
| Secondary / muted | `ink-600` / `ink-500` | |
| Rules, card edges | `border` | `#e0dce6` |
| Control boundaries | `border-strong` | `#837e8a` |
| Editorial meta labels | `lilac-700` | `#655383` |

**The page is never white and content is never lavender.** That separation is
what keeps a card legible against the background without needing a heavy border
or a strong shadow, and it is the single rule that makes the whole thing hold
together. A `Section` with `tone="surface"` is therefore reserved for text-only
sections — a white card on a white band disappears.

### Two rules that are load-bearing

**`magenta-600` fills; `magenta-700` writes.** As text, `magenta-600` measures
4.24:1 on the lavender canvas and fails AA. Use `primary` for a fill and
`primary-ink` for anything a person reads. This is the same trap the previous
ochre accent had, and it is now checked.

**Magenta means "act on this".** Status therefore never uses it — green for
operating, amber for opening soon, lavender for in development. A magenta status
badge would read as a button. See `lib/status.ts` and `components/ui/Badge.tsx`.

Beyond that, magenta is used for links, the active nav item and its 2px
underline, card hover borders, the focus ring, the eyebrow rule and text on a
section heading, the 14px rule under the TAG wordmark, and the top rule on a
call-to-action panel. It is deliberately **not** used for checklist ticks,
section numerals, teacher roles, article categories, or framework labels —
those repeat many times per page and would turn the site pink. They use
`lilac-700` (text) and `lilac-600` (icons).

### Contrast is a constraint, not an afterthought

```bash
npm run contrast:report      # 56 pairs, exits non-zero on any failure
```

The script reads the hex values **out of `globals.css`**, so there is one
definition of each token and the report cannot drift from the build.

It exists because `npm test` (axe-core) has two blind spots:

- it only checks pairings that happen to appear on the eighteen pages it visits,
  and a token combination is either legal or it is not;
- it does not evaluate non-text boundaries at all. The secondary button's ring
  is its only affordance, so WCAG 1.4.11 requires 3:1 — `lilac-400` looked
  better and measured 2.4:1, which is why the ring is `lilac-600`.

Representative results:

| Pair | Ratio | Verdict |
| --- | --- | --- |
| `ink-800` on `canvas` | 11.69 | AAA — body text |
| `white` on `primary` | 4.92 | AA — primary button |
| `primary-ink` on `canvas` | 6.03 | AA — links |
| `lilac-200` on `lilac-900` | 9.87 | AAA — dark sections |
| `lilac-700` on `canvas` | 5.99 | AA — meta labels |
| `border-strong` on `surface` | 3.95 | AA — input borders (1.4.11) |
| `lilac-600` on `surface` | 4.76 | AA — secondary button ring |
| `primary` on `canvas` | 4.38 | AA — focus ring |
| `magenta-600` on `canvas` **as text** | 4.24 | **fails** — use `primary-ink` |
| `border` on `surface` | 1.3 | **decorative rules only** |

Both `npm test` and `npm run contrast:report` fail on a regression.

---

## Typography

**Newsreader** for display and headings, **Be Vietnam Pro** for UI and body.

This pairing was chosen on a hard constraint: **Vietnamese diacritics**. Many
otherwise-excellent editorial serifs have no Vietnamese coverage, and an
unsupported glyph either falls back mid-word or renders broken stacked accents —
which reads as cheap to a Vietnamese visitor immediately.

Support was verified against the Google Fonts API before committing, not assumed:

| Family              | Vietnamese |
| ------------------- | ---------- |
| Newsreader          | ✅         |
| Be Vietnam Pro      | ✅ (designed for it) |
| Lora, Fraunces      | ✅         |
| **Instrument Serif**| ❌         |
| **Libre Baskerville**| ❌        |

Instrument Serif in particular is exactly the font a design-led build would
reach for, and it would have shipped broken diacritics.

Fonts are self-hosted through `next/font`, which removes a third-party origin
from the CSP and eliminates layout shift. The `vietnamese` subset is
**mandatory** — dropping it silently falls back to a system font for accented
text.

### Scale

Fluid, via `clamp()`. Vietnamese runs roughly 20% longer than English, so the
clamps keep long headlines from overflowing on small screens.

| Token           | Range              |
| --------------- | ------------------ |
| `text-display`  | 2.5 → 4.75rem      |
| `text-h1`       | 2 → 3.25rem        |
| `text-h2`       | 1.6 → 2.35rem      |
| `text-h3`       | 1.25 → 1.6rem      |
| `text-lead`     | 1.075 → 1.3rem     |
| `text-overline` | 0.75rem, 0.13em tracking |

Vietnamese headings get extra line-height (`:lang(vi)` in `globals.css`) because
stacked diacritics (ề, ữ, ạ) need headroom the Latin default does not leave.

> ⚠️ **Adding a `--text-*` token requires updating `src/lib/cn.ts`.**
> `tailwind-merge` cannot tell `text-h2` (size) from `text-ink-950` (colour) —
> both match `text-` — and will silently drop the size. This shipped once, with
> every `SectionHeading` rendering at the 16px browser default. The custom keys
> are registered in the `font-size` class group there.

---

## Layout & motion

`Container` widths: `narrow` (3xl) for forms, `prose` (38rem ≈ 68 characters)
for reading, `default` (6xl), `wide` (7xl).

`Section` has four tones — `canvas` (default), `surface`, `sunk`, `ink` — which
give the page its rhythm. Dark sections carry the `on-dark` class, which
switches the focus ring to `magenta-300`, because `magenta-600` measures only
3.03:1 against `lilac-900`.

Depth comes from **rules and spacing** first. White cards on the lavender canvas
carry `shadow-raise`, a whisper of violet-tinted shadow — tinted rather than
black so a card reads as lifted off the lavender rather than smudged into it.
Nothing glows.

Motion is restrained: 150–200ms colour transitions, a 4px arrow nudge on card
hover. Nothing animates on scroll. `prefers-reduced-motion` **disables**
transforms and transitions rather than merely shortening them.

---

## Components worth knowing

**`Button`** renders a `<button>` or a Next `<Link>` depending on `href`, from
one visual definition — so semantics stay correct (links navigate, buttons act)
while appearance never drifts. `primary` is solid magenta; `secondary` is a
white surface with a lavender ring rather than a magenta outline, so the two
never compete for the same glance.

**`Badge`** tones are feedback colours, never the brand accent — see the colour
rules above.

**`Accordion`** is native `<details>`/`<summary>`. It is keyboard-operable and
correctly announced with zero client JavaScript. A custom accordion would add
bundle weight and a class of a11y bugs for nothing.

**Cards** use a stretched-overlay link: the whole card is clickable, but the
accessible name comes from the title alone and there is exactly one tab stop.

**Icons** are hand-drawn on a 24×24 grid at 1.5 stroke, in
`src/components/icons.tsx`. A handful of consistent marks beats 1,500
inconsistent ones plus a dependency. All are `aria-hidden` and paired with text.
**Never use emoji as UI icons.**

**`Logo`** is a typographic wordmark standing in for a real identity. Replace its
internals only; call sites are unaffected.

---

## Empty states are real states

Several components render nothing rather than something fake — this is
deliberate, not unfinished:

- Testimonials are absent site-wide while the list is empty.
- The Teachers page shows a proper empty state and a contact CTA.
- A teacher with no photo gets a typographic monogram, not a grey silhouette.
- A program with no courses explains that it is in development.
