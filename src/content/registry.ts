/**
 * Every topic the app knows about. Metas are small and loaded up front (Home lists them all).
 * Lessons, sandboxes, quizzes and reference sheets are registered here under their topic ids.
 */
import type { LessonRecipeInput } from '@/engine/lesson/recipe';

import type {
  LessonRecipe,
  Quiz,
  Reference,
  SandboxConfig,
  TopicCategory,
  TopicMeta,
} from './schema';
import { PATH_CATEGORIES } from './schema';
import { lesson as unionFindLesson } from './topics/union-find/lesson';
import { meta as unionFind } from './topics/union-find/meta';
import { quiz as unionFindQuiz } from './topics/union-find/quiz';
import { reference as unionFindReference } from './topics/union-find/reference';
import { sandbox as unionFindSandbox } from './topics/union-find/sandbox';
import { lesson as backtrackingLesson } from './topics/backtracking/lesson';
import { meta as backtracking } from './topics/backtracking/meta';
import { quiz as backtrackingQuiz } from './topics/backtracking/quiz';
import { reference as backtrackingReference } from './topics/backtracking/reference';
import { sandbox as backtrackingSandbox } from './topics/backtracking/sandbox';
import { lesson as arrayLesson } from './topics/array/lesson';
import { meta as array } from './topics/array/meta';
import { reference as arrayReference } from './topics/array/reference';
import { quiz as arrayQuiz } from './topics/array/quiz';
import { sandbox as arraySandbox } from './topics/array/sandbox';
import { lesson as binarySearchLesson } from './topics/binary-search/lesson';
import { meta as binarySearch } from './topics/binary-search/meta';
import { reference as binarySearchReference } from './topics/binary-search/reference';
import { quiz as binarySearchQuiz } from './topics/binary-search/quiz';
import { sandbox as binarySearchSandbox } from './topics/binary-search/sandbox';
import { lesson as binaryTreeLesson } from './topics/binary-tree/lesson';
import { meta as binaryTree } from './topics/binary-tree/meta';
import { reference as binaryTreeReference } from './topics/binary-tree/reference';
import { quiz as binaryTreeQuiz } from './topics/binary-tree/quiz';
import { sandbox as binaryTreeSandbox } from './topics/binary-tree/sandbox';
import { lesson as binarySearchTreeLesson } from './topics/binary-search-tree/lesson';
import { meta as binarySearchTree } from './topics/binary-search-tree/meta';
import { reference as binarySearchTreeReference } from './topics/binary-search-tree/reference';
import { quiz as binarySearchTreeQuiz } from './topics/binary-search-tree/quiz';
import { sandbox as binarySearchTreeSandbox } from './topics/binary-search-tree/sandbox';
import { lesson as heapLesson } from './topics/heap/lesson';
import { meta as heap } from './topics/heap/meta';
import { reference as heapReference } from './topics/heap/reference';
import { quiz as heapQuiz } from './topics/heap/quiz';
import { sandbox as heapSandbox } from './topics/heap/sandbox';
import { lesson as avlTreeLesson } from './topics/avl-tree/lesson';
import { meta as avlTree } from './topics/avl-tree/meta';
import { reference as avlTreeReference } from './topics/avl-tree/reference';
import { quiz as avlTreeQuiz } from './topics/avl-tree/quiz';
import { sandbox as avlTreeSandbox } from './topics/avl-tree/sandbox';
import { lesson as circularLinkedListLesson } from './topics/circular-linked-list/lesson';
import { meta as circularLinkedList } from './topics/circular-linked-list/meta';
import { reference as circularLinkedListReference } from './topics/circular-linked-list/reference';
import { quiz as circularLinkedListQuiz } from './topics/circular-linked-list/quiz';
import { sandbox as circularLinkedListSandbox } from './topics/circular-linked-list/sandbox';
import { lesson as dequeLesson } from './topics/deque/lesson';
import { meta as deque } from './topics/deque/meta';
import { reference as dequeReference } from './topics/deque/reference';
import { quiz as dequeQuiz } from './topics/deque/quiz';
import { sandbox as dequeSandbox } from './topics/deque/sandbox';
import { lesson as graphBasicsLesson } from './topics/graph-basics/lesson';
import { meta as graphBasics } from './topics/graph-basics/meta';
import { reference as graphBasicsReference } from './topics/graph-basics/reference';
import { quiz as graphBasicsQuiz } from './topics/graph-basics/quiz';
import { sandbox as graphBasicsSandbox } from './topics/graph-basics/sandbox';
import { lesson as breadthFirstSearchLesson } from './topics/breadth-first-search/lesson';
import { meta as breadthFirstSearch } from './topics/breadth-first-search/meta';
import { reference as breadthFirstSearchReference } from './topics/breadth-first-search/reference';
import { quiz as breadthFirstSearchQuiz } from './topics/breadth-first-search/quiz';
import { sandbox as breadthFirstSearchSandbox } from './topics/breadth-first-search/sandbox';
import { lesson as depthFirstSearchLesson } from './topics/depth-first-search/lesson';
import { meta as depthFirstSearch } from './topics/depth-first-search/meta';
import { reference as depthFirstSearchReference } from './topics/depth-first-search/reference';
import { quiz as depthFirstSearchQuiz } from './topics/depth-first-search/quiz';
import { sandbox as depthFirstSearchSandbox } from './topics/depth-first-search/sandbox';
import { lesson as topologicalSortLesson } from './topics/topological-sort/lesson';
import { meta as topologicalSort } from './topics/topological-sort/meta';
import { reference as topologicalSortReference } from './topics/topological-sort/reference';
import { quiz as topologicalSortQuiz } from './topics/topological-sort/quiz';
import { sandbox as topologicalSortSandbox } from './topics/topological-sort/sandbox';
import { lesson as dijkstraLesson } from './topics/dijkstra/lesson';
import { meta as dijkstra } from './topics/dijkstra/meta';
import { reference as dijkstraReference } from './topics/dijkstra/reference';
import { quiz as dijkstraQuiz } from './topics/dijkstra/quiz';
import { sandbox as dijkstraSandbox } from './topics/dijkstra/sandbox';
import { lesson as minimumSpanningTreeLesson } from './topics/minimum-spanning-tree/lesson';
import { meta as minimumSpanningTree } from './topics/minimum-spanning-tree/meta';
import { reference as minimumSpanningTreeReference } from './topics/minimum-spanning-tree/reference';
import { quiz as minimumSpanningTreeQuiz } from './topics/minimum-spanning-tree/quiz';
import { sandbox as minimumSpanningTreeSandbox } from './topics/minimum-spanning-tree/sandbox';
import { lesson as bigOLesson } from './topics/big-o/lesson';
import { meta as bigO } from './topics/big-o/meta';
import { reference as bigOReference } from './topics/big-o/reference';
import { quiz as bigOQuiz } from './topics/big-o/quiz';
import { sandbox as bigOSandbox } from './topics/big-o/sandbox';
import { lesson as bubbleSortLesson } from './topics/bubble-sort/lesson';
import { meta as bubbleSort } from './topics/bubble-sort/meta';
import { reference as bubbleSortReference } from './topics/bubble-sort/reference';
import { quiz as bubbleSortQuiz } from './topics/bubble-sort/quiz';
import { sandbox as bubbleSortSandbox } from './topics/bubble-sort/sandbox';
import { lesson as recursionLesson } from './topics/recursion/lesson';
import { meta as recursion } from './topics/recursion/meta';
import { reference as recursionReference } from './topics/recursion/reference';
import { quiz as recursionQuiz } from './topics/recursion/quiz';
import { sandbox as recursionSandbox } from './topics/recursion/sandbox';
import { lesson as selectionSortLesson } from './topics/selection-sort/lesson';
import { meta as selectionSort } from './topics/selection-sort/meta';
import { reference as selectionSortReference } from './topics/selection-sort/reference';
import { quiz as selectionSortQuiz } from './topics/selection-sort/quiz';
import { sandbox as selectionSortSandbox } from './topics/selection-sort/sandbox';
import { lesson as insertionSortLesson } from './topics/insertion-sort/lesson';
import { meta as insertionSort } from './topics/insertion-sort/meta';
import { reference as insertionSortReference } from './topics/insertion-sort/reference';
import { quiz as insertionSortQuiz } from './topics/insertion-sort/quiz';
import { sandbox as insertionSortSandbox } from './topics/insertion-sort/sandbox';
import { lesson as doublyLinkedListLesson } from './topics/doubly-linked-list/lesson';
import { meta as doublyLinkedList } from './topics/doubly-linked-list/meta';
import { reference as doublyLinkedListReference } from './topics/doubly-linked-list/reference';
import { quiz as doublyLinkedListQuiz } from './topics/doubly-linked-list/quiz';
import { sandbox as doublyLinkedListSandbox } from './topics/doubly-linked-list/sandbox';
import { lesson as hashTableLesson } from './topics/hash-table/lesson';
import { meta as hashTable } from './topics/hash-table/meta';
import { reference as hashTableReference } from './topics/hash-table/reference';
import { quiz as hashTableQuiz } from './topics/hash-table/quiz';
import { sandbox as hashTableSandbox } from './topics/hash-table/sandbox';
import { lesson as mergeSortLesson } from './topics/merge-sort/lesson';
import { meta as mergeSort } from './topics/merge-sort/meta';
import { reference as mergeSortReference } from './topics/merge-sort/reference';
import { quiz as mergeSortQuiz } from './topics/merge-sort/quiz';
import { sandbox as mergeSortSandbox } from './topics/merge-sort/sandbox';
import { lesson as quickSortLesson } from './topics/quick-sort/lesson';
import { meta as quickSort } from './topics/quick-sort/meta';
import { reference as quickSortReference } from './topics/quick-sort/reference';
import { quiz as quickSortQuiz } from './topics/quick-sort/quiz';
import { sandbox as quickSortSandbox } from './topics/quick-sort/sandbox';
import { lesson as heapSortLesson } from './topics/heap-sort/lesson';
import { meta as heapSort } from './topics/heap-sort/meta';
import { reference as heapSortReference } from './topics/heap-sort/reference';
import { quiz as heapSortQuiz } from './topics/heap-sort/quiz';
import { sandbox as heapSortSandbox } from './topics/heap-sort/sandbox';
import { lesson as queueLesson } from './topics/queue/lesson';
import { meta as queue } from './topics/queue/meta';
import { reference as queueReference } from './topics/queue/reference';
import { quiz as queueQuiz } from './topics/queue/quiz';
import { sandbox as queueSandbox } from './topics/queue/sandbox';
import { lesson as singlyLinkedListLesson } from './topics/singly-linked-list/lesson';
import { meta as singlyLinkedList } from './topics/singly-linked-list/meta';
import { reference as singlyLinkedListReference } from './topics/singly-linked-list/reference';
import { quiz as singlyLinkedListQuiz } from './topics/singly-linked-list/quiz';
import { sandbox as singlyLinkedListSandbox } from './topics/singly-linked-list/sandbox';
import { lesson as twoPointersLesson } from './topics/two-pointers/lesson';
import { meta as twoPointers } from './topics/two-pointers/meta';
import { reference as twoPointersReference } from './topics/two-pointers/reference';
import { quiz as twoPointersQuiz } from './topics/two-pointers/quiz';
import { sandbox as twoPointersSandbox } from './topics/two-pointers/sandbox';
import { lesson as fastSlowPointersLesson } from './topics/fast-slow-pointers/lesson';
import { meta as fastSlowPointers } from './topics/fast-slow-pointers/meta';
import { quiz as fastSlowPointersQuiz } from './topics/fast-slow-pointers/quiz';
import { reference as fastSlowPointersReference } from './topics/fast-slow-pointers/reference';
import { sandbox as fastSlowPointersSandbox } from './topics/fast-slow-pointers/sandbox';
import { lesson as hashMapLookupsLesson } from './topics/hash-map-lookups/lesson';
import { lesson as listReversalLesson } from './topics/list-reversal/lesson';
import { lesson as modifiedBinarySearchLesson } from './topics/modified-binary-search/lesson';
import { meta as modifiedBinarySearch } from './topics/modified-binary-search/meta';
import { quiz as modifiedBinarySearchQuiz } from './topics/modified-binary-search/quiz';
import { reference as modifiedBinarySearchReference } from './topics/modified-binary-search/reference';
import { sandbox as modifiedBinarySearchSandbox } from './topics/modified-binary-search/sandbox';
import { lesson as topKElementsLesson } from './topics/top-k-elements/lesson';
import { meta as topKElements } from './topics/top-k-elements/meta';
import { quiz as topKElementsQuiz } from './topics/top-k-elements/quiz';
import { reference as topKElementsReference } from './topics/top-k-elements/reference';
import { sandbox as topKElementsSandbox } from './topics/top-k-elements/sandbox';
import { lesson as treeDfsPatternsLesson } from './topics/tree-dfs-patterns/lesson';
import { meta as treeDfsPatterns } from './topics/tree-dfs-patterns/meta';
import { quiz as treeDfsPatternsQuiz } from './topics/tree-dfs-patterns/quiz';
import { reference as treeDfsPatternsReference } from './topics/tree-dfs-patterns/reference';
import { sandbox as treeDfsPatternsSandbox } from './topics/tree-dfs-patterns/sandbox';
import { lesson as mergeIntervalsLesson } from './topics/merge-intervals/lesson';
import { meta as mergeIntervals } from './topics/merge-intervals/meta';
import { quiz as mergeIntervalsQuiz } from './topics/merge-intervals/quiz';
import { reference as mergeIntervalsReference } from './topics/merge-intervals/reference';
import { sandbox as mergeIntervalsSandbox } from './topics/merge-intervals/sandbox';
import { lesson as gridTraversalLesson } from './topics/grid-traversal/lesson';
import { meta as gridTraversal } from './topics/grid-traversal/meta';
import { quiz as gridTraversalQuiz } from './topics/grid-traversal/quiz';
import { reference as gridTraversalReference } from './topics/grid-traversal/reference';
import { sandbox as gridTraversalSandbox } from './topics/grid-traversal/sandbox';
import { meta as listReversal } from './topics/list-reversal/meta';
import { quiz as listReversalQuiz } from './topics/list-reversal/quiz';
import { reference as listReversalReference } from './topics/list-reversal/reference';
import { sandbox as listReversalSandbox } from './topics/list-reversal/sandbox';
import { meta as hashMapLookups } from './topics/hash-map-lookups/meta';
import { quiz as hashMapLookupsQuiz } from './topics/hash-map-lookups/quiz';
import { reference as hashMapLookupsReference } from './topics/hash-map-lookups/reference';
import { sandbox as hashMapLookupsSandbox } from './topics/hash-map-lookups/sandbox';
import { lesson as monotonicStackLesson } from './topics/monotonic-stack/lesson';
import { meta as monotonicStack } from './topics/monotonic-stack/meta';
import { quiz as monotonicStackQuiz } from './topics/monotonic-stack/quiz';
import { reference as monotonicStackReference } from './topics/monotonic-stack/reference';
import { sandbox as monotonicStackSandbox } from './topics/monotonic-stack/sandbox';
import { lesson as prefixSumsLesson } from './topics/prefix-sums/lesson';
import { meta as prefixSums } from './topics/prefix-sums/meta';
import { quiz as prefixSumsQuiz } from './topics/prefix-sums/quiz';
import { reference as prefixSumsReference } from './topics/prefix-sums/reference';
import { sandbox as prefixSumsSandbox } from './topics/prefix-sums/sandbox';
import { lesson as slidingWindowLesson } from './topics/sliding-window/lesson';
import { meta as slidingWindow } from './topics/sliding-window/meta';
import { reference as slidingWindowReference } from './topics/sliding-window/reference';
import { quiz as slidingWindowQuiz } from './topics/sliding-window/quiz';
import { sandbox as slidingWindowSandbox } from './topics/sliding-window/sandbox';
import { lesson as dynamicProgrammingLesson } from './topics/dynamic-programming/lesson';
import { meta as dynamicProgramming } from './topics/dynamic-programming/meta';
import { reference as dynamicProgrammingReference } from './topics/dynamic-programming/reference';
import { quiz as dynamicProgrammingQuiz } from './topics/dynamic-programming/quiz';
import { sandbox as dynamicProgrammingSandbox } from './topics/dynamic-programming/sandbox';
import { lesson as stackLesson } from './topics/stack/lesson';
import { meta as stack } from './topics/stack/meta';
import { reference as stackReference } from './topics/stack/reference';
import { quiz as stackQuiz } from './topics/stack/quiz';
import { sandbox as stackSandbox } from './topics/stack/sandbox';

