# RE:GLASS — Image Style Guide

> Applies to every customer-facing image. Companion to `REGLASS_DESIGN_SYSTEM.md` and the
> `reglass-visual-director` agent skill. Status: **foundation draft** — creative direction is
> owned by Antigravity, who may refine §3–§6 but must keep §1, §2, §7, §8, §10.

## 1. Sourcing rules (mandatory)

| Allowed | Forbidden |
|---|---|
| Images generated specifically for RE:GLASS (Antigravity native generation, e.g. Nano Banana) | Unsplash, Pexels, Pixabay, any stock library |
| Original photos taken by RE:GLASS (future, with consent) | Google Images, Pinterest, social media downloads |
| Original illustrations made for RE:GLASS | Anything from iwasproducts.com (photos, layouts, product shots) |
| | Hotlinked external image URLs |
| | Images of identifiable real people without written consent |

## 2. Honesty rules

- AI-generated workshop/people scenes are **illustrative**. Never present them as photos of real
  RE:GLASS events, customers, venues, before/after results, or impact figures.
- Media Library: `source = ai-generated`, `aiGenerated = true`, `manifestAssetId`, `generationPrompt` filled.
- Do not show fabricated certificates, awards, press logos, partner logos or testimonials.
- No broken, cracked or sharp glass as decoration (safety message of the bottle program).

## 3. Art direction

**Inspiration (mood only):** IWAS-style *bold sustainable editorial* — confident typography-led
layouts with large, calm, tactile imagery and lots of air. RE:GLASS's own identity:

- **Subjects:** recycled glass bottles (clear, green, amber, brown) → hand-painted vases; seasonal
  Vietnamese flowers and greenery; hands painting/arranging; workshop tables with brushes, twine,
  paper wrap; collection crates of clean empty bottles.
- **Materials:** matte cream linen, raw light wood, kraft paper, terracotta, brushed metal tools.
- **Palette in-image:** cream/linen backgrounds, forest and olive foliage, amber glass and
  warm light. Avoid saturated blues/purples/neon.
- **Mood:** calm, hopeful, crafted, real-feeling; never glossy luxury, never sterile.

## 4. Lighting & camera

- Soft natural window light from **camera-left**, late-morning warmth (~4500–5000K), gentle
  shadow to the right, subtle caustics through glass.
- Product: 85–100mm equivalent, f/4–f/5.6, eye-level or 15–30° above; seamless cream or wood.
- Lifestyle / workshop: 35–50mm, f/2.8–f/4, shallow depth; hands and objects in focus, faces
  absent or out of frame / softly turned away.
- Consistency: every set (e.g. the 3 workshop cards) shares background, light direction, height.

## 5. Prompt template

```
[SUBJECT], [ACTION/STATE], on [SURFACE] in [SETTING].
Soft natural window light from the left, warm late-morning tone, gentle shadows, subtle light
refraction through the glass. Muted palette of cream linen, forest green, sage olive and warm
amber. [COMPOSITION: e.g. subject in right third, generous negative space on the left for text].
Editorial still-life photography, 85mm lens, f/5.6, high detail, realistic glass, intact bottles.
Exclude: text, logos, labels, watermarks, brand names, broken glass, people's faces, plastic,
neon colours, cluttered background.
```

Example (hero, desktop 16:9):
> Three recycled glass bottles hand-painted in forest green, olive and cream, holding white daisies
> and dried grasses, on a raw light-wood table against a cream linen wall. Soft natural window light
> from the left, warm late-morning tone… subject group in the right third, generous negative space
> on the left for a headline. Editorial still-life photography, 85mm, f/5.6… Exclude: text, logos…

## 6. Aspect ratios & target sizes

| Use | Desktop | Mobile variant | Master min. size |
|---|---|---|---|
| Hero | 16:9 | 4:5 (`-m`) | 2400×1350 / 1440×1800 |
| Editorial split | 4:5 or 3:4 | same | 1600×2000 |
| Workshop / product card | 4:5 | same | 1200×1500 |
| Story step / icon-like detail | 1:1 | same | 1200×1200 |
| Open Graph | 1.91:1 (1200×630) | — | 1200×630 |

## 7. Naming

`<page>-<section>-<subject>[-<n>][-m]` in kebab-case ASCII (no diacritics), e.g.
`home-hero-bottles-bouquet`, `home-hero-bottles-bouquet-m`, `workshop-card-flower`,
`doi-chai-step-3-inspection`. Asset ID = file stem = `manifestAssetId` in the CMS.

## 8. Alt text (Vietnamese)

- Describe what is visible and relevant to the page purpose, 8–20 words, sentence case, no "ảnh…".
- Mention it is a reused bottle when that is the point. Don't claim real people/events.
- Decorative-only images: `alt=""` (and not uploaded to the CMS as content).
- Example: `Ba bình hoa làm từ chai thủy tinh tái sử dụng, sơn xanh rêu và kem, cắm cúc trắng.`

## 9. Optimization & delivery

- Masters → `public/images/_masters/` (not referenced by the site).
- `node scripts/optimize-image.mjs <master> <asset-id>` → AVIF + WebP at 640/960/1280/1920.
- Use `next/image` with explicit `width/height` (or `fill` + aspect-ratio box) and correct `sizes`;
  only the single LCP image gets `priority`/`fetchPriority="high"`; everything else lazy.
- CMS uploads are converted to WebP with sizes thumbnail/card/tablet/hero/og (see `Media.ts`).
- Budgets: hero ≤ 250 KB AVIF @1920, cards ≤ 120 KB, OG ≤ 200 KB JPEG.

## 10. Approval

`generation status`: planned → generated (or blocked). `approval status`: pending → approved/rejected
— set by the project owner, never by an agent.
