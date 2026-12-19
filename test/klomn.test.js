import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  tokenize, Parser, Interpreter, run, KlomnError, VERSION,
} from '../index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (code, options) => run(code, options);
const lines = (code, options) => out(code, options).trimEnd().split('\n');

function throwsType(code, typeName, options) {
  assert.throws(
    () => run(code, options),
    (error) => error instanceof KlomnError && error.typeName === typeName,
    `expected ${typeName} from: ${code}`);
}

// ---------- v1 compatibility ----------

test('v1: greet example from the README', () => {
  assert.equal(out(`
def greet(name):
    return "Hello, " + name + "!"
print(greet("Perseu"))
`), 'Hello, Perseu!\n');
});

test('v1: comprehension example', () => {
  assert.equal(out('print([x * 2 for x in range(5)])\n'), '[0, 2, 4, 6, 8]\n');
});

test('v1: data types and operators', () => {
  assert.deepEqual(lines(`
print(1 + 2 * 3)
print(10 / 4)
print(2 ** 10)
print("ab" * 3)
print(True and False, True or False, not True)
print(1 < 2, 2 <= 2, 3 > 4, "a" == "a", None == None)
x = 5
x += 3
x *= 2
print(x)
`), ['7', '2.5', '1024', 'ababab', 'False True False', 'True True False True True', '16']);
});

test('v1: if/elif/else, while, for, break/continue', () => {
  assert.deepEqual(lines(`
def label(n):
    if n < 0:
        return "neg"
    elif n == 0:
        return "zero"
    else:
        return "pos"
print(label(-1), label(0), label(9))
total = 0
i = 0
while i < 10:
    i += 1
    if i % 2 == 0:
        continue
    if i > 7:
        break
    total += i
print(total)
for ch in "abc":
    print(ch)
`), ['neg zero pos', '16', 'a', 'b', 'c']);
});

test('v1: functions, closures, recursion', () => {
  assert.deepEqual(lines(`
def make_counter(start):
    count = [start]
    def bump():
        count[0] += 1
        return count[0]
    return bump
c = make_counter(10)
print(c(), c())
def fact(n):
    return 1 if n <= 1 else n * fact(n - 1)
print(fact(6))
`), ['11 12', '720']);
});

test('v1: lists, negative index, append/pop, builtins', () => {
  assert.deepEqual(lines(`
xs = [3, 1, 2]
xs.append(4)
print(xs[-1], xs[0], len(xs))
print(xs.pop(), xs)
print(sum(xs), abs(-7), type(xs), str(42), int("17"), float("1.5"))
print(list(range(3)), len("hello"))
`), ['4 3 4', '4 [3, 1, 2]', '6 7 <class \'list\'> 42 17 1.5', '[0, 1, 2] 5']);
});

test('v1: API — tokenize / Parser / Interpreter with stdout', () => {
  const tokens = tokenize('x = 1 + 2\n');
  assert.equal(tokens[0].type, 'NAME');
  assert.ok(tokens.some((t) => t.type === 'NUMBER' && t.value === 2));
  const program = Parser.parse('print("hi")\n');
  assert.equal(program.kind, 'Program');
  const chunks = [];
  const interp = new Interpreter({ stdout: (s) => chunks.push(s) });
  interp.run(program);
  interp.run('y = 40 + 2\n');
  assert.equal(chunks.join(''), 'hi\n');
  assert.equal(interp.getGlobal('y'), 42);
});

// ---------- dicts, tuples, sets, slicing ----------

test('dicts: literal, subscript, assign, methods', () => {
  assert.deepEqual(lines(`
d = {"a": 1, "b": 2}
d["c"] = 3
d["a"] += 10
print(d["a"], d.get("missing"), d.get("missing", 99))
print(sorted(d.keys()), sorted(d.values()))
print(sorted(d.items()))
print("b" in d, "z" not in d, len(d))
print(d.pop("b"), sorted(d.keys()))
print(d.setdefault("a", 0), d.setdefault("new", 7))
e = {"x": 1}
e.update({"y": 2}, z=3)
print(sorted(e.items()))
print({**e, "x": 100}["x"])
`), [
    '11 None 99',
    "['a', 'b', 'c'] [2, 3, 11]",
    "[('a', 11), ('b', 2), ('c', 3)]",
    'True True 3',
    '2 [\'a\', \'c\']',
    '11 7',
    "[('x', 1), ('y', 2), ('z', 3)]",
    '100',
  ]);
});