/** Topic ids in the order Home lists them. */
export const TOPIC_IDS = [
  'big-o',
  'array',
  'singly-linked-list',
  'doubly-linked-list',
  'circular-linked-list',
  'stack',
  'queue',
  'deque',
  'hash-table',
  'binary-tree',
  'binary-search-tree',
  'heap',
  'avl-tree',
  'graph-basics',
  'breadth-first-search',
  'depth-first-search',
  'topological-sort',
  'dijkstra',
  'minimum-spanning-tree',
  'binary-search',
  'bubble-sort',
  'selection-sort',
  'insertion-sort',
  'merge-sort',
  'quick-sort',
  'heap-sort',
  'dynamic-programming',
  'recursion',
  'two-pointers',
  'sliding-window',
  'hash-map-lookups',
  'prefix-sums',
  'monotonic-stack',
  'fast-slow-pointers',
  'list-reversal',
  'modified-binary-search',
  'top-k-elements',
  'tree-dfs-patterns',
  'merge-intervals',
  'grid-traversal',
  'backtracking',
  'union-find',
] as const;

export type TopicId = (typeof TOPIC_IDS)[number];

/** Each meta under the id it is registered as. Validation checks the two match. */
export const TOPIC_METAS: Record<TopicId, TopicMeta> = {
  'big-o': bigO,
  array,
  'singly-linked-list': singlyLinkedList,
  'doubly-linked-list': doublyLinkedList,
  'circular-linked-list': circularLinkedList,
  stack,
  queue,
  deque,
  'hash-table': hashTable,
  'binary-tree': binaryTree,
  'binary-search-tree': binarySearchTree,
  heap,
  'avl-tree': avlTree,
  'graph-basics': graphBasics,
  'breadth-first-search': breadthFirstSearch,
  'depth-first-search': depthFirstSearch,
  'topological-sort': topologicalSort,
  dijkstra,
  'minimum-spanning-tree': minimumSpanningTree,
  'binary-search': binarySearch,
  'bubble-sort': bubbleSort,
  'selection-sort': selectionSort,
  'insertion-sort': insertionSort,
  'merge-sort': mergeSort,
  'quick-sort': quickSort,
  'heap-sort': heapSort,
  'two-pointers': twoPointers,
  'sliding-window': slidingWindow,
  'hash-map-lookups': hashMapLookups,
  'prefix-sums': prefixSums,
  'monotonic-stack': monotonicStack,
  'fast-slow-pointers': fastSlowPointers,
  'list-reversal': listReversal,
  'modified-binary-search': modifiedBinarySearch,
  'top-k-elements': topKElements,
  'tree-dfs-patterns': treeDfsPatterns,
  'merge-intervals': mergeIntervals,
  'grid-traversal': gridTraversal,
  backtracking,
  'union-find': unionFind,
  'dynamic-programming': dynamicProgramming,
  recursion: recursion,
};

