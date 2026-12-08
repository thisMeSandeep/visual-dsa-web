# Items wait on a stack kept in order until the item that answers them arrives.

# -1 means nothing bigger comes after it.
def next_greater(a):
    answer, stack = [-1] * len(a), []  # @line next-start
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            answer[stack.pop()] = x  # @line next-pop
        stack.append(i)  # @line next-push
    return answer  # @line next-done


# 0 means no warmer day comes.
def days_until_warmer(t):
    answer, stack = [0] * len(t), []  # @line warm-start
    for i, x in enumerate(t):
        while stack and t[stack[-1]] < x:
            j = stack.pop()
            answer[j] = i - j  # @line warm-pop
        stack.append(i)  # @line warm-push
    return answer  # @line warm-done


def largest_rectangle(h):
    best, stack = 0, []  # @line rect-start
    for i in range(len(h) + 1):
        height = h[i] if i < len(h) else 0  # @line rect-end
        while stack and h[stack[-1]] > height:
            top = h[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, top * (i - left - 1))  # @line rect-pop
        stack.append(i)  # @line rect-push
    return best  # @line rect-done
