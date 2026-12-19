# Classes, inheritance and super() in Klomn 2.0.


class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} makes a sound"

    def __repr__(self):
        return f"Animal({self.name!r})"


class Cat(Animal):
    def __init__(self, name, lives=9):
        super().__init__(name)
        self.lives = lives

    def speak(self):
        return super().speak() + " — meow!"


class Counter:
    def __init__(self, start=0):
        self.value = start

    def bump(self, by=1):
        self.value += by
        return self.value

    def __str__(self):
        return f"Counter({self.value})"


mimi = Cat("Mimi")
print(mimi.speak())
print(f"{mimi.name} has {mimi.lives} lives")
print(isinstance(mimi, Animal))

counter = Counter(10)
counter.bump()
counter.bump(5)
print(counter)
