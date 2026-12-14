# Backtracking: choose, explore, undo. One path grows and shrinks as the search goes.


# Every subset. Only items after the last one can come next, so none is made twice.
def subsets(items):
    answers, path = [], []

    def explore(start):
        answers.append(path[:])  # @line sub-save
        for i in range(start, len(items)):
            path.append(items[i])  # @line sub-choose
            explore(i + 1)  # @line sub-explore
            path.pop()  # @line sub-undo

    explore(0)
    return answers  # @line sub-done


# Every order. Any item not in the path can come next; a full path is an answer.
def permutations(items):
    answers, path = [], []  # @line perm-start

    def explore():
        if len(path) == len(items):
            answers.append(path[:])  # @line perm-save
            return
        for item in items:
            if item in path:
                continue
            path.append(item)  # @line perm-choose
            explore()
            path.pop()  # @line perm-undo

    explore()
    return answers  # @line perm-done


# Numbers that add up to target, each used once. Too big a number ends the loop.
def combination_sum(numbers, target):
    numbers = sorted(numbers)  # @line sum-start
    answers, path = [], []  # @line sum-start

    def explore(start, left):
        if left == 0:
            answers.append(path[:])  # @line sum-save
            return
        for i in range(start, len(numbers)):
            if numbers[i] > left:
                break  # @line sum-cut
            path.append(numbers[i])  # @line sum-choose
            explore(i + 1, left - numbers[i])
            path.pop()  # @line sum-undo

    explore(0, target)
    return answers  # @line sum-done


# One queen per row, none attacking another. Stops at the first answer.
def place_queens(n):
    queens = []  # the column of the queen in each row  # @line queen-start

    def is_safe(row, col):
        return all(c != col and abs(c - col) != row - r for r, c in enumerate(queens))

    def explore(row):
        if row == n:
            return True  # @line queen-done
        for col in range(n):
            if not is_safe(row, col):
                continue  # @line queen-safe
            queens.append(col)  # @line queen-place
            if explore(row + 1):
                return True
            queens.pop()  # @line queen-undo
        return False  # @line queen-none

    return queens if explore(0) else None
