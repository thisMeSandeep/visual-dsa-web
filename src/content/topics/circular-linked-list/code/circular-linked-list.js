class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

// A singly linked list whose last node points back at the head.
// It keeps a tail pointer, so tail.next is always the head.
class CircularLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
  }

  insertHead(value) {
    this.insert(value, true);
  }

  insertTail(value) {
    this.insert(value, false);
  }

  insert(value, atHead) {
    const node = new Node(value); // @line circ-create
    if (this.head === null) {
      node.next = node; // @line circ-self
      this.head = this.tail = node; // @line circ-self
      return;
    }
    node.next = this.head; // @line circ-link
    this.tail.next = node; // @line circ-close
    if (atHead) this.head = node; // @line circ-head
    else this.tail = node; // @line circ-tail
  }

  // Walks once round from the head: the node holding value, and the one before it.
  find(value) {
    if (this.head === null) return null; // @line circ-missing
    let prev = this.tail;
    let cur = this.head;
    while (true) {
      if (cur.value === value) return { prev, cur }; // @line circ-found
      prev = cur;
      cur = cur.next; // @line circ-walk
      if (cur === this.head) return null; // @line circ-missing
    }
  }

  search(value) {
    return this.find(value)?.cur ?? null;
  }

  delete(value) {
    const found = this.find(value);
    if (found === null) return;
    const { prev, cur } = found;
    if (cur.next === cur) return void (this.head = this.tail = null); // @line circ-unlink
    prev.next = cur.next; // @line circ-unlink
    if (cur === this.head) this.head = cur.next; // @line circ-unlink
    if (cur === this.tail) this.tail = prev; // @line circ-unlink
  }

  traverse(visit) {
    if (this.head === null) return;
    let cur = this.head;
    do {
      visit(cur.value); // @line circ-visit
      cur = cur.next;
    } while (cur !== this.head); // @line circ-back
  }

  // Round-robin: serve the head, then it's the next node's turn.
  nextTurn() {
    if (this.head === null) return null;
    const served = this.head.value; // @line circ-serve
    this.tail = this.head; // @line circ-rotate
    this.head = this.head.next; // @line circ-rotate
    return served;
  }
}