/**
 * Each written lesson under its topic id. Typed as the engine's recipe shape too, so a schema
 * change that the compiler can't read fails the typecheck.
 */
export const TOPIC_LESSONS: Partial<Record<TopicId, LessonRecipe & LessonRecipeInput>> = {
  stack: stackLesson,
  queue: queueLesson,
  array: arrayLesson,
  'singly-linked-list': singlyLinkedListLesson,
  'doubly-linked-list': doublyLinkedListLesson,
  'circular-linked-list': circularLinkedListLesson,
  deque: dequeLesson,
  'hash-table': hashTableLesson,
  'binary-tree': binaryTreeLesson,
  'binary-search-tree': binarySearchTreeLesson,
  heap: heapLesson,
  'avl-tree': avlTreeLesson,
  'graph-basics': graphBasicsLesson,
  'breadth-first-search': breadthFirstSearchLesson,
  'depth-first-search': depthFirstSearchLesson,
  'topological-sort': topologicalSortLesson,
  dijkstra: dijkstraLesson,
  'minimum-spanning-tree': minimumSpanningTreeLesson,
  'big-o': bigOLesson,
  'binary-search': binarySearchLesson,
  'bubble-sort': bubbleSortLesson,
  'selection-sort': selectionSortLesson,
  'insertion-sort': insertionSortLesson,
  'merge-sort': mergeSortLesson,
  'quick-sort': quickSortLesson,
  'heap-sort': heapSortLesson,
  'two-pointers': twoPointersLesson,
  'sliding-window': slidingWindowLesson,
  'hash-map-lookups': hashMapLookupsLesson,
  'prefix-sums': prefixSumsLesson,
  'monotonic-stack': monotonicStackLesson,
  'fast-slow-pointers': fastSlowPointersLesson,
  'list-reversal': listReversalLesson,
  'modified-binary-search': modifiedBinarySearchLesson,
  'top-k-elements': topKElementsLesson,
  'tree-dfs-patterns': treeDfsPatternsLesson,
  'merge-intervals': mergeIntervalsLesson,
  'grid-traversal': gridTraversalLesson,
  backtracking: backtrackingLesson,
  'union-find': unionFindLesson,
  'dynamic-programming': dynamicProgrammingLesson,
  recursion: recursionLesson,
};

