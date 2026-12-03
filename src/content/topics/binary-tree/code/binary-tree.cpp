#include <functional>
#include <queue>
#include <stack>

struct Node {
  int value;
  Node* left = nullptr;
  Node* right = nullptr;
  explicit Node(int value) : value(value) {}
};

using Visit = std::function<void(int)>;

void preorder(Node* node, const Visit& visit) {
  if (node == nullptr) return;
  visit(node->value); // @line pre-visit
  preorder(node->left, visit);
  preorder(node->right, visit); // @line pre-right
}

void inorder(Node* node, const Visit& visit) {
  if (node == nullptr) return;
  inorder(node->left, visit); // @line in-left
  visit(node->value); // @line in-visit
  inorder(node->right, visit);
}

void postorder(Node* node, const Visit& visit) {
  if (node == nullptr) return;
  postorder(node->left, visit); // @line post-left
  postorder(node->right, visit); // @line post-right
  visit(node->value); // @line post-visit
}

void levelOrder(Node* root, const Visit& visit) {
  if (root == nullptr) return;
  std::queue<Node*> queue;
  queue.push(root); // @line level-start
  while (!queue.empty()) {
    Node* node = queue.front(); // @line level-dequeue
    queue.pop(); // @line level-dequeue
    visit(node->value); // @line level-dequeue
    if (node->left != nullptr) queue.push(node->left); // @line level-enqueue
    if (node->right != nullptr) queue.push(node->right); // @line level-enqueue
  }
}

void inorderIterative(Node* root, const Visit& visit) {
  std::stack<Node*> stack;
  Node* cur = root;
  while (cur != nullptr || !stack.empty()) {
    while (cur != nullptr) {
      stack.push(cur); // @line iter-push
      cur = cur->left; // @line iter-push
    }
    cur = stack.top(); // @line iter-pop
    stack.pop(); // @line iter-pop
    visit(cur->value); // @line iter-pop
    cur = cur->right;
  }
}

// Adds a value at the first free spot, level by level. Returns the root.
Node* add(Node* root, int value) {
  Node* node = new Node(value);
  if (root == nullptr) return node; // @line add-root
  std::queue<Node*> queue;
  queue.push(root);
  while (!queue.empty()) {
    Node* parent = queue.front(); // @line add-find
    queue.pop();
    if (parent->left == nullptr) {
      parent->left = node; // @line add-link
      return root;
    }
    if (parent->right == nullptr) {
      parent->right = node; // @line add-link
      return root;
    }
    queue.push(parent->left);
    queue.push(parent->right);
  }
  return root;
}
