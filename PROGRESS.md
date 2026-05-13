# Study-CLI Progress

## 2026-05-13

- Read `Study CLI.md` and selected the smallest Phase 1 increment: create a CLI entry that shows help when no command is provided.
- Added a Node built-in test for the expected help behavior before implementing the CLI entry.
- Confirmed the test failed first because the CLI entry did not exist.
- Implemented `src/index.ts` with minimal help output.
- Confirmed `npm test` passes.
- Added the next minimal Phase 1 behavior: `study-cli note list`.
- Wrote the failing `note list` test first, confirmed it failed because the command still printed help, then implemented minimal argument parsing.
- Confirmed `npm test` passes with 2 tests.
- Created `README.md` with current commands, planned commands, development instructions, and the project goal.
- Confirmed `npm test` still passes after the documentation update.
- Created `AGENTS.md` as a concise contributor guide covering structure, commands, style, testing, PR expectations, and agent workflow.
- Confirmed `npm test` still passes after adding the contributor guide.
- Added the next minimal Phase 1 behavior: `study-cli note add "TypeScript Basics"`.
- Wrote the failing `note add` test first, confirmed it failed because the command still printed help, then implemented minimal note-name parsing and acknowledgement output.
- Updated `README.md` to include the current `note add` command.
- Confirmed `npm test` passes with 3 tests.
- Added note persistence as the next minimal complement: `note add` now writes a markdown file under the notes storage directory.
- Added isolated CLI tests using `STUDY_CLI_HOME` so note storage does not pollute the project directory.
- Added stored-note listing as the second minimal complement: `note list` now reads markdown files and prints note names.
- Updated `README.md` to document local note storage and the `STUDY_CLI_HOME` override.
- Confirmed `npm test` passes with 5 tests.
- Updated `README.md` with requirements, dependency installation, direct CLI startup, optional `npm link` usage, storage location, and development commands.
- Confirmed `npm test` still passes with 5 tests.
- Added a missing-name error for `study-cli note add`, returning exit status 1 and printing `Missing note name`.
- Added `study-cli note delete "TypeScript Basics"` to remove the stored markdown note file.
- Updated `README.md` to document the delete command and missing-name behavior.
- Confirmed `npm test` passes with 7 tests.
- Added a missing-name error for `study-cli note delete`, returning exit status 1 and printing `Missing note name`.
- Added a clear not-found error for deleting a missing note: `Note not found: <name>`.
- Updated `README.md` to document delete error behavior.
- Confirmed `npm test` passes with 9 tests.
