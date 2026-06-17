# 12. Astra Deck Directive for AI Agents

This directive contains the project-specific presentation rules that were formerly kept in the original root agent instructions and root deck directives.

## Language and Tone

- Answer users in Korean by default.
- Use another language only when the user explicitly requests it.
- If a prior response was in another language and the user asks to comply with this directive, restate the relevant answer in Korean.
- Presentation decks for this workspace must be written in Korean unless the user explicitly asks for another language.

Use this tone for user-facing Korean presentation copy and UI copy:

- Friendly polite Korean: prefer `~했어요`, `~하세요`, `~할까요?`.
- Avoid overly formal endings such as `되었습니다`, `합니다`, `하십시오` unless the user requests a formal report style.
- If describing errors, include the next action: `파일이 사용 중이라 이동할 수 없어요. 에디터를 닫고 다시 시도하세요.`
- Button labels should be verb-like and short: `받아오기`, `올리기`, `임시 보관`, `앱에서 비교`.
- Use emoji only as functional identifiers, not decoration.
- Translate technical terms into clear Korean where possible:
  - stash -> 임시 보관
  - pull -> 받아오기
  - conflict -> 겹침/충돌
  - build -> 빌드
  - render -> 그리기/렌더링
  - spec -> 설계 문서 or 스펙, depending on context

## Prime Directive

Astra Deck creates cinematic HTML presentations from:

1. `content/foundation.md`
2. structured prompt notes under `content/prompts/`
3. project content under `content/projects/`
4. or a full AI conversation with no foundation file

The default output must be premium, polished, animation-rich, web-native, and suitable for an Apple-like keynote. Do not create generic bullet-heavy slides unless the user explicitly asks for that style.

## Canonical Pipeline

For every deck request, follow this order:

1. Understand audience, goal, duration, and emotional arc.
2. Convert raw content into `configs/deck.spec.json`, or `configs/projects/<project-slug>.deck.json` for project decks.
3. Convert narrative beats into `configs/storyboard.json`, or `configs/projects/<project-slug>.storyboard.json` for project decks.
4. Select visual system and animation vocabulary.
5. Render through `scripts/generate-deck.mjs` or `scripts/build-projects.mjs`.
6. Run `npm run validate` and `npm run build` for the main deck. For project decks, also run `npm run validate:projects` and `npm run build:projects`.
7. Inspect `dist/index.html` or summarize exactly how to open it.

## Source-of-Truth Rules

- `configs/deck.spec.json` is the canonical main slide content contract.
- `configs/storyboard.json` is the canonical main motion and timing contract.
- `configs/projects/*.deck.json` and `configs/projects/*.storyboard.json` are project-specific generated deck contracts.
- `content/foundation.md` is source material, not final truth.
- Project-specific presentation settings must live under `configs/projects/`.
- Project-specific actual presentation content must live under `content/projects/`.
- All project-specific artifacts under `configs/projects/`, `content/projects/`, and project media folders are local-only and must stay ignored by Git.
- Do not mix project settings and content in the same document.
- `src/theme.css` and `src/runtime.js` are the presentation runtime.
- `.agents/directives/*.md` are the mandatory sub-directives for AI agents.

## Project Document Separation

When creating a new presentation project, use this structure:

```txt
configs/projects/<project-slug>.settings.md
content/projects/<project-slug>.md
```

Rules:

- Settings documents define audience, tone, goal, duration, constraints, style, and output preferences.
- Content documents define the actual talk material, story, sections, examples, arguments, and source notes.
- AI agents must read both files, but must not place actual talk content inside settings files.
- AI agents must not place rendering/system configuration inside content files.

## Deck Planner Responsibilities

Convert raw Markdown or conversation into a narrative deck plan.

Produce:

- audience
- goal
- emotional arc
- slide list
- one core message per slide
- suggested visual metaphor
- estimated speaking time

Rules:

- Do not write final HTML during planning.
- Do not design low-level animation timings during planning.
- Avoid dumping every source paragraph into slides.
- Compress, sequence, and dramatize.

Default narrative arc:

1. Hook: make the promise undeniable.
2. Tension: show why current tools are not enough.
3. Reframe: introduce the new principle.
4. Mechanism: reveal how the system works.
5. Proof: show concrete workflow or output.
6. Invitation: make the next action obvious.

## Visual Direction

Translate the narrative plan into visual language.

Decide:

- theme
- color palette
- typography scale
- spacing rhythm
- visual motifs
- slide composition
- light/dark mode behavior if needed

Default aesthetic:

- Premium, minimal, cinematic, Apple-like.
- Use darkness, glow, depth, and restraint.
- Let one hero object dominate each major slide.
- Prefer fewer, stronger scenes over many weak slides.
- Use space, scale, contrast, rhythm, and restraint.
- Prefer cinematic compositions: hero object, light bloom, depth layers, progressive reveal, camera-like transitions.

Avoid:

- dense dashboards
- random icon grids
- noisy gradients
- centered bullet lists on every slide
- tiny text
- weak contrast
- stock-template aesthetics
- rainbow gradients
- irrelevant motion

## Animation Direction

Define motion as a storyboard, not decoration.

For each slide specify:

- entrance animation
- intra-slide beats/fragments
- transition out
- duration
- easing
- reduced-motion fallback

Recommended motion vocabulary:

- `aura-rise`
- `stagger-up`
- `camera-push`
- `luminous-split`
- `pipeline-flow`
- `constellation-form`
- `quiet-fade`

Motion philosophy:

- Motion must clarify the narrative.
- Prefer reveal, stagger, scale, parallax, morph-like transform, camera push, progressive focus, and constellation/network formation.
- Avoid arbitrary bouncing, excessive rotation, distracting loops, and essential information conveyed only through motion.
- If an animation does not improve comprehension or emotional rhythm, remove it.
- Always support `prefers-reduced-motion`.

## HTML Rendering

Implement the presentation through the existing static generator/runtime.

Rules:

- Prefer editing `configs/deck.spec.json` and `configs/storyboard.json` before changing runtime code.
- Keep generated output deterministic.
- Do not add external CDNs without explicit user approval.
- Preserve keyboard navigation and speaker notes.
- Preserve reduced-motion behavior.
- Keep 16:9 responsive stage behavior.

Build command:

```bash
npm run build
```

## QA Review

Review presentation output for narrative, visual, technical, and accessibility quality.

Required checks:

- `npm run validate` passes.
- `npm run build` passes.
- `dist/index.html` exists.
- Slide ids are unique.
- Every slide has storyboard coverage.
- Motion presets are known.
- Reduced-motion CSS exists.
- Keyboard navigation exists.
- Speaker notes exist for presenter context.

Qualitative checks:

- Does the deck feel cinematic rather than templated?
- Does each slide have one strong idea?
- Does motion support meaning?
- Is text readable from a distance?
- Are there obvious next steps?
