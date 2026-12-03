class Deque:
    """A deque in a circular buffer. front is the slot of the front item."""

    def __init__(self, capacity):
        self.slots = [None] * capacity
        self.front = 0
        self.size = 0

    @property
    def capacity(self):
        return len(self.slots)

    def push_front(self, value):
        self.check_room()
        self.front = (self.front - 1) % self.capacity  # @line push-front
        self.slots[self.front] = value  # @line push-front
        self.size += 1  # @line push-front

    def push_back(self, value):
        self.check_room()
        self.slots[(self.front + self.size) % self.capacity] = value  # @line push-back
        self.size += 1  # @line push-back

    def pop_front(self):
        self.check_items()
        value = self.slots[self.front]  # @line read-front
        self.slots[self.front] = None  # @line pop-front
        self.front = (self.front + 1) % self.capacity  # @line pop-front
        self.size -= 1  # @line pop-front
        return value

    def pop_back(self):
        self.check_items()
        back = (self.front + self.size - 1) % self.capacity  # @line read-back
        value = self.slots[back]  # @line read-back
        self.slots[back] = None  # @line pop-back
        self.size -= 1  # @line pop-back
        return value

    def peek_front(self):
        self.check_items()
        return self.slots[self.front]  # @line peek-front

    def peek_back(self):
        self.check_items()
        return self.slots[(self.front + self.size - 1) % self.capacity]  # @line peek-back

    def check_room(self):
        if self.size == self.capacity: raise OverflowError("The deque is full")  # @line full

    def check_items(self):
        if self.size == 0: raise IndexError("The deque is empty")  # @line empty
