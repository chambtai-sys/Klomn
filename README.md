# Klomn 🐍

```text
  _  __ _
 | |/ /| | ___  _ __ ___  _ __
 | ' / | |/ _ \| '_ ` _ \| '_ \
 | . \ | | (_) | | | | | | | | |
 |_|\_\|_|\___/|_| |_| |_|_| |_| 2.0
```

**Klomn** is a zero-dependency Python-subset interpreter written in JavaScript.
Run Python-flavoured code in Node **or directly in the browser** — no build
step, no WASM, no dependencies. Think of it as a small, hackable alternative
to Skulpt for teaching, playgrounds and embedding a friendly scripting
language in a web page.

```python
def greet(name):
    return f"Hello, {name}!"

print(greet("Perseu"))
print([x * x for x in range(6) if x % 2 == 0])
# Hello, Perseu!
# [0, 4, 16]
```

![Klomn 2.0 running examples/data.py](docs/screenshots/cli-terminal.png)

*Rendering of real terminal output from `klomn examples/data.py`.*

## Trailer

[![Watch the trailer](docs/trailer-poster.jpg)](docs/trailer.mp4)

*Click the poster to watch — 29 seconds — rescue #4, Python in JavaScript. Peace, Jules.*

## What's new in 2.0

Klomn started life as a beta with the core language: lexer, parser,
tree-walking interpreter, `if`/`while`/`for`, functions with closures, lists
and a handful of builtins. **2.0 drops the beta** and grows it into a much
more complete Python subset:

- **Dicts, tuples and sets** — literals, subscripting, unpacking
  (`a, *rest = xs`), `keys()/values()/items()/get()`, set algebra (`| & - ^`)
- **Slicing** — `xs[1:4]`, `s[::-1]`, `xs[::2]`, slice assignment
- **f-strings** — `f"{name!r} scored {score:.1f}"`, format specs, `!r`/`!s`
- **Comprehensions** — list/dict/set, conditions, nesting, generator
  expressions in calls (`sum(x for x in range(101))`)
- **String/list/dict/set methods** — `split/join/replace/startswith/find`,
  `extend/insert/remove/sort(key=…)/reverse`, `setdefault/update`, …
- **try/except/else/finally + raise**, user-defined exception classes,
  Python-style error names with line numbers
- **Classes** — `__init__`, methods, attributes, inheritance, `super()`,
  `__str__/__repr__/__eq__/__add__/__len__/__bool__/__getitem__/__call__`
- **Richer functions** — default parameters, keyword arguments, `*args`,
  `**kwargs`, keyword-only parameters, `lambda`
- **More expressions** — ternary `a if c else b`, `in`/`not in`,
  `is`/`is not`, chained comparisons `1 < x < 10`, bitwise operators
- **More builtins** — `min max sorted reversed enumerate zip map filter
  any all bool list dict tuple set round pow divmod chr ord hex bin oct
  format isinstance callable hasattr getattr setattr input` (injectable)
- **`import math`** and **seedable `import random`** (reproducible runs)
- **Safety valves** — `maxSteps` step limit (infinite loops raise
  `RuntimeError`), recursion limit (`RecursionError`, not a stack crash)
- **Tests + CI** — a real `node:test` suite on Node 20 and 22
- **MIT license** file, wiki, release zip

Everything from the beta still works: the greet example, comprehensions,
closures, recursion, negative indexing, `append`/`pop`, the
`tokenize`/`Parser`/`Interpreter` API and the CLI/REPL.

## Install

Klomn is not on npm (yet). Clone the repo and link it, or just use the
library directly — there is nothing to install:

```bash
git clone https://github.com/chambtai-sys/Klomn.git
cd Klomn
npm link          # optional: puts `klomn` on your PATH
npm test          # run the test suite
```

## CLI

```bash
klomn                     # interactive REPL (multiline blocks supported)
klomn examples/data.py    # run a script
klomn -c 'print(6 * 7)'   # run a snippet
klomn --help
klomn --version
echo 'print("hi")' | klomn   # piped stdin runs as a script
```

Exit codes: `0` success, `1` Klomn error (traceback-style message on
stderr), `2` usage/file errors.

![Klomn 2.0 REPL](docs/screenshots/repl.png)

*Rendering of a real REPL session (multiline `def`, expression echo).*

## Library API

```js
import { run, Interpreter, Parser, tokenize, VERSION } from 'klomn';

