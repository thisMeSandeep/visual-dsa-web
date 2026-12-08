# Remember what you've seen in a map, so each question is one lookup.

# a is in any order.
def pair_sum(a, target):
    seen = {}  # @line pair-start
    for i, x in enumerate(a):
        if target - x in seen: return (seen[target - x], i)  # @line pair-found
        seen[x] = i  # @line pair-store
    return None  # @line pair-none


def count(word):
    counts = {}  # @line count-start
    for letter in word:
        counts[letter] = counts.get(letter, 0) + 1  # @line count-add
    return counts


def anagram(a, b):
    if len(a) != len(b): return False  # @line anagram-lengths
    counts = count(a)
    for letter in b:
        if counts.get(letter, 0) == 0: return False  # @line anagram-missing
        counts[letter] -= 1  # @line anagram-take
    return True  # @line anagram-done


def first_unique(word):
    counts = count(word)
    for i, letter in enumerate(word):
        if counts[letter] == 1:  # @line unique-check
            return i  # @line unique-found
    return -1  # @line unique-none