/** Each topic's Play mode (one or more tools), under its topic id. */
export const TOPIC_SANDBOXES: Partial<Record<TopicId, readonly SandboxConfig[]>> = {
  stack: stackSandbox,
  queue: queueSandbox,
  array: arraySandbox,
  'singly-linked-list': singlyLinkedListSandbox,
  'doubly-linked-list': doublyLinkedListSandbox,
  'circular-linked-list': circularLinkedListSandbox,
  deque: dequeSandbox,
  'hash-table': hashTableSandbox,
  'binary-tree': binaryTreeSandbox,
  'binary-search-tree': binarySearchTreeSandbox,
  heap: heapSandbox,
  'avl-tree': avlTreeSandbox,
  'graph-basics': graphBasicsSandbox,
  'breadth-first-search': breadthFirstSearchSandbox,
  'depth-first-search': depthFirstSearchSandbox,
  'topological-sort': topologicalSortSandbox,
  dijkstra: dijkstraSandbox,
  'minimum-spanning-tree': minimumSpanningTreeSandbox,
  'big-o': bigOSandbox,
  'binary-search': binarySearchSandbox,
  'bubble-sort': bubbleSortSandbox,
  'selection-sort': selectionSortSandbox,
  'insertion-sort': insertionSortSandbox,
  'merge-sort': mergeSortSandbox,
  'quick-sort': quickSortSandbox,
  'heap-sort': heapSortSandbox,
  'two-pointers': twoPointersSandbox,
  'sliding-window': slidingWindowSandbox,
  'hash-map-lookups': hashMapLookupsSandbox,
  'prefix-sums': prefixSumsSandbox,
  'monotonic-stack': monotonicStackSandbox,
  'fast-slow-pointers': fastSlowPointersSandbox,
  'list-reversal': listReversalSandbox,
  'modified-binary-search': modifiedBinarySearchSandbox,
  'top-k-elements': topKElementsSandbox,
  'tree-dfs-patterns': treeDfsPatternsSandbox,
  'merge-intervals': mergeIntervalsSandbox,
  'grid-traversal': gridTraversalSandbox,
  backtracking: backtrackingSandbox,
  'union-find': unionFindSandbox,
  'dynamic-programming': dynamicProgrammingSandbox,
  recursion: recursionSandbox,
};

