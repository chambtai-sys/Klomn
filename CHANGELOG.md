# Changelog

## 2.0.0 — 2026-12-19

Project P.J 🖐😌 rescue #4. Beta dropped.

### Added
- Dicts, tuples and sets with literals, unpacking (`a, *rest = xs`),
  methods and set algebra
- Slicing for strings/lists/tuples/range, including slice assignment
- f-strings with format specs and `!r`/`!s` conversions; `%` formatting;
  `str.format()`
- List/dict/set comprehensions and generator expressions in calls
- String, list, dict, set, tuple and range methods (30+ string methods)
- `try`/`except`/`else`/`finally`, `raise`, bare re-raise, `assert`,
  user-defined exception classes
- Classes: `__init__`, methods, attributes, inheritance, `super()`,
  `__str__/__repr__/__eq__/__add__/__len__/__bool__/__getitem__/__call__`
- Default parameters, keyword arguments, `*args`/`**kwargs`,
  keyword-only parameters, `lambda`
- Ternary expressions, `in`/`not in`, `is`/`is not`, chained comparisons,
  bitwise operators
- Builtins: min, max, sorted, reversed, enumerate, zip, map, filter,
  any, all, bool, list, dict, tuple, set, round (half-even), pow, divmod,
  chr, ord, hex, bin, oct, format, repr, id, isinstance, callable,
  hasattr/getattr/setattr, injectable `input()`
- `import math` and seedable, reproducible `import random`
- `maxSteps` execution budget and recursion limit on `Interpreter`
- `run(code, options)` convenience export; `Interpreter#runRepl`,
  `#getGlobal`, `#output`
- Python-style errors with line numbers (`NameError`, `TypeError`,
  `ZeroDivisionError`, `IndexError`, `KeyError`, `SyntaxError`, …)
- CLI: multiline REPL with expression echo, piped-stdin scripts,
  traceback-style errors, exit codes 0/1/2
- Examples, wiki drafts, CI (Node 20 + 22), release-zip workflow,
  MIT LICENSE file, 42-test `node:test` suite

### Changed
- Version 2.0.0; beta label removed
- `lib/` split into lexer/parser/interpreter/builtins/values/errors,
  kept free of Node imports for browser use

### Known limits
- Numbers are JS doubles (`3.0` prints as `3`); no complex/Decimal
- enumerate/zip/map/filter/reversed return lists; no generators, decorators,
  `with`, `async`, walrus or `match`
- Only `math` and `random` modules; no file I/O

## 1.0.0-beta — 2026-07

Original Jules-built release: zero-dependency Python-subset interpreter
(lexer, parser, tree-walking evaluator), int/float/str/bool/list/None,
math/compare/logic operators, augmented assignment, if/elif/else,
while/for with break/continue, functions with closures and recursion,
list negative indexing with append/pop, builtins print/len/range/str/
int/float/type/abs/sum, CLI with REPL/script/`-c`, and the
`tokenize`/`Parser`/`Interpreter` API.
