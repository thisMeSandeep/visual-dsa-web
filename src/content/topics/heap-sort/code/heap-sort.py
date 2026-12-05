# Heap sort: build a max-heap in the list, then swap the largest item to the end, round by round.


def heap_sort(items):
    n = len(items)
    # Build the max-heap in O(n): sift down every parent, last first.
    for i in range((n - 2) // 2, -1, -1):  # @line build-start
        sift_down(items, i, n)  # @line build-node
    size = n
    while size > 1:
        items[0], items[size - 1] = items[size - 1], items[0]  # @line sort-swap
        size -= 1  # @line sort-placed
        sift_down(items, 0, size)  # @line sort-sift
    return items  # @line sort-done


def sift_down(items, i, size):
    """Moves items[i] down while a child is larger. Only items[0:size] are the heap."""
    while True:
        child = 2 * i + 1
        if child >= size: return  # @line down-done
        if child + 1 < size and items[child + 1] > items[child]: child += 1  # @line down-compare
        if items[i] >= items[child]: return  # @line down-done
        items[i], items[child] = items[child], items[i]  # @line down-swap
        i = child
