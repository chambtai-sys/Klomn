# Klomn 🐍

**Klomn** is a zero-dependency Python-subset interpreter written in
JavaScript. It runs Python-flavoured code in Node or directly in the
browser — no build step, no WASM, nothing to install. A small, hackable
alternative to Skulpt for teaching, playgrounds and embedded scripting.

```python
def greet(name):
    return f"Hello, {name}!"

print(greet("Perseu"))
print([x * x for x in range(6) if x % 2 == 0])
```

## Highlights of 2.0

- Dicts, tuples, sets, slicing, f-strings, comprehensions
- try/except/finally, classes with inheritance and `super()`
- Default/kwargs/`*args`/`**kwargs`, lambda, ternary, chained comparisons
- 40+ builtins, `import math`, seedable `import random`
- Step limit + recursion limit so runaway programs fail cleanly
- Browser-safe core (`lib/` has no Node imports)

## Quick start

```bash
git clone https://github.com/chambtai-sys/Klomn.git
cd Klomn
npm link            # optional: `klomn` on your PATH
klomn examples/data.py
klomn               # REPL
npm test
```

Or as a library:

```js
import { run } from './index.js';
console.log(run('print("hello", 40 + 2)')); // "hello 42\n"
```

## Wiki pages

- [[Getting Started]] — install, CLI, library API, embedding in a page
- [[Language Reference]] — supported syntax, builtins, modules
- [[FAQ]] — limits, differences from CPython, safety options

## Credits 🙏

Klomn was originally created by **Jules** (Google's coding agent) from
Perseu's direction. **Klomn 2.0** is part of **Project P.J — Peace, Jules
🖐😌**, a PawOps rescue effort finishing the projects Jules started.

MIT © Perseu
