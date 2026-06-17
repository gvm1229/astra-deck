# 05. Architecture and Files Directive for AI Agents

## Project Profile

- Project: `Astra Deck`
- Primary stack: Node.js ESM scripts, static HTML, CSS, and browser JavaScript
- Product type: AI-native cinematic HTML presentation generator
- Main source directory: `src/`
- Main test directory: script-based validation under `scripts/`
- Main documentation directory: `README.md`, with optional durable docs under `Docs/`
- Main config files: `package.json`, `configs/deck.spec.json`, `configs/storyboard.json`

## File Location Conventions

| Kind | Location | Tracked? | Notes |
| --- | --- | --- | --- |
| Canonical agent manifest | `AGENTS.md` | Yes | Root index for all agents |
| AI directives | `.agents/directives/` | Yes | User-authored canonical directives |
| Local skills | `.agents/skills/` | Optional | Project-owned reusable skills |
| Agent working notes | `.agents/work/` | No | Scratch notes and active-session manifests |
| Human project docs | `README.md`, `Docs/` | Yes | Human-readable guides and project docs |
| Main deck content contract | `configs/deck.spec.json` | Yes | Canonical slide content for `dist/index.html` |
| Main deck storyboard | `configs/storyboard.json` | Yes | Canonical motion/timing contract for `dist/index.html` |
| Foundation source | `content/foundation.md` | Yes | Raw material, not final slide truth |
| Prompt examples | `content/prompts/` | Yes | Reusable audience/style prompt notes |
| Project settings | `configs/projects/*.settings.md` | No | Local project artifact: audience, tone, goal, duration, constraints, style, and output preferences |
| Project content | `content/projects/*.md` | Local by default | Actual talk material for personal/project decks |
| Project deck contracts | `configs/projects/*.deck.json`, `configs/projects/*.storyboard.json` | No | Local project deck specs/storyboards |
| Runtime source | `src/theme.css`, `src/runtime.js` | Yes | Presentation CSS and browser runtime |
| Generator and validators | `scripts/*.mjs`, `scripts/lib/*.mjs` | Yes | Static deck generation, project creation, validation, and reporting |
| Generated decks | `dist/` | No | Build output and QA reports |

Avoid creating new root-level documentation files unless the repository explicitly allows them.

## Repository and File Expectations

Source-controlled files usually include:

- Source code under `src/`
- Scripts and shared script libraries under `scripts/`
- Main deck contracts under `configs/`
- Foundation and prompt source material under `content/`
- Documentation in `README.md` and optional `Docs/`
- AI directives and agent manifests under `.agents/`

Generated or local-only files should remain ignored:

- `node_modules/`
- `dist/`
- `configs/draft.from-foundation.json`
- `.omx/`
- `.agents/work/`
- `.agents/prompt-assets/`
- `content/projects/`
- `configs/projects/`
- `public/assets/memes/`
- `astra-deck-projects-*.zip`
- `.env`, `.env.*`
- package manager debug logs
- OS/editor noise

## Architecture Rules

- Follow the contract-first pipeline: content source -> deck spec -> storyboard -> static HTML output.
- Prefer editing deck specs and storyboards before changing `src/theme.css`, `src/runtime.js`, or generator scripts.
- Keep `src/theme.css` responsible for visual system and reduced-motion behavior.
- Keep `src/runtime.js` responsible for keyboard navigation, fragments, speaker notes, and runtime interactions.
- Keep generator output deterministic.
- Avoid external CDNs or new runtime dependencies without explicit user approval.
- Introduce abstractions only when they remove real duplication, isolate real volatility, or match an established pattern.
- Record durable decisions in `Docs/architecture.md`, `Docs/decisions.md`, or the repository's equivalent when the user asks to document them.

## Known Pitfalls

- Modifying `dist/` instead of source contracts or runtime files.
- Mixing project settings and actual talk content in the same document.
- Treating `content/foundation.md` as final slide truth instead of raw source material.
- Adding generic bullet-heavy slides when the project expects cinematic keynote-style output.
- Adding motion that distracts or conveys essential information only through animation.
- Forgetting `prefers-reduced-motion`, keyboard navigation, or speaker notes when changing runtime behavior.
- Forgetting to update source hash inputs when moving directive or runtime source files that affect generated decks.

## Manual or External Work

When a requested change requires manual work in an editor, admin console, design tool, deployment system, store dashboard, database console, or external service:

- State the required manual steps clearly.
- Include names, paths, screens, settings, expected values, and verification steps when known.
- Do not claim the repository change completed work that still requires an external action.
