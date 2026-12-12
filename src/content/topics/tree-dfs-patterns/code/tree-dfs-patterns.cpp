// One walk, depth first: pass what's above down, return what's below up.
// The shape never changes: empty node, left, right, combine.
#include <algorithm>
using namespace std;

struct Node {
    int value;
    Node* left = nullptr;
    Node* right = nullptr;
};

// Down: each call is given what its path still needs.
bool hasPathSum(Node* node, int need) {
    if (!node) return false; // @line ps-null
    if (!node->left && !node->right) return node->value == need; // @line ps-leaf
    int rest = need - node->value; // @line ps-down
    return hasPathSum(node->left, rest) || hasPathSum(node->right, rest); // @line ps-up
}

// Up: each call returns its height, in levels.
int height(Node* node) {
    if (!node) return 0; // @line h-null
    int left = height(node->left); // @line h-down
    int right = height(node->right); // @line h-down
    return 1 + max(left, right); // @line h-up
}

// Both: return the height, but record the best path on the way.
int walk(Node* node, int& best) {
    if (!node) return 0;
    int left = walk(node->left, best); // @line d-down
    int right = walk(node->right, best); // @line d-down
    best = max(best, left + right); // @line d-best
    return 1 + max(left, right); // @line d-up
}

int diameter(Node* root) {
    int best = 0; // @line d-start
    walk(root, best);
    return best; // @line d-done
}

// Up: each call returns the node it found below it, or nullptr.
Node* lowestCommonAncestor(Node* node, Node* p, Node* q) {
    if (!node) return nullptr; // @line l-null
    if (node == p || node == q) return node; // @line l-hit
    Node* left = lowestCommonAncestor(node->left, p, q); // @line l-down
    Node* right = lowestCommonAncestor(node->right, p, q); // @line l-down
    if (left && right) return node; // @line l-both
    return left ? left : right; // @line l-up
}
