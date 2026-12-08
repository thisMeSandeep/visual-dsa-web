# Top k: a min-heap that never holds more than k. Its root is the one to beat.
import heapq


def k_largest(nums, k):
    heap = []  # @line k-init
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)  # @line k-push
        elif x > heap[0]:  # @line k-compare
            heapq.heapreplace(heap, x)  # @line k-replace
    return heap  # @line k-done


def kth_largest(nums, k):
    heap = k_largest(nums, k)
    return heap[0] if len(heap) == k else None  # @line k-kth


def k_most_frequent(nums, k):
    counts = {}  # @line f-init
    for x in nums:
        counts[x] = counts.get(x, 0) + 1  # @line f-count
    heap = []  # (count, number): ordered by count  # @line f-heap
    for x, c in counts.items():
        if len(heap) < k:
            heapq.heappush(heap, (c, x))  # @line f-push
        elif c > heap[0][0]:  # @line f-compare
            heapq.heapreplace(heap, (c, x))  # @line f-replace
    return [x for c, x in heap]  # @line f-done


def merge_k_sorted(lists):
    heap = []  # (value, list, index)  # @line m-init
    for i, items in enumerate(lists):
        if items:
            heapq.heappush(heap, (items[0], i, 0))  # @line m-push
    out = []
    while heap:
        value, i, j = heap[0]
        out.append(value)  # @line m-take
        if j + 1 < len(lists[i]):
            heapq.heapreplace(heap, (lists[i][j + 1], i, j + 1))  # @line m-next
        else:
            heapq.heappop(heap)  # @line m-pop
    return out  # @line m-done
