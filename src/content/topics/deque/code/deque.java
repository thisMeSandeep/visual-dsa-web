// A deque in a circular buffer. front is the slot of the front item.
class Deque {
    private final int[] slots;
    private int front = 0;
    private int size = 0;

    Deque(int capacity) {
        slots = new int[capacity];
    }

    void pushFront(int value) {
        checkRoom();
        front = (front - 1 + slots.length) % slots.length; // @line push-front
        slots[front] = value; // @line push-front
        size++; // @line push-front
    }

    void pushBack(int value) {
        checkRoom();
        slots[(front + size) % slots.length] = value; // @line push-back
        size++; // @line push-back
    }

    int popFront() {
        checkItems();
        int value = slots[front]; // @line read-front
        slots[front] = 0; // @line pop-front
        front = (front + 1) % slots.length; // @line pop-front
        size--; // @line pop-front
        return value;
    }

    int popBack() {
        checkItems();
        int back = (front + size - 1) % slots.length; // @line read-back
        int value = slots[back]; // @line read-back
        slots[back] = 0; // @line pop-back
        size--; // @line pop-back
        return value;
    }

    int peekFront() {
        checkItems();
        return slots[front]; // @line peek-front
    }

    int peekBack() {
        checkItems();
        return slots[(front + size - 1) % slots.length]; // @line peek-back
    }

    private void checkRoom() {
        if (size == slots.length) throw new IllegalStateException("The deque is full"); // @line full
    }

    private void checkItems() {
        if (size == 0) throw new IllegalStateException("The deque is empty"); // @line empty
    }
}
