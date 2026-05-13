# Repository Guidelines

## Project Structure & Module Organization

This repository is a small TypeScript CLI learning project.

- `src/index.ts`: CLI entry point and command dispatch.
- `tests/cli.test.js`: Node built-in tests for CLI behavior.
- `package.json`: package metadata, binary entry, and npm scripts.
- `README.md`: user-facing project overview and current usage.
- `PROGRESS.md`: development log for completed increments.
- `Study CLI.md`: original product brief and phased plan.

Future source modules should follow the planned structure from the brief, such as `src/commands/`, `src/services/`, `src/storage/`, and `src/utils/`.

## Build, Test, and Development Commands

Run the test suite:

```bash
npm test
```

This runs `node --test` against the repository tests.

Run the current CLI directly:

```bash
node src/index.ts
node src/index.ts note list
```

There is no build step yet. Keep new commands runnable through the current Node-based workflow unless the project explicitly adds a TypeScript build tool.

## Coding Style & Naming Conventions

Use TypeScript for source files under `src/`. Keep functions small and command behavior explicit. Prefer clear names such as `printHelp`, `listNotes`, `noteService`, or `timerService`.

Use two-space indentation in Markdown examples and TypeScript blocks when adding new code. Keep files ASCII unless the existing file clearly requires other characters.

No formatter or linter is configured yet. Avoid introducing unrelated style churn.

## Testing Guidelines

Tests use Node’s built-in test runner with `node:test` and `node:assert/strict`.

Add one focused test per new behavior. For CLI behavior, spawn the CLI with `process.execPath` and assert exit status plus stdout/stderr output. Example:

```js
spawnSync(process.execPath, ['src/index.ts', 'note', 'list'])
```

Follow test-driven development for code changes: write a failing test first, confirm it fails for the expected reason, then implement the smallest passing change.

## Commit & Pull Request Guidelines

This directory currently has no Git history, so no existing commit convention is available. Use short, imperative commit messages when Git is initialized, for example `Add note list command`.

Pull requests should include a brief description, test results such as `npm test`, and any user-visible CLI output changes.

## Agent-Specific Instructions

This project is developed in small learning increments. After each completed implementation step, update `PROGRESS.md` with what changed and how it was verified.
