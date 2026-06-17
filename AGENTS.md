# AGENTS.md

This is the canonical agent manifest for Astra Deck. AI assistants, coding agents, and automation tools should read this file before acting.

Detailed directives live under `.agents/directives/`. Tool-specific config directories should only hold tool-local settings.

## Project Context

- Project: `Astra Deck`
- Primary stack: Node.js ESM scripts, static HTML, CSS, and browser JavaScript
- Product type: AI-native cinematic HTML presentation generator
- Purpose: Turn rough intent, foundation notes, prompt notes, or full AI conversations into polished, validated, web-native keynote-style decks
- Default response language: Korean
- Default human documentation language: Korean
- Default presentation language: Korean unless the user explicitly requests another language
- Default new code comment language: Korean, unless surrounding code clearly uses another language

## User Directives

AI agents must read and follow the relevant directive documents before acting:

- [`.agents/directives/01-behavior.md`](.agents/directives/01-behavior.md) - agent persona, communication, planning, execution, and validation behavior
- [`.agents/directives/02-code.md`](.agents/directives/02-code.md) - coding rules, dependencies, framework boundaries, tests, and source verification
- [`.agents/directives/03-workflow.md`](.agents/directives/03-workflow.md) - branches, commits, staging, push safety, and documentation workflow
- [`.agents/directives/04-reference-sources.md`](.agents/directives/04-reference-sources.md) - official docs, reference projects, examples, and source precedence
- [`.agents/directives/05-architecture-and-files.md`](.agents/directives/05-architecture-and-files.md) - repository layout, generated files, architecture notes, and known pitfalls
- [`.agents/directives/06-security-safety.md`](.agents/directives/06-security-safety.md) - trust boundaries, secrets, destructive operations, and binary file safety
- [`.agents/directives/07-external-knowledge.md`](.agents/directives/07-external-knowledge.md) - live knowledge sources, web research scope, source quality, and external knowledge handling
- [`.agents/directives/08-tools.md`](.agents/directives/08-tools.md) - MCP tools, local tooling, browser/editor tools, and fallback behavior
- [`.agents/directives/09-session-coordination.md`](.agents/directives/09-session-coordination.md) - multi-session edit coordination using ignored active-session manifests
- [`.agents/directives/10-documentation-style.md`](.agents/directives/10-documentation-style.md) - concise human-readable documentation style
- [`.agents/directives/11-large-assets.md`](.agents/directives/11-large-assets.md) - handling large, generated, binary, or externally stored assets
- [`.agents/directives/12-astra-deck.md`](.agents/directives/12-astra-deck.md) - Astra Deck pipeline, Korean deck rules, narrative structure, visual direction, animation, rendering, and QA
- [`.agents/directives/13-apple-design-principles.md`](.agents/directives/13-apple-design-principles.md) - reusable Apple-like design principles for cinematic presentation work

User-authored directives under `.agents/directives/` take precedence over tool-local config on conflict.

## Human Documentation

Human-readable project documentation should live in `README.md` for setup and usage, or under `Docs/` if durable architecture, decisions, workflow, or asset records are added later.

Common documents:

- `README.md` - project overview, setup, usage, controls, and repository layout
- `Docs/architecture.md` - optional durable architecture notes and implementation reasoning
- `Docs/decisions.md` - optional important decisions and tradeoffs
- `Docs/workflow.md` - optional human-readable branch, commit, and release guidance
- `Docs/large-assets.md` - optional assets kept out of normal source control

## File Locations

| Kind | Location | Tracked? | Notes |
| --- | --- | --- | --- |
| Canonical agent manifest | `AGENTS.md` | Yes | Root entrypoint for agents |
| AI directives | `.agents/directives/` | Yes | User-authored canonical directives |
| Optional local skills | `.agents/skills/` | Optional | Project-owned reusable skills, such as the included `ship` workflow |
| Reusable prompt templates | `.agents/prompts/` | Optional | Shared prompt text |
| Prompt reference assets | `.agents/prompt-assets/` | No by default | Images or other large prompt references |
| Agent working notes | `.agents/work/` | No | Scratch notes for complex tasks |
| Session manifests | `.agents/work/active-sessions/*.md` | No | Per-session edit intent |
| Human project docs | `README.md`, `Docs/` | Yes | Human-facing documentation |
| Canonical deck spec | `configs/deck.spec.json` | Yes | Main slide content contract |
| Canonical storyboard | `configs/storyboard.json` | Yes | Main motion and timing contract |
| Project settings | `configs/projects/*.settings.md` | No | Local project artifact: audience, tone, goal, duration, constraints, style, and output preferences |
| Project content | `content/projects/*.md` | Local by default | Actual talk material for personal/project decks |
| Runtime source | `src/theme.css`, `src/runtime.js` | Yes | Presentation visual system and browser runtime |
| Generator scripts | `scripts/*.mjs`, `scripts/lib/*.mjs` | Yes | Validation, project intake, build, and report tooling |
| Project artifacts archive | `astra-deck-projects-*.zip` | No | Transfer package for local project files |
| Build output | `dist/` | No | Generated HTML decks and QA reports |

Avoid creating miscellaneous root-level `.md` files. Prefer `README.md` or `Docs/` unless a root document is conventional for the repository.

## Repository Expectations

Track project-authored source, config, docs, tests, scripts, directives, and agent manifests.

Do not intentionally commit generated, dependency, cache, build output, IDE state, local runtime output, or agent scratch files such as:

- `node_modules/`
- `dist/`
- `configs/draft.from-foundation.json`
- `.omx/`
- `.agents/work/`
- `.agents/prompt-assets/`
- `.env`, `.env.*`
- package manager debug logs
- OS/editor noise such as `.DS_Store` and `Thumbs.db`
- personal project artifacts such as `configs/projects/`, `content/projects/`, and `public/assets/memes/`
- project transfer archives such as `astra-deck-projects-*.zip`
- local large assets such as `public/assets/memes/`

Project-specific settings under `configs/projects/*.settings.md` are local-only artifacts and must stay ignored.

## Tool-Specific Entry Points

No separate tool redirect file is required right now. If a tool requires its own root file later, keep it as a thin redirect to this manifest and store tool-local settings only in that tool's config file.