// Convenience: run source, get back everything it printed
const output = run('print("hello", 40 + 2)');
// output === "hello 42\n"

// Full control: inject stdout / input, cap execution steps
const interp = new Interpreter({
  stdout: (text) => console.log(text),       // or a string[] or { write() }
  input: (prompt) => window.prompt(prompt),  // or a string[] queue
  maxSteps: 100_000,                          // infinite-loop guard
  seed: 42,                                   // for `import random`
});
interp.run('name = input("Name? ")\nprint(f"Hi {name}")');
interp.getGlobal('name');                     // read a global back
interp.output;                                // collected stdout (no sink given)
interp.runRepl('40 + 2');                     // { value: 42, isExpression: true }

tokenize('x = 1 + 2');                        // lexer tokens with line/col
Parser.parse('print("hi")');                  // AST (plain objects)
```

`lib/` has **no Node imports**, so the interpreter core is browser-safe:
copy `lib/` + `index.js` into a page (or vendor them, like the Klomn.com
playground does) and it runs as-is. Only `bin/klomn.js` touches Node APIs.

## Supported language

| Area | Supported |
| --- | --- |
| Types | `int`/`float` (JS numbers), `str`, `bool`, `None`, `list`, `tuple`, `dict`, `set`, `range`, functions, classes |
| Operators | `+ - * / // % **`, comparisons (chained), `and/or/not`, `in/is`, bitwise `& \| ^ ~ << >>`, augmented assignment |
| Control flow | `if/elif/else`, `while/else`, `for/else`, `break`, `continue`, `pass`, ternary expressions |
| Functions | defaults, kwargs, `*args/**kwargs`, keyword-only, `lambda`, closures, `global`/`nonlocal`, recursion |
| Classes | `__init__`, methods, class/instance attributes, single/multiple inheritance, `super()`, common dunders |
| Errors | `try/except/else/finally`, `raise`, bare re-raise, custom exception classes, `assert` |
| Strings | f-strings with format specs, `%` formatting, `.format()`, 30+ methods, slicing |
| Modules | `math` (sqrt/pi/floor/ceil/sin/cos/log/factorial/gcd/…), `random` (seed/random/randint/choice/shuffle/sample/uniform) |
| Builtins | print, input, len, range, str/int/float/bool/list/dict/tuple/set, type, isinstance, sum, min/max, sorted, reversed, enumerate, zip, map, filter, any/all, abs, round, pow, divmod, chr/ord, hex/bin/oct, format, repr, id, callable, hasattr/getattr/setattr, super |

## Honest limits

Klomn is a **subset**, not CPython:

- Numbers are JavaScript doubles: `3.0` prints as `3`, `type(3.0)` is `int`,
  and very large integers lose precision. No `complex`, no `Decimal`.
- `enumerate`/`zip`/`map`/`filter`/`reversed` return **lists**, not lazy
  iterators; generator expressions are evaluated eagerly as lists.
- No generators/`yield`, decorators, `with`, `async`, walrus `:=`, or
  `match`. They raise a clear `SyntaxError` instead of misbehaving.
- Only `math` and `random` can be imported. No file I/O (`open` is absent —
  the core is browser-safe by design).
- Dict `keys()/values()/items()` return lists, not views.
- `is` compares numbers/strings by value (no small-int cache semantics).
- Format specs cover the common cases (`f`, `e`, `g`, `%`, `d`, `x`, width,
  alignment, grouping, precision); exotic specs may differ from CPython.
- Classes have no metaclasses, descriptors, `__slots__` or properties.

## Examples

```bash
klomn examples/hello.py       # greet + loops
klomn examples/fibonacci.py   # recursion, iteration, comprehensions
klomn examples/classes.py     # inheritance and super()
klomn examples/data.py        # dicts, sorting, f-strings
```

## Development

```bash
npm test        # node:test suite (42 tests)
node bin/klomn.js examples/data.py
```

## Credits 🙏

Klomn was originally created by **Jules** (Google's coding agent) from
Perseu's direction. **Klomn 2.0** is part of **Project P.J — Peace, Jules
🖐😌**, a rescue effort by PawOps to finish and ship the projects Jules
started before its shutdown.

## License

[MIT](LICENSE) © Perseu