test('tuples: packing, unpacking, methods, immutability', () => {
  assert.deepEqual(lines(`
t = (1, "two", 3)
print(t[1], t[-1], len(t), t.count(1), t.index("two"))
a, b = 1, 2
a, b = b, a
print(a, b)
first, *rest = [1, 2, 3, 4]
print(first, rest)
*head, last = [1, 2, 3]
print(head, last)
print((5,), ())
`), ['two 3 3 1 1', '2 1', '1 [2, 3, 4]', '[1, 2] 3', '(5,) ()']);
  throwsType('t = (1, 2)\nt[0] = 9\n', 'TypeError');
});

test('sets: literal, ops, methods', () => {
  assert.deepEqual(lines(`
s = {1, 2, 2, 3}
s.add(4)
s.discard(99)
print(sorted(s), len(s), 2 in s)
print(sorted(s | {9}), sorted(s & {2, 3, 9}), sorted(s - {1}))
print({1, 2} <= {1, 2, 3}, set([5, 5, 6]) == {5, 6})
print(set())
`), [
    '[1, 2, 3, 4] 4 True',
    '[1, 2, 3, 4, 9] [2, 3] [2, 3, 4]',
    'True True',
    'set()',
  ]);
});

test('slicing: strings, lists, tuples, steps, assignment', () => {
  assert.deepEqual(lines(`
print("hello world"[0:5], "hello"[::-1], "abcdef"[::2])
xs = [0, 1, 2, 3, 4, 5]
print(xs[1:4], xs[:2], xs[3:], xs[-2:], xs[::-1])
print((1, 2, 3, 4)[1:3])
xs[1:3] = [9, 9, 9]
print(xs)
print("hello"[10:20], [1, 2][5:])
`), [
    'hello olleh ace',
    '[1, 2, 3] [0, 1] [3, 4, 5] [4, 5] [5, 4, 3, 2, 1, 0]',
    '(2, 3)',
    '[0, 9, 9, 9, 3, 4, 5]',
    ' []',
  ]);
  throwsType('print([1, 2][::0])\n', 'ValueError');
});

// ---------- f-strings and string methods ----------

test('f-strings: expressions, format specs, conversions', () => {
  assert.deepEqual(lines(`
name = "Perseu"
score = 98.456
print(f"Hello, {name}!")
print(f"score {score:.1f} / {100}")
print(f"{name!r} {name:>10}|")
print(f"{255:#x} {42:05d} {0.25:.0%}")
print(f"{{literal}} {1 + 2}")
x = 7
print(f"{x * 6}")
`), [
    'Hello, Perseu!',
    'score 98.5 / 100',
    "'Perseu'     Perseu|",
    '0xff 00042 25%',
    '{literal} 3',
    '42',
  ]);
});

test('string methods', () => {
  assert.deepEqual(lines(`
s = "  Hello, World  "
print(s.strip().lower(), s.strip().upper())
print("a,b,,c".split(","), "one two  three".split())
print("-".join(["x", "y", "z"]))
print("hello".replace("l", "L"), "aaa".replace("a", "b", 2))
print("hello".startswith("he"), "hello".endswith(("lo", "x")))
print("hello".find("l"), "hello".find("z"), "hello".count("l"))
print("abc".center(7, "-"), "42".zfill(5), "hi".ljust(4, "."))
print("Hello World".title(), "hELLO".capitalize(), "AbC".swapcase())
print("file.py".removeprefix("file"), "file.py".removesuffix(".py"))
print("{} + {} = {}".format(1, 2, 3), "{name} is {age}".format(name="Q", age=3))
print("%s=%03d" % ("n", 7))
print("abc123".isalnum(), "123".isdigit(), " ".isspace())
`), [
    'hello, world HELLO, WORLD',
    "['a', 'b', '', 'c'] ['one', 'two', 'three']",
    'x-y-z',
    'heLLo bba',
    'True True',
    '2 -1 2',
    '--abc-- 00042 hi..',
    'Hello World Hello aBc',
    '.py file',
    '1 + 2 = 3 Q is 3',
    'n=007',
    'True True True',
  ]);
});

