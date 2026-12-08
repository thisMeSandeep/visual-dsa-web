// Two pointers at two speeds: slow moves one node, fast moves two.

struct Node { int value; Node* next; };

Node* middle(Node* head) {
  Node *slow = head, *fast = head; // @line mid-start
  while (fast && fast->next) {
    slow = slow->next; fast = fast->next->next; // @line mid-move
  }
  return slow; // @line mid-done
}

bool hasCycle(Node* head) {
  Node *slow = head, *fast = head; // @line cycle-start
  while (fast && fast->next) {
    slow = slow->next; fast = fast->next->next; // @line cycle-move
    if (slow == fast) return true; // @line cycle-meet
  }
  return false; // @line cycle-none
}

Node* cycleStart(Node* head) {
  Node *slow = head, *fast = head; // @line find-start
  while (fast && fast->next) {
    slow = slow->next; fast = fast->next->next; // @line find-move
    if (slow == fast) break; // @line find-meet
  }
  if (!fast || !fast->next) return nullptr; // @line find-none
  slow = head; // @line find-reset
  while (slow != fast) {
    slow = slow->next; fast = fast->next; // @line find-step
  }
  return slow; // @line find-found
}
