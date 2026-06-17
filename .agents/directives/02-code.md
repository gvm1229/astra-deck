# 02. Code Directive for AI Agents

This directive applies to implementation work across languages, frameworks, and platforms.

## Coding Rules

- Prefer the minimum code that solves the requested problem clearly.
- Avoid over-engineering, speculative extension points, and broad rewrites.
- Match existing code style, naming, formatting, module boundaries, and framework conventions.
- Use existing helpers, services, abstractions, and design-system components before creating new ones.
- Remove newly-unused imports, variables, functions, files, and dependencies introduced by your change.
- Mention pre-existing dead code when relevant, but do not delete it unless asked.
- Use early returns or guard clauses when they make error handling clearer.
- Add comments only where they explain non-obvious intent, constraints, or domain rules.

## Framework and Platform Boundaries

- Do not assume a framework, SDK, package, runtime, cloud provider, game engine, UI library, or architecture unless it is present in the project or explicitly requested.
- Before using an unfamiliar or version-sensitive API, inspect local project usage and official documentation.
- Keep platform-specific code isolated behind established project boundaries when possible.
- For UI work, follow the existing design system and interaction patterns.
- For backend work, preserve existing API contracts, validation rules, auth boundaries, and data ownership.
- For desktop, mobile, game, embedded, or OS-specific work, respect the platform's lifecycle, threading, packaging, and permission model.

## Dependencies

- Prefer existing dependencies already used by the project.
- Add a dependency only when it meaningfully reduces risk or complexity.
- Before adding a dependency, check license, maintenance status, package size, runtime impact, security posture, and compatibility with the current stack.
- Update lockfiles only when dependency changes require it.
- Do not run global installs or change system-wide toolchains unless the user explicitly asks.

## Source Verification

- For project-specific behavior, inspect this repository first.
- For third-party API behavior that is uncertain, prefer official docs or local installed source over memory.
- Do not invent unavailable classes, functions, modules, schema fields, event names, or config keys.
- If a symbol or API cannot be found locally or in official references, ask for the missing context before implementing against it.

## Testing and Checks

- Choose verification proportional to risk.
- Run focused tests, linters, type checks, format checks, build checks, or smoke checks when they are available and appropriate.
- Do not run expensive full builds, deployments, destructive migrations, or long end-to-end suites unless the user asks or the repository policy allows it.
- If a necessary verification step cannot run locally, explain the exact command or manual action the user should run.

## Comments and Documentation in Code

When adding or modifying comments in code:

- Use Korean comments unless the surrounding codebase clearly uses English comments.
- Keep comments minimal and literal about variable/function names.
- Prefer single-line `//` comments.
- Avoid multi-line comment blocks for ordinary explanations.
- Do not add comments that merely say code was moved, deprecated, or removed; remove obsolete code instead.
- Avoid polite or long sentence endings in Korean comments.
- Do not end Korean comments with punctuation.

Good examples:

```cpp
// 입력 방향 계산
// 상호작용 대상 검증
// 협동 액션 시작
```

Bad examples:

```cpp
// 입력 방향을 계산합니다.
// TODO: deprecated, logic moved elsewhere.
/* 협동 액션을 처리하는 복잡한 로직입니다. */
```
