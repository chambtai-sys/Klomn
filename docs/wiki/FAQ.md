# FAQ

## Is Klomn a full Python implementation?

No — it is a deliberate **subset** for teaching, playgrounds and embedded
scripting. It covers the language core (see [[Language Reference]]) but
not the whole CPython standard library or every syntax feature.

## How is it different from Skulpt / Pyodide?

- **Skulpt** compiles Python to JavaScript with a large runtime.
- **Pyodide** ships CPython compiled to WebAssembly (megabytes, slow start).
- **Klomn** is a tiny tree-walking interpreter in plain ES modules:
  zero dependencies, no build step, instant start, easy to read and hack.
  The trade-off is a smaller language subset and slower execution.

## What is NOT supported?

- Generators/`yield`, decorators, `with`, `async`/`await`, walrus `:=`,
  `match` — these raise a clear `SyntaxError`
- Modules other than `math` and `random`; no file I/O (`open` is absent,
  keeping the core browser-safe)
- `complex`, `Decimal`, metaclasses, descriptors, properties, `__slots__`

## Why does `print(3.0)` show `3`? Why is `type(3.0)` `int`?

Numbers are JavaScript doubles, so Klomn cannot distinguish `3` from
`3.0`. Integral values print without `.0`. Use format specs when you need
decimals: `f"{3.0:.1f}"` → `3.0`.

## Why do `enumerate`/`zip`/`map` return lists?

Klomn evaluates them eagerly into lists instead of lazy iterators. That
keeps the interpreter simple and works everywhere an iterable is expected;
just be aware `zip` on huge inputs materialises them.

## How do I stop infinite loops in a playground?

Pass `maxSteps` to `Interpreter`:

```js
new Interpreter({ stdout, maxSteps: 100_000 });
```

Exceeding the budget raises `RuntimeError: step limit exceeded`.
Deep recursion raises `RecursionError` instead of crashing the host.

## How does `input()` work?

It is injected by the host: pass a function `(prompt) => string`, or an
array used as a queue of answers. In the CLI it reads stdin. Without a
host implementation it raises `EOFError`.

## Is `random` reproducible?

Yes. Klomn uses a deterministic PRNG (mulberry32). `random.seed(7)`
produces the same stream everywhere; the `Interpreter` `seed` option sets
the initial state (default 42).

## Can I vendor Klomn into my own project?

Yes — MIT licensed. Copy `index.js` and `lib/`; they have no Node imports
and no dependencies. The Klomn.com playground does exactly this.

## Where did Klomn come from?

Klomn was originally built by **Jules** (Google's coding agent) from
Perseu's direction, as a beta. **2.0** is part of **Project P.J — Peace,
Jules 🖐😌**, PawOps' rescue of Jules-era projects: expanded language,
classes, dicts/sets, f-strings, try/except, tests, CI, wiki and a release.
