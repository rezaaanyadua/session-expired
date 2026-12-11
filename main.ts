// Your Session Has Expired: The One-Line Version That Hurts (make.fun).
//
// This program writes one line to entry.txt in the output
// directory: the grader's /output, or MAKEFUN_OUTPUT_DIR when set (locally:
// mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts).
//
// The line is a plain string literal below: no network, no files read,
// nothing outside this repository. Before writing, the program refuses to
// run if the line would fail the gate (empty, or over 199 characters).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The idea: the session didn't just time out, it ghosted you mid-sentence
// and took your unsaved work with it — and the sting lands on the last
// words, the part you were proud of, which is the part that hurts most
// to retype from memory.
const SENTENCE =
    'Your session has expired, please log in again. It left without a word and took your unsaved work with it — all of it, including the part you were proud of.';

const MAX_CHARS = 199;

// The bounty judges one line: a newline inside the sentence would split
// the notice in two, so refuse it the same way as an empty or over-long one.
if (SENTENCE.includes('\n') || SENTENCE.includes('\r')) {
    process.stderr.write(
        'session-expired: the sentence must be a single line, no line breaks allowed\n',
    );
    process.exit(1);
}

if (SENTENCE.trim().length === 0 || SENTENCE.length > MAX_CHARS) {
    process.stderr.write(
        'session-expired: the line is ' + SENTENCE.length + ' characters, the gate allows 1 to ' + MAX_CHARS + '\n',
    );
    process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, 'entry.txt');
writeFileSync(entryPath, SENTENCE, 'utf8');
// Read the file back and confirm what landed on disk is byte-for-byte the
// line above: a partial write or a stray newline would hand the judge a
// different text, so refuse to report success unless it matches exactly.
const written = readFileSync(entryPath, 'utf8');
if (written !== SENTENCE) {
    process.stderr.write(
        'session-expired: read-back mismatch: entry.txt does not match the line\n',
    );
    process.exit(1);
}
process.stdout.write(
    'session-expired: wrote ' + SENTENCE.length + ' characters to ' + entryPath + '\n',
);
