# Astra Deck

A complete prototype for an **AI-native presentation completion pipeline** that turns rough intent into a cinematic, validated, shareable HTML deck.

Astra Deck borrows Marp's core insight — text can compile into slides — but changes the center of gravity:

```txt
idea / foundation markdown / conversation
  -> project intake
  -> AI narrative plan
  -> deck spec
  -> storyboard / motion contract
  -> cinematic HTML/CSS/JS deck
  -> build + QA reports
```

The goal is not to clone PowerPoint. The goal is to let AI agents create Apple-like, animation-rich, web-native presentations from minimal input.

```txt
idea → project intake → deck spec → storyboard → build → QA report → shareable HTML
```

## Quick start

```bash
npm run validate
npm run build
npm run validate:dist
```

Then open:

```txt
dist/index.html
```

Reports:

```txt
dist/build-report.json
dist/qa-report.json
```

## Create a project from an idea

```bash
node scripts/create-project.mjs --slug manus-lessons --title "Manus AI에서 배운 것" --prompt "SNS에서 바이럴된 Manus AI를 분석하고 Astra Deck에 적용할 점"
```

This creates separated project settings, content, deck spec, and storyboard files without calling an external AI API.

## Build local project presentations

```bash
npm run build:projects
```

When local project artifacts exist, outputs are written under:

```txt
dist/projects/<project-slug>/index.html
```

## Controls

- `ArrowRight`, `Space`, `PageDown`: next fragment/slide
- `ArrowLeft`, `PageUp`: previous slide
- `Home` / `End`: first / last slide
- `n`: toggle speaker notes
- `r`: restart current slide animation

## Repository layout

```txt
AGENTS.md                 AI operating manual
.agents/directives/       canonical AI directives
.agents/skills/           project-owned reusable AI skills
content/foundation.md     raw presentation source material
content/prompts/          style/audience prompt examples
content/projects/         local-only project-specific actual presentation content
configs/deck.spec.json    canonical slide content
configs/storyboard.json   canonical animation plan
configs/projects/         local-only project deck specs, storyboards, and settings
src/theme.css             cinematic visual system
src/runtime.js            keyboard/navigation/fragment runtime
scripts/generate-deck.mjs static HTML generator
scripts/create-project.mjs project intake scaffold generator
scripts/validate-spec.mjs repo/spec validator
scripts/validate-dist.mjs generated deck QA reporter
```

## How AI agents should work here

1. Read `AGENTS.md`.
2. Read the relevant `.agents/directives/*.md`.
3. Use `content/foundation.md` or the user's conversation as raw material.
4. Produce/update `configs/deck.spec.json` and `configs/storyboard.json`.
5. Run validation and build.
6. Improve the deck until it feels like a polished keynote, not a document dump.

## Project documents

Project settings and actual presentation content are intentionally separated:

```txt
configs/projects/<project-slug>.settings.md
content/projects/<project-slug>.md
```

Use settings files for audience, tone, goal, duration, style, constraints, and output preferences.

Use content files for the real presentation material: story, sections, arguments, examples, and source notes.

Project-specific files under `configs/projects/`, `content/projects/`, and project media folders are intentionally ignored by Git. Use a transfer archive such as `astra-deck-projects-*.zip` when moving active project work to another machine.

## Why static and zero-dependency?

This prototype intentionally avoids external packages so the concept is portable and reviewable. The generated deck is plain HTML/CSS/JS, while the repo structure leaves room to swap the renderer to React, Motion, GSAP, MDX, or reveal.js later.
