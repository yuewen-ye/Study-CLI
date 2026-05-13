# study-cli

`study-cli` is a small command-line learning project for managing study notes, timers, and study statistics.

The project is currently in Phase 1: building a basic CLI and a simple note system one small increment at a time.

## Requirements

- Node.js with built-in TypeScript execution support
- npm

## Install Dependencies

Install project dependencies from the repository root:

```bash
npm install
```

This project currently uses Node's built-in modules only, so installation is mainly for normal npm project setup.

## Start the CLI

Run the CLI directly during development:

Show help:

```bash
node src/index.ts
```

List notes:

```bash
node src/index.ts note list
```

Add a note:

```bash
node src/index.ts note add "TypeScript Basics"
```

Delete a note:

```bash
node src/index.ts note delete "TypeScript Basics"
```

If `note add` or `note delete` is missing a name, the CLI exits with an error:

```bash
node src/index.ts note add
node src/index.ts note delete
```

Deleting a note that does not exist also returns a clear error instead of a stack trace.

You can also link the package locally to use the `study-cli` command:

```bash
npm link
study-cli
study-cli note add "TypeScript Basics"
study-cli note list
study-cli note delete "TypeScript Basics"
```

## Data Storage

Notes are stored as markdown files under `.study-cli/notes` by default. Tests can override this location with the `STUDY_CLI_HOME` environment variable.

Example:

```bash
STUDY_CLI_HOME=/tmp/study-cli-demo node src/index.ts note add "TypeScript Basics"
```

## Development Commands

Run tests:

```bash
npm test
```

There is no build command yet. The CLI is currently run directly with Node.

## Planned Commands

```bash
study-cli note add "TypeScript Basics"
study-cli note modify "TypeScript Basics"
study-cli note list
study-cli note delete "TypeScript Basics"
study-cli timer start --minutes 25
study-cli timer stop
study-cli timer status
study-cli stats
```

## Project Goal

The goal is to learn CLI application development with TypeScript and Node.js by gradually implementing:

- command parsing
- local note storage
- timer behavior
- reminder output
- study time tracking
