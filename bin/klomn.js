#!/usr/bin/env node
// Klomn CLI — REPL, script runner and -c one-liners.
//   klomn                start the REPL
//   klomn script.py      run a file
//   klomn -c "code"      run a snippet
//   klomn --help / --version
import { readFileSync, readSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Interpreter, VERSION } from '../index.js';
import { KlomnError } from '../lib/errors.js';

const HELP = `Klomn ${VERSION} — Python subset interpreter

Usage:
  klomn                 start the interactive REPL
  klomn <script.py>     run a Klomn/Python-subset script
  klomn -c "<code>"     run a snippet
  klomn --help          show this help
  klomn --version       show version

REPL: multiline blocks (def/if/for/try/...) continue with "..." prompts.
      Type exit() or Ctrl-D to leave.
`;

function formatError(error) {
  if (error instanceof KlomnError) {
    const line = error.line != null ? `, line ${error.line}` : '';
    return `Traceback (most recent call last):\n  File "<klomn>"${line}\n${error.typeName}: ${error.message}`;
  }
  return `Klomn internal error: ${error.stack ?? error}`;
}

// Synchronous stdin line reader so input() works inside scripts.
function makeStdinInput() {
  let buffer = '';
  let eof = false;
  const chunk = Buffer.alloc(4096);
  return () => {
    for (;;) {
      const newline = buffer.indexOf('\n');
      if (newline !== -1) {
        const line = buffer.slice(0, newline);
        buffer = buffer.slice(newline + 1);
        return line;
      }
      if (eof) {
        if (buffer.length) {
          const line = buffer;
          buffer = '';
          return line;
        }
        return null;
      }
      let bytes;
      try {
        bytes = readSync(0, chunk, 0, chunk.length, null);
      } catch {
        bytes = 0;
      }
      if (bytes === 0) eof = true;
      else buffer += chunk.toString('utf8', 0, bytes);
    }
  };
}

function makeInterpreter() {
  return new Interpreter({
    stdout: (text) => process.stdout.write(text),
    input: makeStdinInput(),
  });
}

function runSource(source, interp) {
  try {
    interp.run(source);
    return 0;
  } catch (error) {
    console.error(formatError(error));
    return 1;
  }
}

// Heuristic: does this REPL buffer need more lines?
function isIncomplete(source) {
  const lines = source.split('\n').filter((l) => l.trim() !== '');
  if (lines.length === 0) return false;
  let depth = 0;
  let inString = null;
  for (const ch of source) {
    if (inString) {
      if (ch === inString) inString = null;
    } else if (ch === '"' || ch === "'") inString = ch;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
  }
  if (depth > 0) return true;
  const last = lines[lines.length - 1].trimEnd();
  if (last.endsWith(':') || last.endsWith('\\')) return true;
  // inside a block: last line is indented, wait for a blank line to finish
  const lastRaw = source.split('\n').slice(-2, -1)[0] ?? '';
  if (/^\s+\S/.test(lastRaw) && !source.endsWith('\n\n')) return true;
  return false;
}

async function repl() {
  const interp = makeInterpreter();
  console.log(`Klomn ${VERSION} (Python subset) — type exit() to leave`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  let buffer = '';
  rl.setPrompt('>>> ');
  rl.prompt();
  for await (const line of rl) {
    buffer += line + '\n';
    if (isIncomplete(buffer)) {
      rl.setPrompt('... ');
      rl.prompt();
      continue;
    }
    const source = buffer;
    buffer = '';
    rl.setPrompt('>>> ');
    if (/^\s*(exit|quit)\s*\(\s*\)\s*$/.test(source)) break;
    if (source.trim() === '') { rl.prompt(); continue; }
    try {
      const { value, isExpression } = interp.runRepl(source);
      if (isExpression && value !== null && value !== undefined) {
        console.log(interp.reprOf(value));
      }
    } catch (error) {
      console.error(formatError(error));
    }
    rl.prompt();
  }
  rl.close();
  return 0;
}

const args = process.argv.slice(2);
let exitCode = 0;
if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
} else if (args.includes('--version') || args.includes('-V')) {
  console.log(`Klomn ${VERSION}`);
} else if (args[0] === '-c') {
  if (args.length < 2) {
    console.error('klomn: -c requires a code argument');
    exitCode = 2;
  } else {
    exitCode = runSource(args[1], makeInterpreter());
  }
} else if (args.length >= 1) {
  let source;
  try {
    source = readFileSync(args[0], 'utf8');
  } catch {
    console.error(`klomn: can't open file '${args[0]}': No such file or directory`);
    exitCode = 2;
  }
  if (source !== undefined) exitCode = runSource(source, makeInterpreter());
} else if (process.stdin.isTTY) {
  exitCode = await repl();
} else {
  // piped stdin: run as a script
  const source = readFileSync(0, 'utf8');
  exitCode = runSource(source, makeInterpreter());
}
process.exit(exitCode);
