#include <functional>
#include <optional>

struct Node {
  int value;
  Node* next = nullptr;
  explicit Node(int value) : value(value) {}
};

// A singly linked list whose last node points back at the head.
// It keeps a tail pointer, so tail->next is always the head.
class CircularLinkedList {
  Node* head = nullptr;
  Node* tail = nullptr;

  void insert(int value, bool atHead) {
    Node* node = new Node(value); // @line circ-create
    if (head == nullptr) {
      node->next = node; // @line circ-self
      head = tail = node; // @line circ-self
      return;
    }
    node->next = head; // @line circ-link
    tail->next = node; // @line circ-close
    if (atHead) head = node; // @line circ-head
    else tail = node; // @line circ-tail
  }

  // Walks once round from the head: the node before the one holding value, or nullptr.
  Node* findPrev(int value) {
    if (head == nullptr) return nullptr; // @line circ-missing
    Node* prev = tail;
    Node* cur = head;
    while (true) {
      if (cur->value == value) return prev; // @line circ-found
      prev = cur;
      cur = cur->next; // @line circ-walk
      if (cur == head) return nullptr; // @line circ-missing
    }
  }

 public:
  void insertHead(int value) { insert(value, true); }
  void insertTail(int value) { insert(value, false); }

  bool search(int value) { return findPrev(value) != nullptr; }

  void remove(int value) {
    Node* prev = findPrev(value);
    if (prev == nullptr) return;
    Node* cur = prev->next;
    if (cur->next == cur) { head = tail = nullptr; delete cur; return; } // @line circ-unlink
    prev->next = cur->next; // @line circ-unlink
    if (cur == head) head = cur->next; // @line circ-unlink
    if (cur == tail) tail = prev; // @line circ-unlink
    delete cur;
  }

  void traverse(const std::function<void(int)>& visit) {
    if (head == nullptr) return;
    Node* cur = head;
    do {
      visit(cur->value); // @line circ-visit
      cur = cur->next;
    } while (cur != head); // @line circ-back
  }

  // Round-robin: serve the head, then it's the next node's turn.
  std::optional<int> nextTurn() {
    if (head == nullptr) return std::nullopt;
    int served = head->value; // @line circ-serve
    tail = head; // @line circ-rotate
    head = head->next; // @line circ-rotate
    return served;
  }
};
