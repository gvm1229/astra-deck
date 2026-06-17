# 08. Tools Directive for AI Agents

This directive governs local tools, MCP connectors, browser/editor automation, and fallback behavior.

## Tool Selection

- Prefer repository-local scripts, package manager commands, and documented tooling over ad hoc commands.
- Use specialized tools when they provide more accurate state than filesystem inspection.
- Use read-only tools first when exploring unfamiliar state.
- Use modifying tools only when the user asks for changes or the task clearly requires them.
- Prefer official SDKs, CLIs, and APIs over brittle UI automation when available.

## Common Tool Categories

Use the relevant configured tools for:

- Source search and navigation.
- Tests, type checks, linting, formatting, builds, and package scripts.
- Browser inspection and screenshots for web UI verification.
- Design tool inspection for UI, components, tokens, and handoff specs.
- Issue tracker and docs connectors for requirements and project knowledge.
- Database or cloud CLIs for read-only inspection, with care around production.
- Editor or IDE automation for platform-specific projects.

## First Checks

Before relying on a tool, check:

- The tool is installed or configured.
- The tool is connected to the intended project, workspace, environment, or account.
- The command will operate on the expected path, branch, database, service, or target.
- The operation is read-only unless a write is intended and approved.

## Failure Recovery

If a tool fails:

1. Read the error.
2. Check configuration, current directory, credentials, service status, and expected runtime.
3. Retry only with a changed input or a narrower query.
4. Use a documented fallback if available.
5. Report exactly which check failed if blocked.

## Modifying External State

Ask before destructive or broad operations:

- Deleting, moving, renaming, or bulk editing assets.
- Running cleanup scripts.
- Deploying, publishing, sending, or billing.
- Writing production data.
- Reimporting, regenerating, or overwriting binary artifacts.

After modifying external state, verify with a separate read-only check.