/** Each topic's quiz, under its topic id. */
export const TOPIC_QUIZZES: Partial<Record<TopicId, Quiz>> = {
  stack: stackQuiz,
  queue: queueQuiz,
  array: arrayQuiz,
  'singly-linked-list': singlyLinkedListQuiz,
  'doubly-linked-list': doublyLinkedListQuiz,
  'circular-linked-list': circularLinkedListQuiz,
  deque: dequeQuiz,
  'hash-table': hashTableQuiz,
  'binary-tree': binaryTreeQuiz,
  'binary-search-tree': binarySearchTreeQuiz,
  heap: heapQuiz,
  'avl-tree': avlTreeQuiz,
  'graph-basics': graphBasicsQuiz,
  'breadth-first-search': breadthFirstSearchQuiz,
  'depth-first-search': depthFirstSearchQuiz,
  'topological-sort': topologicalSortQuiz,
  dijkstra: dijkstraQuiz,
  'minimum-spanning-tree': minimumSpanningTreeQuiz,
  'big-o': bigOQuiz,
  'binary-search': binarySearchQuiz,
  'bubble-sort': bubbleSortQuiz,
  'selection-sort': selectionSortQuiz,
  'insertion-sort': insertionSortQuiz,
  'merge-sort': mergeSortQuiz,
  'quick-sort': quickSortQuiz,
  'heap-sort': heapSortQuiz,
  'two-pointers': twoPointersQuiz,
  'sliding-window': slidingWindowQuiz,
  'hash-map-lookups': hashMapLookupsQuiz,
  'prefix-sums': prefixSumsQuiz,
  'monotonic-stack': monotonicStackQuiz,
  'fast-slow-pointers': fastSlowPointersQuiz,
  'list-reversal': listReversalQuiz,
  'modified-binary-search': modifiedBinarySearchQuiz,
  'top-k-elements': topKElementsQuiz,
  'tree-dfs-patterns': treeDfsPatternsQuiz,
  'merge-intervals': mergeIntervalsQuiz,
  'grid-traversal': gridTraversalQuiz,
  backtracking: backtrackingQuiz,
  'union-find': unionFindQuiz,
  'dynamic-programming': dynamicProgrammingQuiz,
  recursion: recursionQuiz,
};

