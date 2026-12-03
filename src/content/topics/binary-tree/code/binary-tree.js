class Node {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

function preorder(node, visit) {
  if (node === null) return;
  visit(node.value); // @line pre-visit
  preorder(node.left, visit);
  preorder(node.right, visit); // @line pre-right
}

function inorder(node, visit) {
  if (node === null) return;
  inorder(node.left, visit); // @line in-left
  visit(node.value); // @line in-visit
  inorder(node.right, visit);
}

function postorder(node, visit) {
  if (node === null) return;
  postorder(node.left, visit); // @line post-left
  postorder(node.right, visit); // @line post-right
  visit(node.value); // @line post-visit
}

function levelOrder(root, visit) {
  if (root === null) return;
  const queue = [root]; // @line level-start
  while (queue.length > 0) {
    const node = queue.shift(); // @line level-dequeue
    visit(node.value); // @line level-dequeue
    if (node.left !== null) queue.push(node.left); // @line level-enqueue
    if (node.right !== null) queue.push(node.right); // @line level-enqueue
  }
}

function inorderIterative(root, visit) {
  const stack = [];
  let cur = root;
  while (cur !== null || stack.length > 0) {
    while (cur !== null) {
      stack.push(cur); // @line iter-push
      cur = cur.left; // @line iter-push
    }
    cur = stack.pop(); // @line iter-pop
    visit(cur.value); // @line iter-pop
    cur = cur.right;
  }
}

// Adds a value at the first free spot, level by level. Returns the root.
function add(root, value) {
  const node = new Node(value);
  if (root === null) return node; // @line add-root
  const queue = [root];
  while (queue.length > 0) {
    const parent = queue.shift(); // @line add-find
    if (parent.left === null) {
      parent.left = node; // @line add-link
      return root;
    }
    if (parent.right === null) {
      parent.right = node; // @line add-link
      return root;
    }
    queue.push(parent.left, parent.right);
  }
  return root;
}
