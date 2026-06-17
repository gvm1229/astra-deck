# 04. Reference Sources Directive for AI Agents

This directive governs use of official documentation, reference projects, examples, and external sources.

## Source Priority

Use references in this order unless the user says otherwise:

1. User instructions in the current conversation.
2. This repository's code, tests, config, docs, and directives.
3. Local examples from the same module, feature area, or design system.
4. Approved project reference repositories or examples.
5. Installed package source, SDK source, type declarations, or generated docs.
6. Official framework, platform, vendor, or standards documentation.
7. High-quality community examples only when official or local sources are insufficient.

Clearly distinguish verified local facts from examples, assumptions, and external guidance.

## Approved References

Maintain project-specific references here when needed:

- Foundation source material: `content/foundation.md`
- Prompt examples: `content/prompts/`
- Project settings: `configs/projects/*.settings.md`
- Project content: `content/projects/*.md`
- Apple-like design principles: `.agents/directives/13-apple-design-principles.md`

If no approved reference exists, rely on local project evidence and official documentation.

## Path and URL Resolution

- Prefer environment variables or documented config over hardcoded machine-local paths.
- If a reference path is machine-local, document how to resolve it rather than depending on one absolute path.
- Use the first configured path or URL that exists and matches the expected project or document.
- Do not edit external reference projects or documents unless the user explicitly asks.

## When To Consult References

Consult references when:

- The repository has no established pattern for the requested change.
- The user asks for precedent, best practice, comparison, or compatibility.
- A framework, SDK, file format, protocol, or platform behavior is uncertain.
- A version-sensitive API may have changed.
- The task involves security, data loss risk, payment, authentication, deployment, or production operations.

## Usage Rules

- Read the smallest relevant file or page set before broad searches.
- Adapt patterns to this repository instead of copying architecture blindly.
- Do not import unrelated dependencies, plugins, services, naming conventions, or directory structures only because they appear in a reference.
- When a decision materially depends on a reference, cite or mention the file, page, package, or official doc used.
