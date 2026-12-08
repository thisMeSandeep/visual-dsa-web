# Running totals once, then any range sum is one subtraction.

def build(a):
    prefix = [0]  # @line build-start
    for x in a:
        prefix.append(prefix[-1] + x)  # @line build-add
    return prefix  # @line build-done


# Indices l to r, both included. prefix comes from build(a).
def range_sum(prefix, l, r):  # @line range-start
    high, low = prefix[r + 1], prefix[l]  # @line range-look
    return high - low  # @line range-answer


# How many subarrays add up to k. Numbers may be negative.
def count_k(a, k):
    seen = {0: 1}  # @line sumk-start
    total = count = 0
    for x in a:
        total += x
        count += seen.get(total - k, 0)  # @line sumk-look
        seen[total] = seen.get(total, 0) + 1  # @line sumk-store
    return count  # @line sumk-done
