# Dynamic programming: work out each smaller problem once, write it in a table, build up from there.


def ways(n):
    """Climbing stairs, 1 or 2 at a time. Plain recursion: the same calls again and again."""
    if n <= 1: return 1  # @line naive-base
    return ways(n - 1) + ways(n - 2)  # @line naive-call


def ways_memo(n, memo):
    """Top down: the same recursion, with a memo of answers already worked out."""
    if n in memo: return memo[n]  # @line memo-hit
    if n <= 1: memo[n] = 1; return 1  # @line memo-base
    x, y = ways_memo(n - 1, memo), ways_memo(n - 2, memo)  # @line memo-call
    memo[n] = x + y  # @line memo-fill
    return memo[n]


def ways_table(n):
    """Bottom up: fill the table from the base cases."""
    table = [1, 1] + [0] * (n - 1)  # @line table-base
    for i in range(2, n + 1):
        table[i] = table[i - 1] + table[i - 2]  # @line table-fill
    return table[n]  # @line table-done


def knapsack(items, W):
    """0/1 knapsack: best[i][c] is the best value from the first i items with capacity c.
    Items are (weight, value) pairs; the answer is best[-1][W]."""
    best = [[0] * (W + 1) for _ in range(len(items) + 1)]  # @line ks-start
    for i, (w, v) in enumerate(items, start=1):
        for c in range(W + 1):
            if w > c: best[i][c] = best[i - 1][c]  # @line ks-heavy
            else: best[i][c] = max(best[i - 1][c], v + best[i - 1][c - w])  # @line ks-best
    return best  # @line ks-answer


def pick_items(items, best, W):
    """Reads the chosen items back from a filled table, last item first."""
    taken, c = [], W
    for i in range(len(items), 0, -1):
        if best[i][c] == best[i - 1][c]: continue  # @line ks-not
        taken.insert(0, items[i - 1]); c -= items[i - 1][0]  # @line ks-took
    return taken  # @line ks-picked


def lcs(a, b):
    """Longest common subsequence: length[i][j] is the answer for a[:i] and b[:j].
    The answer is length[-1][-1]."""
    length = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]  # @line lcs-start
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]: length[i][j] = length[i - 1][j - 1] + 1  # @line lcs-match
            else: length[i][j] = max(length[i - 1][j], length[i][j - 1])  # @line lcs-differ
    return length  # @line lcs-answer


def read_lcs(a, b, length):
    """Reads one longest common subsequence back from a filled table."""
    i, j, word = len(a), len(b), ""
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]: word = a[i - 1] + word; i -= 1; j -= 1  # @line lcs-back-match
        elif length[i - 1][j] >= length[i][j - 1]: i -= 1  # @line lcs-back-move
        else: j -= 1  # @line lcs-back-move
    return word  # @line lcs-word
