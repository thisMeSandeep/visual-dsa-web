# A min-heap kept in a list. For a max-heap, flip each < and <=.


def parent(i):
    return (i - 1) // 2


class MinHeap:
    def __init__(self):
        self.items = []

    def insert(self, value):
        self.items.append(value)  # @line ins-append
        self.sift_up(len(self.items) - 1)

    def sift_up(self, i):
        items = self.items
        while i > 0:
            p = parent(i)  # @line up-compare
            if items[p] <= items[i]: return  # @line up-done
            items[i], items[p] = items[p], items[i]  # @line up-swap
            i = p

    def extract(self):
        if not self.items: return None  # @line ext-empty
        top = self.items[0]  # @line ext-root
        last = self.items.pop()  # @line ext-move
        if self.items:
            self.items[0] = last  # @line ext-move
            self.sift_down(0)
        return top

    def sift_down(self, i):
        items = self.items
        while True:
            child = 2 * i + 1
            if child >= len(items): return  # @line down-done
            if child + 1 < len(items) and items[child + 1] < items[child]: child += 1  # @line down-compare
            if items[i] <= items[child]: return  # @line down-done
            items[i], items[child] = items[child], items[i]  # @line down-swap
            i = child

    def peek(self):
        if not self.items: return None  # @line peek-empty
        return self.items[0]  # @line peek-read

    @staticmethod
    def build(values):
        """Builds a heap from any list in O(n): sift down every parent, last first."""
        heap = MinHeap()
        heap.items = list(values)  # @line build-start
        for i in range(parent(len(heap.items) - 1), -1, -1):
            heap.sift_down(i)  # @line build-node
        return heap