test('list and dict methods', () => {
  assert.deepEqual(lines(`
xs = [3, 1, 2]
xs.extend([5, 4])
xs.insert(0, 0)
xs.remove(5)
print(xs, xs.index(2), xs.count(1))
xs.sort(reverse=True)
print(xs)
xs.reverse()
print(xs)
words = ["bb", "a", "ccc"]
words.sort(key=len)
print(words)
print(sorted([3, 1, 2], reverse=True))
d = {"a": 1}
print(d.pop("missing", "fallback"))
d.clear()
print(d, len(d))
`), [
    '[0, 3, 1, 2, 4] 3 1',
    '[4, 3, 2, 1, 0]',
    '[0, 1, 2, 3, 4]',
    "['a', 'bb', 'ccc']",
    '[3, 2, 1]',
    'fallback',
    '{} 0',
  ]);
});

// ---------- comprehensions, lambda, misc expressions ----------

test('comprehensions: list/dict/set, conditions, nesting', () => {
  assert.deepEqual(lines(`
print([x * x for x in range(6) if x % 2 == 0])
print({k: v * 2 for k, v in {"a": 1, "b": 2}.items()})
print(sorted({x % 3 for x in range(10)}))
print([[i * j for j in range(3)] for i in range(3)])
print([f"{x}" for x in range(3)])
pairs = [(x, y) for x in range(2) for y in range(2) if x != y]
print(pairs)
print(sum(x for x in range(101)))
`), [
    '[0, 4, 16]',
    "{'a': 2, 'b': 4}",
    '[0, 1, 2]',
    '[[0, 0, 0], [0, 1, 2], [0, 2, 4]]',
    "['0', '1', '2']",
    '[(0, 1), (1, 0)]',
    '5050',
  ]);
});

test('lambda, defaults, keyword args, *args/**kwargs', () => {
  assert.deepEqual(lines(`
double = lambda x: x * 2
print(double(21))
def greet(name, greeting="Hello", punct="!"):
    return greeting + ", " + name + punct
print(greet("Q"), greet("Q", punct="?"), greet(name="Flash", greeting="Hi"))
def collect(*args, **kwargs):
    return (args, kwargs)
print(collect(1, 2, x=3))
def kwonly(a, *, b=2):
    return a + b
print(kwonly(1), kwonly(1, b=5))
print(sorted(["ccc", "a", "bb"], key=lambda s: len(s)))
print(list(map(lambda x: x + 1, [1, 2])), list(filter(lambda x: x > 1, [1, 2, 3])))
`), [
    '42',
    'Hello, Q! Hello, Q? Hi, Flash!',
    "((1, 2), {'x': 3})",
    '3 6',
    "['a', 'bb', 'ccc']",
    '[2, 3] [2, 3]',
  ]);
});

test('ternary, in/is, chained comparisons, truthiness', () => {
  assert.deepEqual(lines(`
print("big" if 5 > 3 else "small")
print(1 < 2 < 3, 1 < 2 > 3, 3 in [1, 2, 3], "x" not in "abc")
print(None is None, None is not False, [] == [])
print(bool(0), bool(""), bool([]), bool([0]), bool("False"))
print(0 or "fallback", 5 and 6, "" or [])
x = None
print(x is None)
`), [
    'big',
    'True False True True',
    'True True True',
    'False False False True True',
    'fallback 6 []',
    'True',
  ]);
});

test('enumerate, zip, min/max, sorted, reversed, any/all', () => {
  assert.deepEqual(lines(`
for i, ch in enumerate("ab", 1):
    print(i, ch)
print(list(zip([1, 2, 3], ["a", "b"])))
print(min(3, 1, 2), max([3, 1, 2]), min([], default="empty"))
print(sorted("cba"), list(reversed([1, 2, 3])))
print(any([0, "", 3]), all([1, "x", True]), any([]), all([]))
print(max(["a", "ccc", "bb"], key=len))
`), [
    '1 a',
    '2 b',
    "[(1, 'a'), (2, 'b')]",
    '1 3 empty',
    "['a', 'b', 'c'] [3, 2, 1]",
    'True True False True',
    'ccc',
  ]);
});

