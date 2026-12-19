# Getting Started

## Requirements

- Node.js 18+ for the CLI and tests
- Any modern browser for the library core (`lib/` + `index.js` are
  dependency-free ES modules with no Node imports)

Klomn is not on npm yet; clone the repository:

```bash
git clone https://github.com/chambtai-sys/Klomn.git
cd Klomn
npm test          # 42 tests, no install step needed
npm link          # optional: puts `klomn` on your PATH
```

## CLI

```bash
klomn                     # interactive REPL
klomn examples/data.py    # run a script
klomn -c 'print(6 * 7)'   # run a snippet
klomn --help
klomn --version
echo 'print("hi")' | klomn
```

In the REPL, expression results are echoed (`>>> 40 + 2` → `42`) and
multiline blocks continue with `...` prompts until a blank line:

```text
>>> def greet(name):
...     return f"Hi {name}"
...
>>> greet("Perseu")
'Hi Perseu'
```

Exit codes: `0` success, `1` Klomn error, `2` usage/file error.
`input()` reads from stdin in scripts.

## Library API

```js
import { run, Interpreter, Parser, tokenize, VERSION } from 'klomn';

// 1. Convenience: returns everything the program printed
const output = run('print("hello", 40 + 2)');

// 2. Full control
const interp = new Interpreter({
  stdout: (text) => appendToPage(text),   // function | string[] | { write() }
  input: (prompt) => window.prompt(prompt), // function | string[] queue
  maxSteps: 100_000,                        // infinite-loop guard
  seed: 42,                                 // reproducible `import random`
});
interp.run(source);            // returns last expression value
interp.runRepl('40 + 2');      // { value: 42, isExpression: true }
interp.getGlobal('answer');    // read a global variable back
interp.output;                 // collected stdout when no sink was given

// 3. Lower levels (the original beta API, still supported)
tokenize('x = 1 + 2');         // [{ type, value, line, col }, ...]
Parser.parse('print("hi")');   // AST of plain objects
new Interpreter({ stdout }).run(program);
```

Errors thrown by `run` are `KlomnError` instances with `typeName`
(`'NameError'`, `'ZeroDivisionError'`, …), `message` and `line`.

## Embedding in a web page

Copy `index.js` and `lib/` next to your page (this is what the Klomn.com
playground vendors), then:

```html
<script type="module">
  import { Interpreter } from './klomn/index.js';
  const interp = new Interpreter({
    stdout: (text) => { outputEl.textContent += text; },
    input: (prompt) => window.prompt(prompt),
    maxSteps: 200_000,
  });
  runButton.onclick = () => {
    outputEl.textContent = '';
    try {
      interp.run(editor.value);
    } catch (error) {
      outputEl.textContent += `${error.typeName}: ${error.message}` +
        (error.line ? ` (line ${error.line})` : '');
    }
  };
</script>
```

Always set `maxSteps` for untrusted code so an infinite loop raises
`RuntimeError` instead of freezing the tab.
