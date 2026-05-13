#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

type TimerState = {
  minutes: number;
  startedAt: string;
};

type StatsState = {
  totalMinutes: number;
};

function getStudyCliHome(): string {
  return process.env.STUDY_CLI_HOME ?? join(process.cwd(), '.study-cli');
}

function getNotesDirectory(): string {
  return join(getStudyCliHome(), 'notes');
}

function getTimerPath(): string {
  return join(getStudyCliHome(), 'timer.json');
}

function getStatsPath(): string {
  return join(getStudyCliHome(), 'stats.json');
}

function ensureStudyCliHome(): void {
  mkdirSync(getStudyCliHome(), { recursive: true });
}

function printHelp(): void {
  console.log(`study-cli

Commands:
  note    Manage study notes
  timer   Manage study timers
  stats   Show study statistics`);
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
  const notePath = join(getNotesDirectory(), `${noteName}.md`);

  if (!existsSync(notePath)) {
    printError(`Note not found: ${noteName}`);
    return;
  }

  const editor = process.env.EDITOR || 'vim';
  const result = spawnSync(editor, [notePath], { stdio: 'inherit' });

  if (result.status !== 0) {
    printError(`Editor failed: ${editor}`);
    return;
  }

  console.log(`Modified note: ${noteName}`);
}

function readStats(): StatsState {
  const statsPath = getStatsPath();

  if (!existsSync(statsPath)) {
    return { totalMinutes: 0 };
  }

  return JSON.parse(readFileSync(statsPath, 'utf8')) as StatsState;
}

function writeStats(stats: StatsState): void {
  ensureStudyCliHome();
  writeFileSync(getStatsPath(), `${JSON.stringify(stats, null, 2)}\n`);
}

function readTimer(): TimerState | null {
  const timerPath = getTimerPath();

  if (!existsSync(timerPath)) {
    return null;
  }

  return JSON.parse(readFileSync(timerPath, 'utf8')) as TimerState;
}

function startTimer(args: string[]): void {
  const minutesOptionIndex = args.indexOf('--minutes');
  const minutesValue = minutesOptionIndex === -1 ? undefined : args[minutesOptionIndex + 1];
  const minutes = Number(minutesValue);

  if (!minutesValue || !Number.isInteger(minutes) || minutes <= 0) {
    printError('Missing timer minutes');
    return;
  }

  const timer: TimerState = {
    minutes,
    startedAt: new Date().toISOString(),
  };

  ensureStudyCliHome();
  writeFileSync(getTimerPath(), `${JSON.stringify(timer, null, 2)}\n`);
  console.log(`Started timer: ${minutes} minute(s)`);
}

function stopTimer(): void {
  const timer = readTimer();

  if (!timer) {
    printError('No active timer');
    return;
  }

  const stats = readStats();
  writeStats({ totalMinutes: stats.totalMinutes + timer.minutes });
  unlinkSync(getTimerPath());
  console.log(`Stopped timer: ${timer.minutes} minute(s)`);
}

function printTimerStatus(): void {
  const timer = readTimer();

  if (!timer) {
    console.log('No active timer');
    return;
  }

  console.log(`Timer running: ${timer.minutes} minute(s)`);
}

function printStats(): void {
  const stats = readStats();
  console.log(`Total study time: ${stats.totalMinutes} minute(s)`);
}

const [, , command, subcommand, noteName, ...args] = process.argv;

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
} else if (command === 'note' && subcommand === 'modify') {
  printError('Missing note name');
} else if (command === 'timer' && subcommand === 'start') {
  startTimer([noteName, ...args].filter((arg): arg is string => Boolean(arg)));
} else if (command === 'timer' && subcommand === 'stop') {
  stopTimer();
} else if (command === 'timer' && subcommand === 'status') {
  printTimerStatus();
} else if (command === 'stats') {
  printStats();
} else {
  printHelp();
}
