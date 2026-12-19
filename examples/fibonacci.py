# Fibonacci, three ways — runs in Klomn 2.0 and CPython alike.

def fib_recursive(n):
    if n < 2:
        return n
    return fib_recursive(n - 1) + fib_recursive(n - 2)


def fib_iterative(n):
    a, b = 0, 1
    result = []
    for _ in range(n):
        result.append(a)
        a, b = b, a + b
    return result


print("recursive fib(15) =", fib_recursive(15))
print("first 12:", fib_iterative(12))
print("squares of evens:", [x * x for x in range(10) if x % 2 == 0])
