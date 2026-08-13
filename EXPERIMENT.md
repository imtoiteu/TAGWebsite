# TAGWebsite — TracyEnglish UI Experiment

> **This is not the production site.**
> The stable baseline lives at `/root/imtoiteu/TAGWebsite` and is untouched.
> Delete this whole directory and nothing is lost.

| | |
|---|---|
| **Experiment** | `/root/imtoiteu/TAGWebsite-tracy-ui` |
| **Baseline** | `/root/imtoiteu/TAGWebsite` (branch `feat/admin-portal`, commit `6a0a85a`) |
| **Branch** | `tracy-ui-experiment` |
| **Git remote** | `baseline` → the local baseline repo. Deliberately **not** named `origin`, so a reflexive `git push` cannot reach GitHub. |
| **Reference studied** | `/root/imtoiteu/TracyEnglish` — read only. No code, copy, images or branding were taken from it. |

## What this is

A visual/UI experiment only. It asks one question: **does the TracyEnglish
visual language produce a more attractive, energetic TAG website than the
current design?**

TAG's identity, business structure and content architecture are unchanged. It
is still THÁI ANH GIANG TAG, still three fields — Language Education, Study
Abroad, Educational Development — with English active and the other two in
development.

## How to run it

```bash
cd /root/imtoiteu/TAGWebsite-tracy-ui
npm run dev            # http://localhost:3000
# or, to see what the tests see:
npm run build && npx next start --port 3300
```

The two checkouts can run side by side on different ports for comparison.

## The nine questions asked of the reference

| | Question | What was found | What was taken |
|---|---|---|---|
| 1 | What makes its colour system attractive? | A warm cream ground, a cool primary, a warm action colour, and hues that **encode meaning** rather than decorate. | Warm ground, second (gold) accent, per-area hues. |
| 2 | What makes its layouts dynamic? | Alternating warm/cool bands; asymmetric grids; content shown as objects, not paragraphs. | Band alternation, steps-as-cards. |
| 3 | How does it use imagery? | Product-shaped panels over stock photography. | Kept TAG's generated `Motif` linework — it is already the stronger idea. |
| 4 | How does it create rhythm? | Section colour changes at every scroll-length. | A fourth `tint` band tone. |
| 5 | How does it use whitespace? | Generous, and *asymmetric* — tight inside cards, loose between sections. | Larger card padding, unchanged section spacing. |
| 6 | Cards and CTAs? | Big radii, layered shadow, `-translate-y` on hover, icons in tinted tiles. | All of it. |
| 7 | Animation? | `fade-up`, `pop-in`, `draw-underline`, `float`. | `draw-mark` and `pop-in` only — see below. |
| 8 | What transfers to TAG? | Everything structural above. | — |
| 9 | What must **not** be copied? | See next section. | — |

## Deliberately not copied

- **CEFR / skill colour semantics** (grammar purple, listening green…). Specific
  to an English-coaching product. TAG's three business areas got hues instead.
- **Gamification** — streaks, mastery rings, level chips, XP. TAG is a company
  that sells consultation and enrolment, not a practice app.
- **The speech-bubble corner radius.** That is the reference's own brand motif.
  Borrowing it would be copying identity, not learning from design.
- **Opacity-based fade-in.** The reference fades content in. TAG's `Reveal`
  animates transform only, on purpose: mid-fade, `ink-500` over the canvas drops
  below the AA contrast threshold, so a fade means every scroll briefly renders
  failing text. axe-core caught exactly this on the baseline. **Kept as-is.**
- **A rounded geometric display face.** Vietnamese stacked diacritics (ề, ữ, ạ)
  need vertical room that most Latin display faces do not leave. The heading face
  is Be Vietnam Pro at 800 — drawn for Vietnamese — not a new import.

## What changed

**Colour.** Ground moves from cool lavender `#f4f0f8` to warm cream `#fffbf5`.
Magenta is untouched — it is TAG's identity. A **gold** ramp joins as second
accent. Each business area gets a hue: magenta (Language), teal (Study Abroad),
indigo (Educational Development), in `src/lib/area-theme.ts`.

**Typography.** Headings move from Newsreader (serif, 500) to Be Vietnam Pro at
800, with tighter tracking. Newsreader is **kept** for article prose, pull quotes
and the TAG wordmark, so long-form reading stays editorial.

**Shape.** Corner radius goes from `2px` to `1.25rem` cards / `1.75rem` panels.
Buttons and nav items become fully rounded.

**Elevation.** Barely-there shadows become layered and warm-tinted, with
`hover:-translate-y-1.5` on every card and a press state on every button.

**Decoration.** A gradient mesh plus a masked dot field behind the hero; the mesh
in a deeper mix behind every dark band; a gold highlighter mark on the hero
headline; icons in tinted tiles; a magenta→gold gradient rail on the closing CTA.

**Navigation.** Active state moves from a 2px underline to a filled pill; the
header ground moves from white to translucent cream with a heavier blur.

## Left deliberately unchanged

Routing and i18n · both locales · all page templates and their content · the
enquiry form's logic and validation · SEO, metadata, JSON-LD, sitemap, robots ·
the admin portal (it inherits the new tokens but its layout was not redesigned) ·
the `Motif` generative artwork · `Reveal`'s transform-only animation · the
feedback colour ramps (success/warning/danger stay independent of both accents) ·
every accessibility affordance: skip link, focus rings, `prefers-reduced-motion`,
Vietnamese line-height overrides.

## Verdict is yours

Run both, compare, and if you prefer the baseline: `rm -rf
/root/imtoiteu/TAGWebsite-tracy-ui`. Nothing else needs undoing.
