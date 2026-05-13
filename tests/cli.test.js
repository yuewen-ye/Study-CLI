import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function createTestHome() {
  return mkdtempSync(join(tmpdir(), 'study-cli-'));
}

function runCli(args, studyCliHome = createTestHome()) {
  return spawnSync(process.execPath, ['src/index.ts', ...args], {
    encoding: 'utf8',
    env: {
      ...process.env,
      STUDY_CLI_HOME: studyCliHome,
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
