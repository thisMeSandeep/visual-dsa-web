/**
 * Runs tree operations (ALGORITHM-CATALOG T1, T2, T4): traversals work on any binary tree; search,
 * insert, delete, min and max need a binary search tree (an AVL tree rebalances after insert and
 * delete, and can show its balance factors); add grows a plain tree level by level.
 */
import { runTrace } from '../../core/tracer';
import type { Trace } from '../../core/types';
import * as avl from './avl';
import { extreme, insert, remove, search } from './bst';
import { describeTree } from './describe';
import type { TreeModel } from './model';
import { treeToScene } from './to-scene';
import { add, depthFirst, inorderIterative, levelOrder, parts } from './traversals';

export type TreeOperation =
  | { type: 'parts' }
  | { type: 'preorder' }
  | { type: 'inorder' }
  | { type: 'postorder' }
  | { type: 'levelOrder' }
  | { type: 'inorderIterative' }
  | { type: 'add'; value: string }
  | { type: 'insert'; value: string }
  | { type: 'search'; value: string }
  | { type: 'delete'; value: string }
  | { type: 'min' }
  | { type: 'max' }
  | { type: 'balances' };

/** Runs one operation on `model`: the trace to play, and the tree to continue from. */
export function traceTree(
  model: TreeModel,
  operation: TreeOperation,
): { trace: Trace<string | undefined>; model: TreeModel } {
  return runTrace(
    { operation: `tree.${operation.type}`, model, toScene: treeToScene, describe: describeTree },
    (t): string | undefined => {
      switch (operation.type) {
        case 'parts':
          parts(t);
          return undefined;
        case 'preorder':
          depthFirst(t, 'pre');
          return undefined;
        case 'inorder':
          depthFirst(t, 'in');
          return undefined;
        case 'postorder':
          depthFirst(t, 'post');
          return undefined;
        case 'levelOrder':
          levelOrder(t);
          return undefined;
        case 'inorderIterative':
          inorderIterative(t);
          return undefined;
        case 'add':
          add(t, operation.value);
          return undefined;
        case 'insert':
          if (t.model.balanced) avl.insert(t, operation.value);
          else insert(t, operation.value);
          return undefined;
        case 'search':
          return search(t, operation.value);
        case 'delete':
          if (t.model.balanced) avl.remove(t, operation.value);
          else remove(t, operation.value);
          return undefined;
        case 'balances':
          avl.balances(t);
          return undefined;
        case 'min':
          return extreme(t, 'min');
        case 'max':
          return extreme(t, 'max');
      }
    },
  );
}
