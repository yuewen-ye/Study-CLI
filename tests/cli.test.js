import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function createTestHome() {
  return mkdtempSync(join(tmpdir(), 'study-cli-'));
}

function runCli(args, studyCliHome = createTestHome(), env = {}) {
  return spawnSync(process.execPath, ['src/index.ts', ...args], {
    encoding: 'utf8',
    env: {
      ...process.env,
      STUDY_CLI_HOME: studyCliHome,
      ...env,
    },
  });
}

test('prints help when no command is provided', () => {
  const result = runCli([]);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /study-cli/);
  assert.match(result.stdout, /Commands:/);
  assert.match(result.stdout, /note/);
});

test('lists notes when the note list command is provided', () => {
  const result = runCli(['note', 'list']);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /No notes found/);
});

test('adds a note when the note add command is provided with a name', () => {
  const result = runCli(['note', 'add', 'TypeScript Basics']);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Added note: TypeScript Basics/);
});

test('prints an error when note add is missing a name', () => {
  const result = runCli(['note', 'add']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing note name/);
});

test('stores an added note as a markdown file', () => {
  const studyCliHome = createTestHome();
  const result = runCli(['note', 'add', 'TypeScript Basics'], studyCliHome);
  const notePath = join(studyCliHome, 'notes', 'TypeScript Basics.md');

  assert.equal(result.status, 0);
  assert.equal(existsSync(notePath), true);
  assert.equal(readFileSync(notePath, 'utf8'), '# TypeScript Basics\n');
});

test('lists stored notes by name', () => {
  const studyCliHome = createTestHome();
  runCli(['note', 'add', 'TypeScript Basics'], studyCliHome);
  const result = runCli(['note', 'list'], studyCliHome);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /TypeScript Basics/);
});

test('deletes a stored note by name', () => {
  const studyCliHome = createTestHome();
  runCli(['note', 'add', 'TypeScript Basics'], studyCliHome);
  const notePath = join(studyCliHome, 'notes', 'TypeScript Basics.md');
  const result = runCli(['note', 'delete', 'TypeScript Basics'], studyCliHome);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Deleted note: TypeScript Basics/);
  assert.equal(existsSync(notePath), false);
});

test('prints an error when note delete is missing a name', () => {
  const result = runCli(['note', 'delete']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing note name/);
});

test('prints an error when deleting a note that does not exist', () => {
  const result = runCli(['note', 'delete', 'Missing Note']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Note not found: Missing Note/);
});

test('opens an editor to modify a stored note by name', () => {
  const studyCliHome = createTestHome();
  runCli(['note', 'add', 'TypeScript Basics'], studyCliHome);
  const notePath = join(studyCliHome, 'notes', 'TypeScript Basics.md');
  const editorPath = join(studyCliHome, 'editor.mjs');
  writeFileSync(
    editorPath,
    `#!/usr/bin/env node
import { writeFileSync } from 'node:fs';

writeFileSync(process.argv[2], '# TypeScript Basics\\n\\nEdited from editor.\\n');
`,
  );
  chmodSync(editorPath, 0o755);
  const result = runCli(['note', 'modify', 'TypeScript Basics'], studyCliHome, {
    EDITOR: editorPath,
  });

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Modified note: TypeScript Basics/);
  assert.equal(readFileSync(notePath, 'utf8'), '# TypeScript Basics\n\nEdited from editor.\n');
});

test('uses vim when EDITOR is not configured', () => {
  const studyCliHome = createTestHome();
  runCli(['note', 'add', 'TypeScript Basics'], studyCliHome);
  const notePath = join(studyCliHome, 'notes', 'TypeScript Basics.md');
  const vimPath = join(studyCliHome, 'vim');
  writeFileSync(
    vimPath,
    `#!/usr/bin/env node
import { writeFileSync } from 'node:fs';

writeFileSync(process.argv[2], '# TypeScript Basics\\n\\nEdited from vim.\\n');
`,
  );
  chmodSync(vimPath, 0o755);
  const result = runCli(['note', 'modify', 'TypeScript Basics'], studyCliHome, {
    EDITOR: '',
    PATH: `${studyCliHome}:${process.env.PATH}`,
  });

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Modified note: TypeScript Basics/);
  assert.equal(readFileSync(notePath, 'utf8'), '# TypeScript Basics\n\nEdited from vim.\n');
});

test('prints an error when note modify is missing a name', () => {
  const result = runCli(['note', 'modify']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing note name/);
});

test('starts a timer with minutes', () => {
  const studyCliHome = createTestHome();
  const result = runCli(['timer', 'start', '--minutes', '25'], studyCliHome);
  const timerPath = join(studyCliHome, 'timer.json');
  const timer = JSON.parse(readFileSync(timerPath, 'utf8'));

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Started timer: 25 minute\(s\)/);
  assert.equal(timer.minutes, 25);
});

test('prints an error when timer start is missing minutes', () => {
  const result = runCli(['timer', 'start']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing timer minutes/);
});

test('shows no active timer status', () => {
  const result = runCli(['timer', 'status']);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /No active timer/);
});

test('shows active timer status', () => {
  const studyCliHome = createTestHome();
  runCli(['timer', 'start', '--minutes', '25'], studyCliHome);
  const result = runCli(['timer', 'status'], studyCliHome);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Timer running: 25 minute\(s\)/);
});

test('stops an active timer and records study time', () => {
  const studyCliHome = createTestHome();
  runCli(['timer', 'start', '--minutes', '25'], studyCliHome);
  const result = runCli(['timer', 'stop'], studyCliHome);
  const statsPath = join(studyCliHome, 'stats.json');
  const stats = JSON.parse(readFileSync(statsPath, 'utf8'));

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Stopped timer: 25 minute\(s\)/);
  assert.equal(stats.totalMinutes, 25);
});

test('prints an error when stopping without an active timer', () => {
  const result = runCli(['timer', 'stop']);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /No active timer/);
});

test('shows total study time', () => {
  const studyCliHome = createTestHome();
  runCli(['timer', 'start', '--minutes', '25'], studyCliHome);
  runCli(['timer', 'stop'], studyCliHome);
  const result = runCli(['stats'], studyCliHome);

  assert.equal(result.status, 0);
  assert.match(result.stdout, /Total study time: 25 minute\(s\)/);
});
