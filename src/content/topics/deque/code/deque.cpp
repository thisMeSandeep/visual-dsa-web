#include <stdexcept>
#include <vector>

// A deque in a circular buffer. front is the slot of the front item.
class Deque {
  std::vector<int> slots;
  int front = 0;
  int size = 0;

  int capacity() const { return static_cast<int>(slots.size()); }

  void checkRoom() const {
    if (size == capacity()) throw std::overflow_error("The deque is full"); // @line full
  }

  void checkItems() const {
    if (size == 0) throw std::out_of_range("The deque is empty"); // @line empty
  }

 public:
  explicit Deque(int capacity) : slots(capacity) {}

  void pushFront(int value) {
    checkRoom();
    front = (front - 1 + capacity()) % capacity(); // @line push-front
    slots[front] = value; // @line push-front
    size++; // @line push-front
  }

  void pushBack(int value) {
    checkRoom();
    slots[(front + size) % capacity()] = value; // @line push-back
    size++; // @line push-back
  }

  int popFront() {
    checkItems();
    int value = slots[front]; // @line read-front
    front = (front + 1) % capacity(); // @line pop-front
    size--; // @line pop-front
    return value;
  }

  int popBack() {
    checkItems();
    int back = (front + size - 1) % capacity(); // @line read-back
    int value = slots[back]; // @line read-back
    size--; // @line pop-back
    return value;
  }

  int peekFront() const {
    checkItems();
    return slots[front]; // @line peek-front
  }

  int peekBack() const {
    checkItems();
    return slots[(front + size - 1) % capacity()]; // @line peek-back
  }
};