test('more builtins: round/pow/divmod/chr/ord/hex/bin', () => {
  assert.deepEqual(lines(`
print(round(2.5), round(3.5), round(3.14159, 2))
print(pow(2, 10), pow(2, 10, 100), divmod(17, 5))
print(chr(65), ord("A"), hex(255), bin(5), oct(8))
print(int("ff", 16), int(3.99), float("1e3"), bool("x"))
print(repr("hi"), repr([1, "a"]))
print(isinstance(3, int), isinstance("x", (int, str)), isinstance(True, int))
`), [
    '2 4 3.14',
    '1024 24 (3, 2)',
    'A 65 0xff 0b101 0o10',
    '255 3 1000 True',
    "'hi' [1, 'a']",
    'True True True',
  ]);
});

test('arithmetic semantics: floor div, modulo sign, power', () => {
  assert.deepEqual(lines(`
print(7 // 2, -7 // 2, 7 % 3, -7 % 3, 7 % -3)
print(2 ** -2, (-2) ** 3, 9 ** 0.5)
print(1 + 2.5, 5 - 8, 3 * "ab", [0] * 3)
print(10 % 3.0)
`), ['3 -4 1 2 -2', '0.25 -8 3', '3.5 -3 ababab [0, 0, 0]', '1']);
});

// ---------- try/except, raise ----------

test('try/except/finally, raise, exception values', () => {
  assert.deepEqual(lines(`
try:
    x = 1 / 0
except ZeroDivisionError as e:
    print("caught:", e)
finally:
    print("finally")
try:
    raise ValueError("boom")
except (TypeError, ValueError) as e:
    print(type(e).__name__ if False else "ValueError", e)
def risky(n):
    if n < 0:
        raise ValueError("negative")
    return n
try:
    risky(-1)
except ValueError:
    print("handled")
else:
    print("not reached")
try:
    print("ok")
except Exception:
    print("no")
else:
    print("else-branch")
print([1, 2][5] if False else "safe")
`), [
    'caught: division by zero',
    'finally',
    'ValueError boom',
    'handled',
    'ok',
    'else-branch',
    'safe',
  ]);
});

test('bare raise re-raises; uncaught errors surface with type', () => {
  assert.equal(out(`
try:
    try:
        raise KeyError("k")
    except KeyError:
        raise
except KeyError as e:
    print("outer", e)
`), "outer 'k'\n");
  throwsType('raise RuntimeError("nope")\n', 'RuntimeError');
});

// ---------- classes ----------

test('classes: init, methods, attributes, str/repr', () => {
  assert.deepEqual(lines(`
class Dog:
    species = "canine"
    def __init__(self, name, age=1):
        self.name = name
        self.age = age
    def bark(self):
        return f"{self.name} says woof"
    def __str__(self):
        return f"Dog({self.name}, {self.age})"
rex = Dog("Rex", 4)
print(rex.bark())
print(rex)
print(rex.species, Dog.species)
rex.age += 1
print(rex.age)
print(isinstance(rex, Dog), type(rex))
`), [
    'Rex says woof',
    'Dog(Rex, 4)',
    'canine canine',
    '5',
    "True <class 'Dog'>",
  ]);
});

test('classes: inheritance and super()', () => {
  assert.deepEqual(lines(`
class Animal:
    def __init__(self, name):
        self.name = name
    def speak(self):
        return self.name + " makes a sound"
class Cat(Animal):
    def __init__(self, name, lives=9):
        super().__init__(name)
        self.lives = lives
    def speak(self):
        return super().speak() + " (meow)"
mimi = Cat("Mimi")
print(mimi.speak(), mimi.lives, isinstance(mimi, Animal))
`), ['Mimi makes a sound (meow) 9 True']);
});

test('classes: dunder operators and len/bool', () => {
  assert.deepEqual(lines(`
class Vec:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __add__(self, other):
        return Vec(self.x + other.x, self.y + other.y)
    def __eq__(self, other):
        return self.x == other.x and self.y == other.y
    def __repr__(self):
        return f"Vec({self.x}, {self.y})"
print(Vec(1, 2) + Vec(3, 4))
print(Vec(1, 2) == Vec(1, 2))
class Bag:
    def __init__(self):
        self.items = []
    def __len__(self):
        return len(self.items)
bag = Bag()
print(len(bag), bool(bag))
bag.items.append("x")
print(len(bag), bool(bag))
`), ['Vec(4, 6)', 'True', '0 False', '1 True']);
});

test('user-defined exception classes', () => {
  assert.equal(out(`
class MyError(Exception):
    pass
try:
    raise MyError("custom")
except MyError as e:
    print("caught", e)
try:
    raise MyError("again")
except Exception as e:
    print("as Exception", e)
`), 'caught custom\nas Exception again\n');
});

