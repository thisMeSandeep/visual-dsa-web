// A deque in a circular buffer. front is the slot of the front item.
class Deque {
  constructor(capacity) {
    this.slots = new Array(capacity).fill(null);
    this.front = 0;
    this.size = 0;
  }

  get capacity() {
    return this.slots.length;
  }

  pushFront(value) {
    this.checkRoom();
    this.front = (this.front - 1 + this.capacity) % this.capacity; // @line push-front
    this.slots[this.front] = value; // @line push-front
    this.size++; // @line push-front
  }

  pushBack(value) {
    this.checkRoom();
    this.slots[(this.front + this.size) % this.capacity] = value; // @line push-back
    this.size++; // @line push-back
  }

  popFront() {
    this.checkItems();
    const value = this.slots[this.front]; // @line read-front
    this.slots[this.front] = null; // @line pop-front
    this.front = (this.front + 1) % this.capacity; // @line pop-front
    this.size--; // @line pop-front
    return value;
  }

  popBack() {
    this.checkItems();
    const back = (this.front + this.size - 1) % this.capacity; // @line read-back
    const value = this.slots[back]; // @line read-back
    this.slots[back] = null; // @line pop-back
    this.size--; // @line pop-back
    return value;
  }

  peekFront() {
    this.checkItems();
    return this.slots[this.front]; // @line peek-front
  }

  peekBack() {
    this.checkItems();
    return this.slots[(this.front + this.size - 1) % this.capacity]; // @line peek-back
  }

  checkRoom() {
    if (this.size === this.capacity) throw new Error('The deque is full'); // @line full
  }

  checkItems() {
    if (this.size === 0) throw new Error('The deque is empty'); // @line empty
  }
}
