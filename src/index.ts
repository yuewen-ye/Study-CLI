#!/usr/bin/env node

import { existsSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function getNotesDirectory(): string {
  const studyCliHome = process.env.STUDY_CLI_HOME ?? join(process.cwd(), '.study-cli');
  return join(studyCliHome, 'notes');
}

function printHelp(): void {
  console.log(`study-cli

Commands:
  note    Manage study notes`);
}

function printError(message: string): void {
  console.error(message);
  process.exitCode = 1;
}

function listNotes(): void {
  const notesDirectory = getNotesDirectory();

  if (!existsSync(notesDirectory)) {
    console.log('No notes found');
    return;
  }

  const noteNames = readdirSync(notesDirectory)
    .filter((fileName) => fileName.endsWith('.md'))
    .map((fileName) => fileName.slice(0, -3))
    .sort();

  if (noteNames.length === 0) {
    console.log('No notes found');
    return;
  }

  console.log(noteNames.join('\n'));
}

function addNote(noteName: string): void {
  const notesDirectory = getNotesDirectory();
  mkdirSync(notesDirectory, { recursive: true });
  writeFileSync(join(notesDirectory, `${noteName}.md`), `# ${noteName}\n`);
  console.log(`Added note: ${noteName}`);
}

function deleteNote(noteName: string): void {
  const notePath = join(getNotesDirectory(), `${noteName}.md`);

  if (!existsSync(notePath)) {
    printError(`Note not found: ${noteName}`);
    return;
  }

  unlinkSync(notePath);
  console.log(`Deleted note: ${noteName}`);
}

function modifyNote(noteName: string): void {
  console.log(`Modified note: ${noteName}`);
}

const [, , command, subcommand, noteName] = process.argv;

if (command === 'note' && subcommand === 'list') {
  listNotes();
} else if (command === 'note' && subcommand === 'add' && noteName) {
  addNote(noteName);
} else if (command === 'note' && subcommand === 'add') {
  printError('Missing note name');
} else if (command === 'note' && subcommand === 'delete' && noteName) {
  deleteNote(noteName);
} else if (command === 'note' && subcommand === 'delete') {
  printError('Missing note name');
} else if (command === 'note' && subcommand === 'modify' && noteName) {
  modifyNote(noteName);
} else {
  printHelp();
}