/** Each topic's reference sheet (F-801 – F-803), under its topic id. */
export const TOPIC_REFERENCES: Partial<Record<TopicId, Reference>> = {
  stack: stackReference,
  queue: queueReference,
  array: arrayReference,
  'singly-linked-list': singlyLinkedListReference,
  'doubly-linked-list': doublyLinkedListReference,
  'circular-linked-list': circularLinkedListReference,
  deque: dequeReference,
  'hash-table': hashTableReference,
  'binary-tree': binaryTreeReference,
  'binary-search-tree': binarySearchTreeReference,
  heap: heapReference,
  'avl-tree': avlTreeReference,
  'graph-basics': graphBasicsReference,
  'breadth-first-search': breadthFirstSearchReference,
  'depth-first-search': depthFirstSearchReference,
  'topological-sort': topologicalSortReference,
  dijkstra: dijkstraReference,
  'minimum-spanning-tree': minimumSpanningTreeReference,
  'big-o': bigOReference,
  'binary-search': binarySearchReference,
  'bubble-sort': bubbleSortReference,
  'selection-sort': selectionSortReference,
  'insertion-sort': insertionSortReference,
  'merge-sort': mergeSortReference,
  'quick-sort': quickSortReference,
  'heap-sort': heapSortReference,
  'two-pointers': twoPointersReference,
  'sliding-window': slidingWindowReference,
  'hash-map-lookups': hashMapLookupsReference,
  'prefix-sums': prefixSumsReference,
  'monotonic-stack': monotonicStackReference,
  'fast-slow-pointers': fastSlowPointersReference,
  'list-reversal': listReversalReference,
  'modified-binary-search': modifiedBinarySearchReference,
  'top-k-elements': topKElementsReference,
  'tree-dfs-patterns': treeDfsPatternsReference,
  'merge-intervals': mergeIntervalsReference,
  'grid-traversal': gridTraversalReference,
  backtracking: backtrackingReference,
  'union-find': unionFindReference,
  'dynamic-programming': dynamicProgrammingReference,
  recursion: recursionReference,
};

