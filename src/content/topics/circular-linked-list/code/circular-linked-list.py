class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


class CircularLinkedList:
    """A singly linked list whose last node points back at the head.
    It keeps a tail pointer, so tail.next is always the head."""

    def __init__(self):
        self.head = None
        self.tail = None

    def insert_head(self, value):
        self.insert(value, at_head=True)

    def insert_tail(self, value):
        self.insert(value, at_head=False)

    def insert(self, value, at_head):
        node = Node(value)  # @line circ-create
        if self.head is None:
            node.next = node  # @line circ-self
            self.head = self.tail = node  # @line circ-self
            return
        node.next = self.head  # @line circ-link
        self.tail.next = node  # @line circ-close
        if at_head: self.head = node  # @line circ-head
        else: self.tail = node  # @line circ-tail

    def find(self, value):
        """Walks once round from the head: the node holding value, and the one before it."""
        if self.head is None: return None  # @line circ-missing
        prev, cur = self.tail, self.head
        while True:
            if cur.value == value: return prev, cur  # @line circ-found
            prev = cur
            cur = cur.next  # @line circ-walk
            if cur is self.head: return None  # @line circ-missing

    def search(self, value):
        found = self.find(value)
        return found[1] if found else None

    def delete(self, value):
        found = self.find(value)
        if found is None:
            return
        prev, cur = found
        if cur.next is cur: self.head = self.tail = None; return  # @line circ-unlink
        prev.next = cur.next  # @line circ-unlink
        if cur is self.head: self.head = cur.next  # @line circ-unlink
        if cur is self.tail: self.tail = prev  # @line circ-unlink

    def traverse(self, visit):
        if self.head is None:
            return
        cur = self.head
        while True:
            visit(cur.value)  # @line circ-visit
            cur = cur.next
            if cur is self.head: break  # @line circ-back

    def next_turn(self):
        """Round-robin: serve the head, then it's the next node's turn."""
        if self.head is None:
            return None
        served = self.head.value  # @line circ-serve
        self.tail = self.head  # @line circ-rotate
        self.head = self.head.next  # @line circ-rotate
        return served
