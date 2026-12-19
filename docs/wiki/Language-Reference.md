# Language Reference

Klomn implements a practical subset of Python 3. If you know Python, you
already know Klomn; this page lists exactly what is supported.

## Types

`int`/`float` (JavaScript numbers), `str`, `bool`, `None`, `list`,
`tuple`, `dict`, `set`, `range`, functions, classes, modules.

```python
xs = [1, 2, 3]
point = (10, 20)
scores = {"Perseu": 98, "Q": 87}
unique = {1, 2, 2, 3}
```

## Operators

- Arithmetic: `+ - * / // % **` (Python floor-division/modulo semantics,
  string/list repetition, list/tuple concatenation, dict merge `|`,
  set algebra `| & - ^`)
- Comparison: `== != < <= > >=`, chained (`1 < x < 10`)
- Logic: `and or not` (short-circuit, returns operand values)
- Membership/identity: `in`, `not in`, `is`, `is not`
- Bitwise: `& | ^ ~ << >>`
- Augmented assignment: `+= -= *= /= //= %= **=`
- Ternary: `a if condition else b`

## Control flow

`if/elif/else`, `while` (+ `else`), `for` (+ `else`), `break`,
`continue`, `pass`. Loop targets unpack: `for i, ch in enumerate("ab"):`.

## Functions

```python
def greet(name, greeting="Hello", *extras, punct="!", **options):
    return greeting + ", " + name + punct

double = lambda x: x * 2
```

Defaults, positional/keyword arguments, `*args`, `**kwargs`,
keyword-only parameters, closures, recursion, `global`/`nonlocal`.

## Comprehensions

```python
[x * x for x in range(6) if x % 2 == 0]
{k: v * 2 for k, v in scores.items()}
{x % 3 for x in range(10)}
sum(x for x in range(101))     # generator expression (evaluated eagerly)
```

## Strings

f-strings with format specs (`f"{score:.1f}"`, `f"{n:05d}"`, `f"{x!r}"`),
`%` formatting, `str.format()`, slicing, and methods: `upper lower title
capitalize swapcase strip lstrip rstrip split rsplit splitlines join
replace startswith endswith find rfind index count format zfill center
ljust rjust isdigit isalpha isalnum isspace isupper islower partition
removeprefix removesuffix`.

## Collections

- list: `append extend insert remove pop clear index count sort reverse copy`
  (`sort(key=…, reverse=…)`), slicing and slice assignment
- dict: `keys values items get pop popitem setdefault update clear copy`
- set: `add remove discard pop clear copy union intersection difference
  symmetric_difference issubset issuperset isdisjoint update`
- tuple/range: `index count`

## Classes

```python
class Cat(Animal):
    def __init__(self, name, lives=9):
        super().__init__(name)
        self.lives = lives
```

`__init__`, instance/class attributes, inheritance (including multiple),
`super()`, and dunders `__str__ __repr__ __eq__ __add__ __sub__ __mul__
__truediv__ __floordiv__ __mod__ __pow__ __len__ __bool__ __getitem__
__setitem__ __iter__ __call__ __int__`.

## Errors

```python
try:
    risky()
except ValueError as e:
    print("caught", e)
except (TypeError, KeyError):
    print("other")
else:
    print("no error")
finally:
    print("always")
```

`raise`, bare re-raise, `assert`, custom exception classes
(`class MyError(Exception): pass`). Error names match Python:
`SyntaxError NameError TypeError ValueError ZeroDivisionError IndexError
KeyError AttributeError RuntimeError RecursionError ImportError
AssertionError EOFError StopIteration NotImplementedError`, with line
numbers.

## Builtins

`print` (sep/end), `input`, `len`, `range`, `str int float bool list
dict tuple set`, `type`, `isinstance`, `sum`, `min`, `max`, `sorted`,
`reversed`, `enumerate`, `zip`, `map`, `filter`, `any`, `all`, `abs`,
`round` (half-even), `pow`, `divmod`, `chr`, `ord`, `hex`, `bin`, `oct`,
`format`, `repr`, `id`, `callable`, `hasattr`, `getattr`, `setattr`,
`super`.

## Modules

- `math`: `pi e tau inf nan`, `sqrt floor ceil trunc fabs sin cos tan
  asin acos atan atan2 sinh cosh tanh exp log log2 log10 pow hypot gcd
  factorial degrees radians isnan isinf isfinite`
- `random`: `seed random randint randrange choice shuffle sample uniform`
  — seeded with a deterministic PRNG, so `random.seed(7)` gives the same
  stream on every run and every platform.
