class Node {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1; // a leaf is 1 tall, an empty subtree 0
  }
}

const height = (node) => (node === null ? 0 : node.height);
const balanceOf = (node) => height(node.left) - height(node.right);
const update = (node) => {
  node.height = 1 + Math.max(height(node.left), height(node.right));
};

class AvlTree {
  constructor() {
    this.root = null;
  }

  insert(value) {
    if (this.root === null) this.root = new Node(value); // @line ins-root
    else this.root = this.insertAt(this.root, value);
  }

  insertAt(node, value) {
    if (node === null) return new Node(value); // @line ins-link
    if (value < node.value) node.left = this.insertAt(node.left, value); // @line ins-left
    else if (value > node.value) node.right = this.insertAt(node.right, value); // @line ins-right
    else return node; // @line ins-duplicate
    return this.rebalance(node);
  }

  rebalance(node) {
    update(node); // @line avl-update
    const balance = balanceOf(node); // @line avl-update
    if (balance > 1) {
      if (balanceOf(node.left) < 0) node.left = this.rotateLeft(node.left); // @line avl-lr
      return this.rotateRight(node); // @line avl-ll
    }
    if (balance < -1) {
      if (balanceOf(node.right) > 0) node.right = this.rotateRight(node.right); // @line avl-rl
      return this.rotateLeft(node); // @line avl-rr
    }
    return node;
  }

  rotateRight(z) {
    const y = z.left;
    z.left = y.right;
    y.right = z; // @line rot-right
    update(z);
    update(y);
    return y;
  }

  rotateLeft(z) {
    const y = z.right;
    z.right = y.left;
    y.left = z; // @line rot-left
    update(z);
    update(y);
    return y;
  }

  delete(value) {
    this.root = this.deleteAt(this.root, value);
  }

  deleteAt(node, value) {
    if (node === null) return null; // @line del-missing
    if (value < node.value) node.left = this.deleteAt(node.left, value); // @line del-left
    else if (value > node.value) node.right = this.deleteAt(node.right, value); // @line del-right
    else {
      if (node.left === null || node.right === null) { // @line del-found
        return node.left !== null ? node.left : node.right; // @line del-unlink
      }
      let succ = node.right; // @line del-succ
      while (succ.left !== null) succ = succ.left; // @line del-succ
      node.value = succ.value; // @line del-copy
      node.right = this.deleteAt(node.right, succ.value); // @line del-copy
    }
    return this.rebalance(node);
  }

  search(value) {
    let node = this.root;
    while (node !== null) {
      if (value === node.value) return node; // @line bst-found
      if (value < node.value) node = node.left; // @line bst-left
      else node = node.right; // @line bst-right
    }
    return null; // @line bst-missing
  }
}
