# Dicts, comprehensions, f-strings and sorting — Klomn 2.0 data tour.

scores = {"Perseu": 98, "Q": 87, "Flash": 92, "Musei": 95}

# Rank by score, best first
ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
for place, (name, score) in enumerate(ranked, 1):
    print(f"{place}. {name:<8} {score}")

average = sum(scores.values()) / len(scores)
print(f"average: {average:.1f}")

passed = {name: score for name, score in scores.items() if score >= 90}
print("90+ club:", sorted(passed.keys()))

words = "the quick brown fox jumps over the lazy dog".split()
lengths = {word: len(word) for word in words}
longest = max(lengths, key=lambda word: lengths[word])
print(f"longest word: {longest} ({lengths[longest]} letters)")
print("unique lengths:", sorted({len(word) for word in words}))
