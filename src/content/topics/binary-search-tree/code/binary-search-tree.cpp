#include <functional>
#include <optional>

struct Node {
  int value;
  Node* left = nullptr;
  Node* right = nullptr;
  explicit Node(int value) : value(value) {}
};

class BinarySearchTree {
  Node* root = nullptr;

 public:
  Node* search(int value) {
    Node* node = root;
    while (node != nullptr) {
      if (value == node->value) return node; // @line bst-found
      if (value < node->value) node = node->left; // @line bst-left
      else node = node->right; // @line bst-right
    }
    return nullptr; // @line bst-missing
  }

  void insert(int value) {
    if (root == nullptr) {
      root = new Node(value); // @line ins-root
      return;
    }
    Node* node = root;
    while (true) {
      if (value == node->value) return; // @line ins-duplicate
      if (value < node->value) { // @line ins-left
        if (node->left == nullptr) {
          node->left = new Node(value); // @line ins-link
          return;
        }
        node = node->left; // @line ins-left
      } else { // @line ins-right
        if (node->right == nullptr) {
          node->right = new Node(value); // @line ins-link
          return;
        }
        node = node->right; // @line ins-right
      }
    }
  }

  std::optional<int> min() {
    if (root == nullptr) return std::nullopt; // @line min-empty
    Node* node = root;
    while (node->left != nullptr) node = node->left; // @line min-walk
    return node->value; // @line min-found
  }

  std::optional<int> max() {
    if (root == nullptr) return std::nullopt; // @line max-empty
    Node* node = root;
    while (node->right != nullptr) node = node->right; // @line max-walk
    return node->value; // @line max-found
  }

  void remove(int value) {
    Node* parent = nullptr;
    Node* node = root;
    while (node != nullptr && node->value != value) {
      parent = node;
      if (value < node->value) node = node->left; // @line del-left
      else node = node->right; // @line del-right
    }
    if (node == nullptr) return; // @line del-missing
    if (node->left != nullptr && node->right != nullptr) { // @line del-found
      // Two children: take the in-order successor's value.
      parent = node;
      Node* succ = node->right; // @line del-succ
      while (succ->left != nullptr) {
        parent = succ;
        succ = succ->left; // @line del-succ
      }
      node->value = succ->value; // @line del-copy
      node = succ; // @line del-copy
    }
    // Now node has at most one child: lift it into node's place.
    Node* child = node->left != nullptr ? node->left : node->right; // @line del-unlink
    if (parent == nullptr) root = child; // @line del-unlink
    else if (parent->left == node) parent->left = child; // @line del-unlink
    else parent->right = child; // @line del-unlink
    delete node;
  }

  void inorder(Node* node, const std::function<void(int)>& visit) {
    if (node == nullptr) return;
    inorder(node->left, visit); // @line in-left
    visit(node->value); // @line in-visit
    inorder(node->right, visit);
  }
};