// ---------- modules, input, scope ----------

test('import math and from-import', () => {
  assert.deepEqual(lines(`
import math
print(math.sqrt(144), math.floor(9.9), math.ceil(9.1))
print(f"{math.pi:.2f}", math.factorial(5), math.gcd(12, 18))
from math import sin, cos, log
print(round(sin(0), 3), round(cos(0), 3), round(log(100, 10), 3))
import math as m
print(m.pow(2, 8))
`), ['12 9 10', '3.14 120 6', '0 1 2', '256']);
  throwsType('import nosuchmodule\n', 'ImportError');
  throwsType('from math import nosuchname\n', 'ImportError');
});

test('import random is seedable and reproducible', () => {
  const code = `
import random
random.seed(7)
print(random.randint(1, 100), random.choice(["x", "y", "z"]))
xs = [1, 2, 3, 4, 5]
random.shuffle(xs)
print(sorted(xs), len(xs))
print(0 <= random.random() < 1)
`;
  assert.equal(out(code), out(code));
  assert.match(out(code), /^\d+ [xyz]\n/);
  const seeded = out('import random\nrandom.seed(7)\nprint(random.randint(1, 100))\n');
  assert.equal(seeded, '2\n'); // mulberry32 stream, stable across runs
});

test('input() is injectable (function and queue)', () => {
  assert.equal(
    out('name = input("Name? ")\nprint("Hi", name)\n', { input: () => 'Perseu' }),
    'Name? Hi Perseu\n');
  assert.equal(
    out('a = input()\nb = input()\nprint(a, b)\n', { input: ['one', 'two'] }),
    'one two\n');
  throwsType('input()\n', 'EOFError');
});

test('scope: global, nonlocal, shadowing builtins', () => {
  assert.deepEqual(lines(`
count = 0
def bump():
    global count
    count += 1
bump()
bump()
print(count)
def outer():
    x = 1
    def inner():
        nonlocal x
        x = 2
    inner()
    return x
print(outer())
len = lambda s: 999
print(len("abc"))
`), ['2', '2', '999']);
});

test('multiple assignment, del, augmented on containers', () => {
  assert.deepEqual(lines(`
a = b = 5
print(a, b)
xs = [1, 2]
xs += [3]
print(xs)
d = {"a": 1, "b": 2}
del d["a"]
print(d)
name = "x"
del name
print("deleted")
`), ['5 5', '[1, 2, 3]', "{'b': 2}", 'deleted']);
  throwsType('del nosuchname\n', 'NameError');
});

// ---------- errors ----------

test('errors carry Python-style names and line numbers', () => {
  const cases = [
    ['print(nosuchname)\n', 'NameError', 1],
    ['x = 1\nprint(x + "a")\n', 'TypeError', 2],
    ['print(1 / 0)\n', 'ZeroDivisionError', 1],
    ['print([1, 2][5])\n', 'IndexError', 1],
    ['print({"a": 1}["b"])\n', 'KeyError', 1],
    ['print("hi".nosuchmethod())\n', 'AttributeError', 1],
    ['x = [1,\n', 'SyntaxError', null],
    ['def f(:\n    pass\n', 'SyntaxError', 1],
    ['print(int("abc"))\n', 'ValueError', 1],
    ['a, b = [1]\n', 'ValueError', 1],
    ['len(1, 2)\n', 'TypeError', 1],
    ['def f(a):\n    return a\nf()\n', 'TypeError', 3],
    ['def f(a):\n    return a\nf(1, bogus=2)\n', 'TypeError', 3],
  ];
  for (const [code, typeName, line] of cases) {
    try {
      run(code);
      assert.fail(`expected ${typeName} from ${JSON.stringify(code)}`);
    } catch (error) {
      assert.ok(error instanceof KlomnError, `KlomnError for ${code}`);
      assert.equal(error.typeName, typeName, code);
      if (line !== null) assert.equal(error.line, line, code);
    }
  }
});

test('step limit stops infinite loops', () => {
  throwsType('while True:\n    pass\n', 'RuntimeError', { maxSteps: 5000 });
  throwsType('x = 0\nwhile True:\n    x += 1\n', 'RuntimeError', { maxSteps: 5000 });
  // ...but generous limits let real programs finish
  assert.equal(
    out('total = 0\nfor i in range(1000):\n    total += i\nprint(total)\n',
      { maxSteps: 100000 }),
    '499500\n');
});