/** All topics in Home order. */
export const TOPICS: readonly TopicMeta[] = TOPIC_IDS.map((id) => TOPIC_METAS[id]);

export function isTopicId(value: string): value is TopicId {
  return (TOPIC_IDS as readonly string[]).includes(value);
}

/** generateStaticParams for every /topic/[topicId] route: one prerendered page per topic. */
export function topicStaticParams(): { topicId: TopicId }[] {
  return TOPIC_IDS.map((topicId) => ({ topicId }));
}

/** The meta for a route param, or undefined for an unknown topic. */
export function getTopicMeta(id: string): TopicMeta | undefined {
  return isTopicId(id) ? TOPIC_METAS[id] : undefined;
}

/** Topics grouped by category, keeping Home order inside each group. Empty groups are left out. */
export function topicsByCategory(): { category: TopicCategory; topics: TopicMeta[] }[] {
  const groups = new Map<TopicCategory, TopicMeta[]>();
  for (const topic of TOPICS) {
    groups.set(topic.category, [...(groups.get(topic.category) ?? []), topic]);
  }
  return [...groups].map(([category, topics]) => ({ category, topics }));
}

/** The topics of Home's learning path, by category: every category but Interview patterns. */
export function pathGroups(): { category: TopicCategory; topics: TopicMeta[] }[] {
  return topicsByCategory().filter(({ category }) => PATH_CATEGORIES.includes(category));
}

/** The Interview patterns topics, listed on /patterns rather than on Home's path. */
export const PATTERN_TOPICS: readonly TopicMeta[] = TOPICS.filter(
  (topic) => topic.category === 'patterns',
);

/** Their ids, for the top bar's Patterns section (components/site-nav.tsx). */
export const PATTERN_TOPIC_IDS: readonly string[] = PATTERN_TOPICS.map((topic) => topic.id);

/** A topic's chapter titles by id, as the lesson compiler takes them. */
export function chapterTitles(meta: TopicMeta): Record<string, string> {
  return Object.fromEntries(meta.chapters.map((chapter) => [chapter.id, chapter.title]));
}