test('recursion limit is a RecursionError, not a stack crash', () => {
  throwsType('def f(n):\n    return f(n + 1)\nf(0)\n', 'RecursionError');
});

test('assert statement', () => {
  assert.equal(out('assert 1 + 1 == 2\nprint("ok")\n'), 'ok\n');
  throwsType('assert False, "math broke"\n', 'AssertionError');
});

// ---------- interpreter options / convenience ----------

test('run() returns captured output; stdout sink receives chunks', () => {
  assert.equal(run('print("a")\nprint("b")\n'), 'a\nb\n');
  const chunks = [];
  const returned = run('print("x")\n', { stdout: (s) => chunks.push(s) });
  assert.equal(chunks.join(''), 'x\n');
  assert.equal(returned, '');
  const interp = new Interpreter();
  assert.equal(interp.run('40 + 2\n'), 42);
  assert.equal(interp.output, '');
  interp.run('print("collected")\n');
  assert.equal(interp.output, 'collected\n');
});

test('print sep/end kwargs', () => {
  assert.equal(out('print(1, 2, 3, sep="-", end="!\\n")\n'), '1-2-3!\n');
  assert.equal(out('print()\nprint("x", end="")\nprint("y")\n'), '\nxy\n');
});

test('comments, semicolons, line continuation, triple strings', () => {
  assert.deepEqual(lines(`
# a comment
x = 1; y = 2  # trailing comment
print(x + y)
total = (1 +
         2 +
         3)
print(total)
text = """line one
line two"""
print(text)
print('single', "double", 'it\\'s')
`), ['3', '6', 'line one', 'line two', "single double it's"]);
});

test('VERSION is exported', () => {
  assert.equal(VERSION, '2.0.0');
});

// ---------- CLI ----------

test('CLI: --version, --help, -c, script file, exit codes', () => {
  const cli = join(root, 'bin', 'klomn.js');
  assert.match(execFileSync('node', [cli, '--version'], { encoding: 'utf8' }),
    /Klomn 2\.0\.0/);
  assert.match(execFileSync('node', [cli, '--help'], { encoding: 'utf8' }), /Usage:/);
  assert.equal(
    execFileSync('node', [cli, '-c', 'print(6 * 7)'], { encoding: 'utf8' }), '42\n');
  assert.match(
    execFileSync('node', [cli, join(root, 'examples', 'hello.py')], { encoding: 'utf8' }),
    /Hello, Perseu!/);

  const failing = spawnSync('node', [cli, '-c', 'raise ValueError("boom")'],
    { encoding: 'utf8' });
  assert.equal(failing.status, 1);
  assert.match(failing.stderr, /ValueError: boom/);

  const missing = spawnSync('node', [cli, join(root, 'no-such-file.py')],
    { encoding: 'utf8' });
  assert.equal(missing.status, 2);

  const syntax = spawnSync('node', [cli, '-c', 'def broken(:'], { encoding: 'utf8' });
  assert.equal(syntax.status, 1);
  assert.match(syntax.stderr, /SyntaxError/);
});

test('CLI: piped stdin runs as script; input() reads stdin', () => {
  const cli = join(root, 'bin', 'klomn.js');
  const piped = spawnSync('node', [cli], {
    input: 'print("from stdin", 1 + 1)\n', encoding: 'utf8',
  });
  assert.equal(piped.status, 0);
  assert.equal(piped.stdout, 'from stdin 2\n');

  const interactive = spawnSync(
    'node', [cli, '-c', 'name = input("Name? ")\nprint("Hi", name)'],
    { input: 'Perseu\n', encoding: 'utf8' });
  assert.equal(interactive.status, 0);
  assert.equal(interactive.stdout, 'Name? Hi Perseu\n');
});

test('examples all run cleanly', () => {
  const cli = join(root, 'bin', 'klomn.js');
  for (const example of ['hello.py', 'fibonacci.py', 'classes.py', 'data.py']) {
    const result = spawnSync('node', [cli, join(root, 'examples', example)],
      { encoding: 'utf8' });
    assert.equal(result.status, 0, `${example}: ${result.stderr}`);
    assert.ok(result.stdout.length > 0, example);
  }
});
