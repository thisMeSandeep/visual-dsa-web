/**
 * What the learner reads for each engine caption key. Templates use {param} placeholders and
 * **bold** for the key terms (VISUAL-SPEC §3: bold only key terms, never whole sentences).
 * Lessons can also write their own text captions, which are used as they are.
 */
import type { Caption } from '@/engine/core/types';

export const CAPTIONS: Readonly<Record<string, string>> = {
  // Stack (engine/structures/stack/operations.ts)
  'stack.push.check': 'Push **{value}**. First, check that there is room on the stack.',
  'stack.pushed': '**{value}** goes on top. It is now the **top** item.',
  'stack.overflow':
    'The stack is full ({capacity} items), so **{value}** does not fit. This is called an **overflow**.',
  'stack.pop.check': 'Pop. First, check that the stack is not empty.',
  'stack.pop.read': 'The **top** item is **{value}**.',
  'stack.popped': '**{value}** comes off the top and is returned.',
  'stack.underflow':
    'The stack is empty, so there is nothing to pop. This is called an **underflow**.',
  'stack.peeked': 'Peek shows the **top** item, **{value}**, without removing it.',
  'stack.empty': 'The stack is empty, so there is no top item to peek at.',
  'stack.clear.start': 'Clear removes all {count} items at once.',
  'stack.cleared': 'The stack is empty again.',
  'stack.already-empty': 'The stack is already empty.',

  // Array (engine/structures/array/operations.ts)
  'array.get.check':
    'Get the item at index {index}. First, check that the index is less than the size, {size}.',
  'array.got':
    'Index {index} holds **{value}**. This takes one step wherever the item is, because its address is start + {index} × slot size.',
  'array.set.check':
    'Set index {index} to **{value}**. First, check that the index is less than the size, {size}.',
  'array.set': '**{old}** at index {index} is replaced with **{value}**. This also takes one step.',
  'array.out-of-bounds':
    'Index {index} is **out of bounds**. There are {size} items, so the valid indices are 0 to {last}.',
  'array.out-of-bounds.empty':
    'The array is empty, so there is no index {index}. It is **out of bounds**.',
  'array.push.check': 'Push **{value}** onto the end. First, check that there is a free slot.',
  'array.pushed':
    '**{value}** goes into slot {index}, the first free slot. No other item has to move.',
  'array.grow':
    'All {from} slots are full. So make a new array that is twice the size, with {to} slots.',
  'array.grow.limit':
    'All {from} slots are full. So make a new array with {to} slots, which is the most this app can draw.',
  'array.copy': 'Copy **{value}** into slot {index} of the new array.',
  'array.grown':
    'The old array is no longer needed. Copying took one step per item, {count} steps in all. That is **O(n)**, but it only happens now and then.',
  'array.limit':
    'All {capacity} slots are full, and {capacity} is the most this app can draw. So **{value}** cannot be added.',
  'array.insert.check':
    'Insert **{value}** at index {index}. First, check that the index is between 0 and the size, {size}.',
  'array.insert.out-of-bounds':
    'Inserting at index {index} would leave a gap. With {size} items, you can only insert at index 0 to {size}. This index is **out of bounds**.',
  'array.shift-right': 'Move **{value}** right, from index {from} to {to}, to make room.',
  'array.inserted':
    '**{value}** goes in at index {index}. Items moved to make room: {shifted}. Inserting takes **O(n)** time.',
  'array.inserted.end': '**{value}** goes in at index {index}, at the end. No items had to move.',
  'array.remove.check':
    'Remove the item at index {index}. First, check that the index is less than the size, {size}.',
  'array.remove.read': 'Index {index} holds **{value}**. Take it out.',
  'array.removed': '**{value}** is removed, which leaves a gap at index {index}.',
  'array.removed.end': '**{value}** was the last item, so no other items have to move.',
  'array.shift-left': 'Move **{value}** left, from index {from} to {to}, to close the gap.',
  'array.remove.done':
    'The gap is closed. Items moved to close it: {shifted}. Removing takes **O(n)** time.',
  'array.search.compare':
    'Is **{item}** at index {index} equal to **{value}**? No, so move on to the next item.',
  'array.found': 'Index {index} holds **{value}**. We found it, so the search stops here.',
  'array.not-found':
    '**{value}** is not in the array. All {size} items were checked. This is the worst case, **O(n)**.',
  'array.search.empty': 'The array is empty, so **{value}** is not in it.',
  'array.visit': 'Visit **{value}** at index {index}.',
  'array.traversed':
    'All {size} items were visited once, from front to back. Traversal takes **O(n)** time.',
  'array.traverse.empty': 'The array is empty, so there is nothing to visit.',

  // Binary search (engine/algorithms/searching/operations.ts)
  'binary-search.start':
    'Look for **{value}** among {size} items. **low** starts at index 0, and **high** starts at index {high}.',
  'binary-search.first.start':
    'Look for the **first {value}**. **low** starts at 0 and **high** starts at {high}. No answer has been found yet.',
  'binary-search.last.start':
    'Look for the **last {value}**. **low** starts at 0 and **high** starts at {high}. No answer has been found yet.',
  'binary-search.empty':
    'The array is empty, so there is nothing to search. **{value}** is not here.',
  'binary-search.mid':
    'The middle of index {low} to {high} is ({low} + {high}) ÷ 2 = **{mid}**, rounded down. It holds **{item}**.',
  'binary-search.found': '**{value}** is at index {mid}. Found it! Checks made: {checks}.',
  'binary-search.go-right':
    '**{item}** is less than **{value}**, so {value} can only be further to the right. **low** moves to {low}.',
  'binary-search.go-left':
    '**{item}** is more than **{value}**, so {value} can only be further to the left. **high** moves to {high}.',
  'binary-search.not-found':
    '**low** ({low}) has passed **high** ({high}), so there is nothing left to search. **{value}** is not here. Checks made: {checks}.',
  'binary-search.not-found.unsorted':
    'Nothing is left to search, so binary search says **{value}** is not here. But the array is not **sorted**, so this answer may be wrong.',
  'binary-search.first.match':
    'There is a **{value}** at index {mid}. Remember it, but an earlier one could be to the left. So **high** moves to {high}.',
  'binary-search.last.match':
    'There is a **{value}** at index {mid}. Remember it, but a later one could be to the right. So **low** moves to {low}.',
  'binary-search.first.done':
    'Nothing is left to search. The **first {value}** is the one we remembered, at index {result}. Checks made: {checks}.',
  'binary-search.last.done':
    'Nothing is left to search. The **last {value}** is the one we remembered, at index {result}. Checks made: {checks}.',

  // Sorting (engine/algorithms/sorting/operations.ts)
  'sort.trivial.empty': 'An empty array is already sorted, so there is nothing to do.',
  'sort.trivial.one':
    'A single item is already sorted, because there is nothing to compare it with.',
  'sort.done': 'Sorted! Comparisons: {comparisons}. Swaps: {swaps}.',
  'sort.done.rest': 'Sorted! These last rounds took comparisons: {comparisons}, swaps: {swaps}.',
  'bubble.start':
    'Bubble sort these {size} items. Compare each pair of neighbours, and swap them if they are in the wrong order.',
  'bubble.compare.swap': 'Compare **{a}** and **{b}**. {a} is bigger, so they swap.',
  'bubble.compare.keep': 'Compare **{a}** and **{b}**. They are already in order, so leave them.',
  'bubble.swapped':
    '**{a}** moves one place to the right, and **{b}** moves one place to the left.',
  'bubble.pass-done':
    'Pass {pass} is done. **{value}**, the biggest of the remaining items, has bubbled up to index {index}. It is now in its final place.',
  'bubble.last-pass':
    'Pass {pass} is done. The last two items are in place, so every item is now in place.',
  'bubble.early-exit':
    'Pass {pass} made **no swaps**, so every pair is in order. The array is sorted, so we can stop early.',
  'selection.start':
    'Selection sort these {size} items. Find the smallest item, swap it to the front, and then repeat on the rest.',
  'selection.scan':
    'Find the smallest item from index {i} to {last}. **min** starts on **{value}**, at index {i}.',
  'selection.new-min': '**{value}** is smaller than **{min}**, so it becomes the new **min**.',
  'selection.not-smaller': '**{value}** is not smaller than **{min}**. Keep looking.',
  'selection.in-place':
    'The smallest item, **{min}**, is already at index {i}. No swap is needed, because it is already in place.',
  'selection.swap':
    'The smallest item is **{min}**. Swap it with **{value}** at index {i}. Now {min} is in its final place.',
  'insertion.start':
    'Insertion sort these {size} items. Take each item in turn, and slide it into the right place among the items before it.',
  'insertion.take':
    'Take out **{key}**, the item at index {i}. Everything to its left is already sorted.',
  'insertion.shift': '**{value}** is bigger than **{key}**, so shift it one place to the right.',
  'insertion.insert':
    '**{value}** is not bigger than **{key}**, so {key} drops into the gap at index {index}.',
  'insertion.stay':
    '**{value}** is not bigger than **{key}**, so {key} goes back where it was. Nothing moved.',
  'insertion.front':
    'There is nothing left to compare, so **{key}** drops in at the front, at index 0.',
  'insertion.done': 'Sorted! Comparisons: {comparisons}. Shifts: {shifts}.',
  'insertion.done.rest':
    'Sorted! These last rounds took comparisons: {comparisons}, shifts: {shifts}.',

  'quick.start':
    'Quick sort these {size} items. Pick a **pivot**, put smaller items to its left and bigger items to its right, and then repeat on each side.',
  'quick.start.random':
    'Quick sort these {size} items. This time, pick a **random pivot** each time instead of the last item.',
  'quick.partition':
    'Partition index {lo} to {hi} around the **pivot**, which is **{pivot}**. **i** marks where the next small item will go.',
  'quick.small':
    '**{value}** is smaller than or equal to **{pivot}**, so it belongs on the left. Swap it to index {i}.',
  'quick.small.stay':
    '**{value}** is smaller than or equal to **{pivot}**, so it belongs on the left, and it is already there. **i** moves on.',
  'quick.big': '**{value}** is bigger than **{pivot}**, so it stays on the right side for now.',
  'quick.swapped': '**{value}** swaps with **{other}** and moves into index {i}. **i** moves on.',
  'quick.place':
    'Swap the pivot **{pivot}** into index {index}. Everything to its left is smaller or equal, and everything to its right is bigger. The pivot is now in its final place.',
  'quick.place.end':
    '**{pivot}** is the biggest item here, so it stays at index {index}. Everything to its left is smaller. It is in its final place.',
  'quick.single':
    'Only **{value}** is left between items that are already placed, so it is in place too.',
  'quick.random':
    'Pick a **random pivot**, which is **{pivot}**. Swap it to the end, and then partition as usual.',
  'quick.random.last': 'Pick a **random pivot**, which is **{pivot}**. It is already at the end.',
  'merge.start':
    'Merge sort these {size} items. Split them in half again and again until each piece has one item, and then merge the pieces back together in order.',
  'merge.split': 'Split into two halves, **{left}** and **{right}**.',
  'merge.take': '**{value}** is smaller than **{other}**, so it goes up next.',
  'merge.take.equal':
    '**{value}** and **{other}** are equal. Take the one from the left first, so that equal values keep their original order.',
  'merge.rest':
    'One half is used up, so the rest of the other half, **{items}**, goes up in order.',
  'merge.merged': 'Merged. **{items}** is now one sorted run.',
  'merge.done': 'Sorted! Comparisons: {comparisons}.',

  // Two pointers (engine/algorithms/patterns/two-pointers.ts)
  'pointers.reverse.start':
    'Reverse the array in place. **left** starts at the first item, and **right** starts at the last.',
  'pointers.reverse.swap':
    'Swap **{a}** and **{b}**, and then move both pointers one step inwards.',
  'pointers.reverse.done':
    '**left** and **right** have met in the middle, so the array is reversed. Swaps made: {swaps}.',
  'pointers.reverse.trivial': 'With {size} items, there is nothing to reverse.',
  'pointers.pair.start':
    'Find two items that add up to **{target}**. **left** starts at the smallest item, and **right** starts at the biggest.',
  'pointers.pair.small':
    '{a} + {b} = **{sum}**, which is less than {target}. To get a bigger sum, move **left** to the right.',
  'pointers.pair.big':
    '{a} + {b} = **{sum}**, which is more than {target}. To get a smaller sum, move **right** to the left.',
  'pointers.pair.found':
    '{a} + {b} = **{sum}**. We found the pair, at index {left} and index {right}.',
  'pointers.pair.none': '**left** and **right** have met, so no two items add up to **{target}**.',
  'pointers.pair.unsorted':
    'The pointers have met without finding a pair for **{target}**. But the array is not sorted, so a pair may have been missed.',
  'pointers.pair.too-short': 'With {size} items, there is no pair that can add up to **{target}**.',
  'pointers.dedupe.start':
    'Remove repeats in place. **{value}** is kept, and **write** marks where the next new value will go.',
  'pointers.dedupe.repeat': '**{value}** is the same as the last value kept, so skip it.',
  'pointers.dedupe.keep':
    '**{value}** is a new value. Copy it down to index {write}, and move **write** on.',
  'pointers.dedupe.keep-in-place':
    '**{value}** is a new value, and it is already at index {write}. Keep it, and move **write** on.',
  'pointers.dedupe.done':
    'The first {count} items are the unique values, and the other {dropped} are dropped. This took one pass and no new array.',
  'pointers.dedupe.trivial': 'With {size} items, there cannot be any repeats.',

  // Sliding window (engine/algorithms/patterns/sliding-window.ts)
  'window.sum.start':
    'The window holds **{k}** items. Add up the first {k} items. The sum is **{sum}**.',
  'window.sum.slide':
    'Slide the window right. Add **{entering}** and take away **{leaving}**. The sum is now **{sum}**, and we did not have to add up the other items again.',
  'window.sum.slide.best':
    'Slide the window right. Add **{entering}** and take away **{leaving}**. The sum is now **{sum}**, which is the best so far.',
  'window.sum.done':
    'The biggest sum of {k} items in a row is **{best}**, from index {start} to {end}. It took one pass, so it is **O(n)**.',
  'window.too-small':
    'A window of {k} items does not fit in {size} items, so there is nothing to slide.',
  'window.not-numbers': 'This needs numbers to add up, and **{value}** is not a number.',
  'window.empty': 'The array is empty, so there’s no window.',
  'window.unique.start':
    'Find the longest run of items with no repeats. The window starts empty, at index 0.',
  'window.unique.grow':
    'Add **{value}**. It is not in the window yet, so the window grows to {length}.',
  'window.unique.grow.best':
    'Add **{value}**. There is no repeat, so the window grows to {length}, the longest so far.',
  'window.unique.repeat':
    '**{value}** is already in the window. Shrink the window from the left until it no longer contains a repeat.',
  'window.unique.shrink': 'Drop **{value}** from the left. The window is now {length} items long.',
  'window.unique.shrink.empty':
    'Drop **{value}** from the left. For a moment, the window is empty.',
  'window.unique.done':
    'The longest run with no repeats has **{best}** items, from index {start} to {end}. Each item went into and out of the window only once.',
  'window.max.start':
    'Find the biggest item in each window of **{k}** items. The **deque**, the row under the array, keeps only the items that could still be the biggest.',
  'window.max.expire':
    '**{value}** has slid out of the window, so remove it from the front of the deque.',
  'window.max.pop':
    '**{value}** is not bigger than **{incoming}**, and it will leave the window sooner. So it can never be the biggest again. Pop it.',
  'window.max.push':
    'Push **{value}** onto the back of the deque. Its items still get smaller from front to back.',
  'window.max.max':
    'In the window from {start} to {end}, the biggest item is at the front of the deque. It is **{value}**.',
  'window.max.done':
    'The window maximums are **{maxima}**. Each item joined and left the deque at most once, so this is **O(n)**.',
  'window.k': 'The window is now **{k}** items wide.',
  'window.k.limit': 'The window cannot be {k} items wide. It must be from 1 to {size} items wide.',

  // Fast and slow pointers (docs/patterns.md PT-6)
  'fast.empty': 'The list is empty: head is null.',
  'fast.loop-bad':
    'There is no node at index {loop} to loop back to. Pick an index from 0 to {last}, or leave it empty for no cycle.',
  'fast.move': 'slow moves one node, to **{slow}**. fast jumps two, to **{fast}**.',
  'fast.move-off': 'slow moves one node, to **{slow}**. fast jumps two, off the end to **null**.',
  'fast.middle.start':
    'slow and fast both start at the head. Each round, slow moves one node and fast moves two.',
  'fast.middle.odd':
    'fast is on the last node, so it can’t jump two. slow has gone half as far: **{value}** is the middle.',
  'fast.middle.even':
    'fast ran off the end. slow has gone half as far: **{value}**, the second of the two middle nodes.',
  'fast.middle.cycle':
    'This list has a cycle, so it never ends and has no middle. Use the cycle check instead.',
  'fast.cycle.start':
    'slow moves one node and fast moves two. If the list ends, fast reaches null first. If it loops, fast laps round and catches slow.',
  'fast.cycle.none': 'fast reached the end of the list, so there is **no cycle**.',
  'fast.cycle.meet':
    'slow and fast meet at **{value}**. fast could only catch up by going round a loop: there is a **cycle**.',
  'fast.start.reset':
    'Move slow back to the head and leave fast at {value}, where they met. Now both move one node at a time.',
  'fast.start.step': 'Both move one node: slow to **{slow}**, fast to **{fast}**.',
  'fast.start.found': 'They meet again at **{value}**: that is where the cycle starts.',

  // Modified binary search (docs/patterns.md PT-8)
  'mbs.empty': 'There is nothing to search.',
  'mbs.rot.half-start':
    'A sorted array, rotated: it rises, drops once, then rises again. Split it at mid, and see which half is in order.',
  'mbs.rot.start':
    'Search for **{target}**. The array was sorted, then rotated, so it isn’t sorted as a whole. But one half of any range always is.',
  'mbs.rot.left-sorted':
    '{low} ≤ {mid}, so the drop isn’t between low and mid: the **left half** is sorted.',
  'mbs.rot.right-sorted':
    '{low} > {mid}, so the drop is between low and mid. That makes the **right half** sorted.',
  'mbs.rot.inside':
    '{target} lies between {from} and {to}, inside the sorted half, so keep the **{side}** half.',
  'mbs.rot.outside':
    '{target} isn’t between {from} and {to}, so it can’t be in the sorted half. Keep the **{side}** half.',
  'mbs.rot.not-found':
    'low has passed high: **{target}** isn’t in the array. Checks made: {checks}, still O(log n).',
  'mbs.peak.one': 'One item has no neighbours, so it is a peak.',
  'mbs.peak.start':
    'Find a **peak**: an item no smaller than its neighbours. The array isn’t sorted, but you can still halve it by walking uphill.',
  'mbs.peak.mid':
    'The middle of index {low} to {high} is **{mid}**. Compare its {item} with the {next} after it.',
  'mbs.peak.right':
    '{item} < {next}: uphill to the right, and the climb must top out somewhere on that side. **low** moves to {low}.',
  'mbs.peak.left':
    '{item} ≥ {next}: downhill to the right, so mid or something to its left is a peak. **high** moves to {high}.',
  'mbs.peak.done':
    'low and high meet at index {index}: **{item}** is a peak. Each check halved the range: O(log n).',
  'mbs.cap.start':
    'The array holds every possible capacity, from {from} (the heaviest weight) to {to} (all of it in one day). Find the smallest that ships in {days} days.',
  'mbs.cap.works':
    'Load the weights in order at capacity {capacity}: {needed} days. That’s within {days}, so {capacity} **works**.',
  'mbs.cap.fails':
    'Load the weights in order at capacity {capacity}: {needed} days. That’s more than {days}, so {capacity} **doesn’t work**.',
  'mbs.cap.go-left':
    'Anything bigger than {capacity} works too. Keep {capacity} and look left for something smaller: {low} to {high}.',
  'mbs.cap.go-right': 'Anything smaller than {capacity} fails too. Look right: {low} to {high}.',
  'mbs.cap.done':
    'low and high meet: **{capacity}** is the smallest capacity that works, with {needed} days. Only {checks} capacities were checked.',
  'mbs.cap.done-unchecked':
    'low and high meet at {capacity}: everything smaller failed. At {capacity} everything ships in {needed} days, so **{capacity}** is the answer.',
  'mbs.cap.too-many':
    'Capacities {from} to {to} are too many to draw: at most {max}. Use fewer or lighter weights.',

  // Top K elements (docs/patterns.md PT-9; engine/structures/heap/top-k.ts)
  'topk.empty': 'There are no numbers, so there is nothing to keep.',
  'topk.largest.start':
    'Keep a **min-heap** of at most {k}: the {k} largest so far. Its root is the smallest of them, so it’s the one each new number has to beat.',
  'topk.kth.start':
    'The {nth} largest is the smallest of the {k} largest. So keep the {k} largest in a **min-heap**: at the end, its root is the answer.',
  'topk.push.first': 'The heap is empty, so **{value}** goes in as the root.',
  'topk.push': 'The heap holds {size} of {k}, so **{value}** goes in at the end and sifts up.',
  'topk.up': '**{value}** < its parent {other}, so they swap. The smallest stays on top.',
  'topk.down': '**{value}** > its smaller child {other}, so they swap.',
  'topk.up.count':
    '**{value}** is seen fewer times than its parent {other} ({count} < {otherCount}), so they swap.',
  'topk.down.count':
    '**{value}** is seen more often than its child {other} ({count} > {otherCount}), so they swap.',
  'topk.beats':
    '**{value}** > the root, {root}. So {root} can’t be one of the {k} largest any more.',
  'topk.replace': '{root} leaves, and **{value}** takes its place at the root, then sifts down.',
  'topk.skip':
    '**{value}** ≤ the root, {root}, the smallest of the best {k}. It can’t be in the top {k}, so skip it: no heap work at all.',
  'topk.kth.none': 'There are only {n} numbers, so there is no {nth} largest.',
  'topk.kth.done':
    'The root, **{value}**, is the **{nth} largest**: the rest of the heap is larger, and every number left out is smaller. Reading it is O(1).',
  'topk.largest.done':
    'The heap holds the {k} largest: {values}. Each number cost at most O(log k), so **O(n log k)** in all, and O(k) space.',
  'topk.largest.few':
    'There are only {n} numbers, fewer than k = {k}, so every one of them is in the heap.',
  'topk.freq.start':
    'First count each number in a hash map: one pass, **O(n)**. Then keep the {k} highest counts in a min-heap.',
  'topk.freq.new': '**{value}** is new: its count starts at 1.',
  'topk.freq.again': '**{value}** again: its count goes up to {count}.',
  'topk.freq.heap':
    '{distinct} different numbers. Now a **min-heap** of at most {k}, by count: each node shows its count under it, and the root is the least frequent kept.',
  'topk.freq.push': 'The heap holds {size} of {k}, so **{value}** (seen {count}×) goes in.',
  'topk.freq.beats':
    '**{value}** is seen {count}×, more than the root, {root} ({rootCount}×). So {root} drops out of the top {k}.',
  'topk.freq.replace': '**{value}** takes {root}’s place at the root, then sifts down by count.',
  'topk.freq.skip':
    '**{value}** is seen {count}×, no more than the root, {root} ({rootCount}×). Skip it.',
  'topk.freq.done':
    'The {k} most frequent: {values}. Counting took O(n), and each of the d counts O(log k): **O(n + d log k)**.',
  'topk.freq.few':
    'Only {distinct} different numbers, no more than k = {k}, so all of them are the answer: {values}.',
  'topk.merge.empty': 'Every list is empty, so there is nothing to merge.',
  'topk.merge.start':
    'Put the first item of each of the {k} lists in a **min-heap**. The smallest item left anywhere is always one of them.',
  'topk.merge.no-first': '{list} is empty, so it adds nothing.',
  'topk.merge.push': '**{value}**, the first item of {list}, goes in.',
  'topk.merge.take':
    'The root, **{value}** from {list}, is the smallest left in any list. It goes to the output.',
  'topk.merge.next': '{list} has **{value}** next. It takes the root’s place, then sifts down.',
  'topk.merge.used-up':
    '{list} is used up. The heap’s last item, **{value}**, moves to the root and sifts down.',
  'topk.merge.last': '{list} is used up too, and now the heap is empty.',
  'topk.merge.done':
    'All {n} items are merged, in order. Each went in and out of a heap of at most {k}: **O(n log k)**.',

  // Tree DFS patterns (docs/patterns.md PT-12; engine/structures/tree/dfs-patterns.ts)
  'tdfs.path.empty': 'The tree is empty, so it has no path at all. Return **false**.',
  'tdfs.path.start':
    'Does any path from the root down to a leaf add up to **{target}**? Each call is told how much its path still **needs**.',
  'tdfs.path.down':
    '**{value}** is given {need}. Take away its own {value}, and pass the rest, **{rest}**, down.',
  'tdfs.path.leaf.true':
    'Leaf **{value}**, and the path still needs {need}. That’s an exact match: return **true**.',
  'tdfs.path.leaf.false':
    'Leaf **{value}**, but the path still needs {need}. The path ends here, so return **false**.',
  'tdfs.path.up.true': '{child} returned true, so **{value}** returns **true** too.',
  'tdfs.path.up.skip':
    '{child} returned true, so **{value}** returns **true** straight away. There’s no need to try {other}.',
  'tdfs.path.up.false': 'Both sides of **{value}** returned false, so it returns **false**.',
  'tdfs.path.up.false.one':
    '{child}, the only child of **{value}**, returned false. So {value} returns **false**.',
  'tdfs.path.done.true':
    'The path **{path}** adds up to {target}. No node is visited twice: **O(n)** time, with at most O(h) calls waiting.',
  'tdfs.path.done.false':
    'No path from the root to a leaf adds up to {target}. Every node was visited once: **O(n)** time.',

  'tdfs.height.empty': 'The tree is empty, so its height is **0**.',
  'tdfs.height.down':
    '**{value}** can’t answer yet. It asks its children for their heights first, and waits.',
  'tdfs.height.leaf': 'Leaf **{value}** has nothing on either side: 0 and 0. It returns **1**.',
  'tdfs.height.up':
    'Back at **{value}**: left gave {left}, right gave {right}. It adds itself to the taller side, and returns 1 + max({left}, {right}) = **{result}**.',
  'tdfs.height.done':
    'The root’s answer is the height of the whole tree: **{result}**. Every node answered once: **O(n)** time, O(h) calls waiting at most.',

  'tdfs.diameter.empty': 'The tree is empty, so there is no path to measure.',
  'tdfs.diameter.start':
    'Find the longest path between any two nodes. Start the **best** at 0, and work out heights as before.',
  'tdfs.diameter.down': '**{value}** waits for the heights of its two sides.',
  'tdfs.diameter.leaf':
    'Leaf **{value}**: no path bends here, so the best doesn’t change. Its height is **1**.',
  'tdfs.diameter.better':
    'The longest path that bends at **{value}** goes {left} down the left and {right} down the right: {left} + {right} = **{through}**. That’s the best so far.',
  'tdfs.diameter.not-better':
    'The longest path that bends at **{value}** goes {left} down the left and {right} down the right: {left} + {right} = **{through}**. That doesn’t beat {best}.',
  'tdfs.diameter.up':
    'A path coming from above can only go down one side. So **{value}** returns its height, 1 + max({left}, {right}) = **{result}**.',
  'tdfs.diameter.up.root':
    'The root returns its height too, {result}, but nothing is above it to use that. The answer is the best path on record: **{best}**.',
  'tdfs.diameter.done':
    'The **diameter** is **{best}**, counted in edges: {path}. Each height was worked out once, so it’s **O(n)** time.',

  'tdfs.lca.empty': 'The tree is empty, so there is no ancestor to find.',
  'tdfs.lca.missing': '**{value}** isn’t in the tree. Pick two values that are.',
  'tdfs.lca.start':
    'Find the lowest node with both **{p}** and **{q}** in its subtree. Each call returns whichever of them it finds below, or null.',
  'tdfs.lca.down': '**{value}** is neither {p} nor {q}. It asks its left side, then its right.',
  'tdfs.lca.hit':
    '**{value}** is one we want, so it returns **itself** straight away. Nothing below it can change the answer.',
  'tdfs.lca.hit.leaf': '**{value}** is one we want, so it returns **itself**.',
  'tdfs.lca.leaf': 'Leaf **{value}** isn’t one we want, so it returns **null**.',
  'tdfs.lca.none': 'Both sides of **{value}** came back empty, so it returns **null**.',
  'tdfs.lca.one':
    'Only one side of **{value}** found anything. So it passes that answer, **{result}**, up.',
  'tdfs.lca.both':
    '{left} came back from the left and {right} from the right. So they split at **{value}**: it returns **itself**.',
  'tdfs.lca.done':
    'The root returned **{result}**: the lowest common ancestor of {p} and {q}. Each node is asked at most once: **O(n)** time.',
  'tdfs.lca.done.itself':
    'The root returned **{result}**. So {other} must be below {result}, and a node counts as its own ancestor: {result} is the answer. **O(n)** time.',
  'tdfs.lca.done.same': 'Both are **{result}**, and a node counts as its own ancestor.',

  // Merge intervals (docs/patterns.md PT-13; engine/algorithms/patterns/merge-intervals.ts)
  'iv.empty': 'There are no intervals, so there is nothing to do.',
  'iv.sort.before':
    'In this order, any two of them might overlap. To be sure, you’d have to compare every pair: **O(n²)**.',
  'iv.sort.after':
    'Sort by **start**. Now the ones that overlap are next to each other, so one pass from left to right is enough.',
  'iv.sort.already': 'They are already sorted by **start**, so nothing moves.',

  'iv.merge.sorted': 'Sort by **start**, then go through them from left to right.',
  'iv.merge.sorted.already':
    'They are already sorted by **start**. Go through them from left to right.',
  'iv.merge.first': '**{next}** starts first, so it’s the first one in the merged list.',
  'iv.merge.check':
    '**{next}** starts at {start}. The last merged one, {last}, ends at {lastEnd}. Is {start} at or before {lastEnd}?',
  'iv.merge.grow':
    'Yes, so they overlap. The merged one grows to the later end: max({lastEnd}, {nextEnd}) = **{end}**.',
  'iv.merge.inside':
    'Yes, so they overlap. It keeps the later end: max({lastEnd}, {nextEnd}) = **{end}**. {next} adds nothing new.',
  'iv.merge.add':
    'No, there’s a gap. Everything later starts later still, so {last} is finished. **{next}** starts a new one.',
  'iv.merge.done':
    '{n} intervals became **{count}**. The pass is O(n), so the sort sets the cost: **O(n log n)**.',
  'iv.merge.done.same':
    'Nothing overlapped, so the merged list is the same as the sorted one. The sort sets the cost: **O(n log n)**.',

  'iv.ins.start':
    'The list is sorted, with no overlaps. Fit **{added}** in with one pass from left to right.',
  'iv.ins.tidied':
    'An insert needs a sorted list with no overlaps, so yours was merged first. Now fit in **{added}**.',
  'iv.ins.empty': 'The list is empty, so **{added}** goes in on its own.',
  'iv.ins.before':
    '**{item}** ends at {end}, before {added} starts at {start}. They can’t overlap, so copy it across.',
  'iv.ins.absorb':
    '**{item}** starts at {start}, and {added} doesn’t end until {end}. They overlap, so the new one grows to **{grown}**.',
  'iv.ins.inside':
    '**{item}** starts at {start}, and {added} doesn’t end until {end}. It’s already inside, so {added} stays as it is.',
  'iv.ins.place':
    '{item} starts after {added} ends, so nothing else can overlap. Copy **{added}** across.',
  'iv.ins.place.last': 'Nothing is left that could overlap {added}. Copy **{added}** across.',
  'iv.ins.after': '**{item}** comes after the new one, so copy it across as it is.',
  'iv.ins.done':
    'The result is still sorted, with no overlaps. Nothing had to be sorted, so this is **O(n)**.',

  'iv.rooms.sorted':
    'Sort the starts and the ends, then **sweep** through time. A start takes a room, and an end gives one back.',
  'iv.rooms.first': 'At {time}, **{item}** starts. It gets room **{room}**: {used} in use.',
  'iv.rooms.open':
    'At {time}, **{item}** starts and every room is busy. Open room **{room}**: {used} in use, the most so far.',
  'iv.rooms.reuse':
    'At {time}, **{item}** starts. Room **{room}** is free, so use that: {used} in use.',
  'iv.rooms.free': 'At {time}, **{item}** ends and gives room {room} back: {used} in use.',
  'iv.rooms.done':
    'The busiest moment was at {time}, with **{rooms}** in use. That’s the fewest that will do. Sorting makes it **O(n log n)**.',

  'iv.keep.sorted':
    'Sort by **end** this time. The one that ends first leaves the most room for the rest.',
  'iv.keep.first': '**{item}** ends first, at {end}. Keep it.',
  'iv.keep.take':
    '**{item}** starts at {start}, and the last one kept has ended by {last}. No overlap, so keep it.',
  'iv.keep.skip':
    '**{item}** starts at {start}, but the last one kept runs until {last}. They overlap, so skip it.',
  'iv.keep.done':
    'Kept **{kept}** of {n}, and no other choice keeps more. The pass is O(n), so the sort sets the cost: **O(n log n)**.',
  'iv.keep.done.all':
    'None of them overlap, so all **{kept}** stay. The sort sets the cost: **O(n log n)**.',

  // Grid traversal (docs/patterns.md PT-14; engine/algorithms/patterns/grid-traversal.ts)
  'grid.links.cells':
    'Every open cell is a **vertex**. The solid ones are walls, so leave them out.',
  'grid.links.edges':
    'Join each open cell to the open ones **next to it**: up, right, down and left. Those are the **edges**.',

  'grid.near.start':
    'Where can you go from **{cell}**? Try the four directions in turn: up, right, down, left.',
  'grid.near.off':
    '**{dir}** would be {to}, which is **off the grid**. Skip it. Check this first, before reading the cell.',
  'grid.near.wall': '**{dir}** is {to}, a wall. Skip it.',
  'grid.near.open': '**{dir}** is {to}. It’s on the grid and it’s open, so it’s a **neighbour**.',
  'grid.near.done':
    '{cell} has **{neighbours}**. You never have to build the graph: work the neighbours out when you need them.',

  'grid.fill.start':
    'Fill the start, **{cell}**. Each cell gets a number: the order it was filled in.',
  'grid.fill.visit': 'Go **{dir}** to {cell}. It’s open and not filled yet, so fill it.',
  'grid.fill.back':
    '**{from}** has nowhere new to go, so its call ends. Go back to **{cell}**, the last call with a direction left to try.',
  'grid.fill.done':
    'Every call has ended, with **{cells}** filled. Each cell is filled at most once, so this takes **O(rows × columns)** time.',

  'grid.isl.start':
    'Read the grid one row at a time, looking for **land** that hasn’t been counted yet.',
  'grid.isl.new':
    '**{cell}** is land, and it hasn’t been counted. It’s part of a new island: number **{island}**.',
  'grid.isl.fill':
    'Flood fill from {cell} marks the whole island, {cells}, so none of it is counted again.',
  'grid.isl.skip': '**{cell}** is land too, but it’s already part of island {island}. Skip it.',
  'grid.isl.done':
    'Every cell has been read. Each fill was a new island, so there are **{islands}**. **O(rows × columns)** time.',
  'grid.isl.none': 'Every cell is water, so there are **0** islands.',

  'grid.maze.start':
    'The start, **{cell}**, is 0 steps away. Write **0** in it, and put it in the **queue**.',
  'grid.maze.visit':
    'Take **{cell}** from the front. New next to it, and **{steps}** from the start: {list}. What’s new joins the back of the queue.',
  'grid.maze.visit.none': 'Take **{cell}** from the front. Nothing next to it is new.',
  'grid.maze.found':
    'Take **{cell}** from the front. It’s the **goal**, and its number says it’s **{steps}** from the start.',
  'grid.maze.path':
    'For the path itself, walk back from the goal, each time to a neighbour whose number is **one lower**.',
  'grid.maze.done':
    'The shortest path is **{steps}**. Each cell joins the queue at most once, so this takes **O(rows × columns)** time.',
  'grid.maze.none':
    'The queue is empty, and the goal was never reached. There’s **no path**, so the code returns −1.',

  'grid.spread.start':
    'Put all **{starts}** starts in the queue before anything else. Each one is at minute **0**.',
  'grid.spread.start.one': 'There’s only one start here. Put it in the queue, at minute **0**.',
  'grid.spread.wave':
    'Minute **{minute}**: everything in the queue spreads at once, and reaches {cells}. What’s new is the next queue.',
  'grid.spread.done':
    'Nothing new is left to reach. The last cells were reached at minute **{minute}**, so that’s the answer. **O(rows × columns)** time.',
  'grid.spread.done.zero': 'Every open cell is a start, so it takes **0** minutes.',
  'grid.spread.missed':
    'The queue is empty, but no start can ever reach {cells}. The answer is **never**: the code returns −1.',
  'grid.spread.none': 'There are no starts, so nothing spreads.',

  'grid.edit.wall': '**{cell}** is now {what}.',
  'grid.edit.moved': 'The {what} is now at **{cell}**.',
  'grid.edit.already': 'The {what} is already at **{cell}**.',
  'grid.edit.start.on': 'Added a start at **{cell}**.',
  'grid.edit.start.off': 'Removed the start at **{cell}**.',
  'grid.edit.taken': '**{cell}** is the {what}, so it has to stay open. Move the {what} first.',

  // Backtracking (docs/patterns.md PT-15; engine/algorithms/patterns/backtracking.ts, n-queens.ts)
  'bt.walk.start':
    'Start with an empty path, written **{}**. The letters to choose from are {items}.',
  'bt.walk.choose':
    '**Choose** {item}: add it to the path. Then **explore** from **{path}**: what can come next?',
  'bt.walk.choose.last':
    '**Choose** {item}: the path is now **{path}**. No letter comes after {item}, so there’s nothing left to explore.',
  'bt.walk.undo':
    '**Undo**: take {item} off the path. It’s **{path}** again, just as it was before.',
  'bt.walk.done':
    'Every choice has been tried, and the path is empty again. It went through **{paths}**, using one list.',

  'bt.back':
    'There’s nothing more to add to **{from}**. Undo back to **{to}**, the last path with a choice left.',

  'bt.sub.start': 'Start with an empty path. That’s a subset too, so save it: **{}**.',
  'bt.sub.choose':
    'Choose **{item}**: the path is now **{path}**. Every path is a subset, so save a copy.',
  'bt.sub.done':
    'Every path has been tried: **{answers}**. Copying one takes up to n steps, so this is **O(n · 2ⁿ)** time.',

  'bt.perm.start': 'Start with an empty path. Any of {items} can come first.',
  'bt.perm.empty': 'There are no letters, so the only order is the empty one.',
  'bt.perm.choose':
    'Choose **{item}**, the next letter that isn’t in the path yet. The path is now **{path}**.',
  'bt.perm.full':
    'Choose **{item}**. Every letter is used, so **{path}** is an answer: save a copy.',
  'bt.perm.done':
    'Every order has been tried: {product} = **{answers}**. Copying one takes n steps, so this is **O(n · n!)** time.',
  'bt.perm.many':
    '{letters} letters have **{orders} orders**, too many to draw. Use {max} letters or fewer.',

  'bt.sum.start':
    'Nothing is chosen yet, so all of **{target}** is left to make. The numbers, smallest first: {items}.',
  'bt.sum.zero':
    'The target is 0, and an empty path already adds up to it. Save it: it’s the only answer.',
  'bt.sum.choose': 'Choose **{item}**. The path adds up to {total}, so **{left}** is left to make.',
  'bt.sum.found':
    'Choose **{item}**. The path adds up to **{total}**, so it’s an answer: save a copy.',
  'bt.sum.cut':
    'Next is **{item}**, but only {left} is left to make. It’s too big, and so is every number after it. **Stop here.**',
  'bt.sum.cut.last':
    'Next is **{item}**, but only {left} is left to make. It’s too big, so **don’t explore it**.',
  'bt.sum.done':
    'Every path has been tried or cut: **{answers}**, found in {calls}. Trying every subset would take {all}.',
  'bt.sum.done.all':
    'Every path has been tried: **{answers}**, found in {calls}. Nothing was ever too big, so nothing was cut.',
  'bt.sum.none':
    'Every path has been tried or cut, and none adds up to **{target}**. The list of answers is empty.',

  'bt.queens.start':
    'Put one queen in each row, from the top down. A **×** will mark each square that a queen attacks.',
  'bt.queens.place':
    'Row {row}: **{cell}** is the first square that no queen attacks. Place a queen there.',
  'bt.queens.place.next':
    'Row {row}: **{cell}** is the next square that no queen attacks. Place a queen there.',
  'bt.queens.stuck':
    'Every square in row {row} is attacked, so the queens above it can’t all be right. **Go back.**',
  'bt.queens.undo':
    'Undo: take the queen off **{cell}**, and try a square further along row {row}.',
  'bt.queens.undo.more':
    'The last row with another safe square is row {row}. Undo back to it: take the queen off **{cell}**, and try further along.',
  'bt.queens.done':
    'Every row has a queen, and none attacks another. It took **{placed}** placements, out of {all} ways to put one in each row.',
  'bt.queens.done.one': 'One queen on one square has nothing to attack, so it’s done.',
  'bt.queens.none':
    'Every square in row 0 has been tried, so **{n} queens** can’t be placed on this board.',

  // Union-find (docs/patterns.md PT-16; engine/structures/union-find, engine/structures/graph/groups.ts)
  'uf.missing': 'There is no item **{item}** here. The items are {items}.',
  'uf.find.up':
    '**{item}**’s parent is **{parent}**, not itself, so {item} isn’t the leader. Go up.',
  'uf.find.self':
    '**{item}** is its own parent, so it’s the leader of its group. Nowhere to go up.',
  'uf.find.root':
    '**{leader}** is its own parent, so it’s the **leader** of {item}’s group. Finding it took {steps} up.',
  'uf.compress':
    'On the way back, point {list} straight at **{leader}**. The next find from {item} takes one step.',
  'uf.compress.none':
    '**Nothing to flatten**: no item on the way up from {item} was more than one step from the leader.',
  'uf.union.leaders':
    'Find both leaders first. {a}’s leader is **{leaderA}**, and {b}’s leader is **{leaderB}**.',
  'uf.union.join':
    'Different leaders, so two groups. Point **{join}** at **{keep}**, and they’re one. That leaves **{groups}**.',
  'uf.union.same':
    'Both have the leader **{leader}**, so {a} and {b} are **in one group already**. Nothing changes.',
  'uf.union.self': 'That’s **{a}** twice, and an item is always in its own group. Nothing changes.',
  'uf.rank.leaders':
    'Find both leaders, and compare their ranks. {a}’s is **{leaderA}**, rank {rankA}. {b}’s is **{leaderB}**, rank {rankB}.',
  'uf.rank.higher':
    '**{keep}** has the higher rank, so it stays, and {join} goes under it. The tree gets no taller. That leaves **{groups}**.',
  'uf.rank.tie':
    'The ranks are equal, so either can stay. Point {join} at **{keep}**, and {keep}’s rank goes up to **{rank}**. That leaves **{groups}**.',
  'uf.directed': 'Groups here need edges that go both ways. Make the edges two-way first.',
  'uf.groups.start':
    'Every vertex starts alone, as its own parent. That’s **{count}** groups. The small letter in each vertex is its leader.',
  'uf.extra.start':
    'Every vertex starts alone. Read the edges in order, and look for one that joins two vertices **already in one group**.',
  'uf.groups.compress':
    '**{edge}**: finding {item}’s leader went {path}. Point {list} straight at **{leader}**, so next time is shorter.',
  'uf.groups.join':
    '**{edge}**: the leaders are {leaderA} and {leaderB}, so it joins two groups. Point {join} at **{keep}**. That leaves **{groups}**.',
  'uf.groups.same':
    '**{edge}**: both ends have the leader {leaderA}, so they’re in one group already. Still **{groups}**.',
  'uf.groups.done':
    'Every edge has been read. That leaves **{groups}**, one for each leader: {leaders}.',
  'uf.extra.found':
    '**{edge}**: both ends have the leader {leaderA}, so a path joins them already. This edge closes a loop: it’s the **extra edge**.',
  'uf.extra.none':
    'Every edge joined two groups, so none of them closes a loop. There is **no extra edge**.',

  // In-place list reversal (docs/patterns.md PT-7)
  'rev.empty': 'The list is empty: there is nothing to reverse.',
  'rev.range-bad':
    'Indices {left} to {right} aren’t a part of this list. Pick a From no bigger than To, both from 0 to {last}.',
  'rev.between.one': 'From and To are both {left}: one node is already its own reverse.',
  'rev.between.at-head':
    'The part starts at the head, so no node comes before it: **first** = {first}, and head will move.',
  'rev.between.walk':
    'Walk towards the part: **before** = {before}, the node just before it, and **first** = {first}.',
  'rev.between.after':
    'Count {count} nodes from first. **after** = {after}, the node just past the part.',
  'rev.between.after-end':
    'Count {count} nodes from first. The part runs to the end, so **after** is null.',
  'rev.flip.first':
    'Start **prev** at after, not null. Flip {cur}’s next to {prev}: once reversed, {cur} is the part’s last node, so it leads on to {prev}.',
  'rev.stitch':
    'The part is reversed, and {front} is its new front. Point **before**, {before}, at it. One pass, O(1) extra space.',
  'rev.stitch.head':
    'The part is reversed, and {front} is its new front. Nothing comes before it, so **head** moves to {front}.',
  'rev.between.done':
    'Redrawn in list order: the {count} nodes are reversed, and the rest of the list is just as it was.',
  'rev.groups.one': 'Groups of one are already reversed. Pick k = 2 or more.',
  'rev.groups.count':
    'Count {k} nodes from **start**, {start}. There are enough, so this group is reversed. **after** = {after}.',
  'rev.groups.count-end':
    'Count {k} nodes from **start**, {start}. There are enough, so this group is reversed. It runs to the end: **after** is null.',
  'rev.groups.next':
    '{before} was the group’s first node and is now its last, so it becomes **before**. The next group starts at {start}.',
  'rev.groups.next-end': '{before} is now the group’s last node, and no nodes come after it.',
  'rev.groups.done': 'Fewer than {k} nodes are left, so they stay as they are. Done.',
  'rev.groups.done-none': 'No nodes are left: every group of {k} is reversed. Done.',
  'rev.pal.short': 'A list of fewer than two nodes reads the same both ways.',
  'rev.pal.start':
    'Find the middle first: slow and fast start at the head, slow moving one node and fast two.',
  'rev.pal.half':
    'slow is on {slow}, the start of the second half. Reverse from there to the end, so the second half can be walked backwards.',
  'rev.pal.same': '**left** and **right** both hold {value}. Move both on one node.',
  'rev.pal.meet': 'Both reach the middle node, {value}.',
  'rev.pal.differ':
    '**left** holds {left} but **right** holds {right}: the list is **not** a palindrome.',
  'rev.pal.true':
    'right reached null and every pair matched: the list **is** a palindrome. O(n) time and O(1) extra space.',

  // Monotonic stack (docs/patterns.md PT-5)
  'mono.empty': 'There are no numbers to check.',
  'mono.next.start':
    'For each number, find the first bigger one to its right. The stack holds numbers still waiting for an answer.',
  'mono.next.pop':
    '**{value}** is bigger than **{top}**, so {value} is the answer for index {j}. Pop {top}: it has its answer.',
  'mono.next.push-empty':
    'Nothing is waiting. Push **{value}** (index {i}): it needs an answer too.',
  'mono.next.push':
    'Push **{value}** (index {i}). {below} under it is at least as big, so the stack still gets smaller from bottom to top.',
  'mono.next.done': 'Nothing bigger comes after {left}, so their answer is **–**.',
  'mono.next.done-one': 'Nothing bigger comes after {left}, so its answer is **–**.',
  'mono.warm.start':
    'For each day, how many days until a warmer one? The stack holds days still waiting, coolest on top.',
  'mono.warm.pop':
    '**{value}°** on day {i} is warmer than **{top}°** on day {j}: day {j} waited {i} − {j} = **{days}** days. Pop it.',
  'mono.warm.push-empty': 'No day is waiting. Push day {i}, **{value}°**.',
  'mono.warm.push':
    'Push day {i}, **{value}°**. It isn’t warmer than {below}° below it, so that day keeps waiting.',
  'mono.warm.done': 'Nothing warmer comes after {left}, so those days get **0**.',
  'mono.warm.done-one': 'Nothing warmer comes after {left}, so that day gets **0**.',
  'mono.rect.start':
    'Each number is a bar’s height. Find the biggest rectangle that fits under the bars. The stack holds bars of rising height.',
  'mono.rect.push-empty': 'The stack is empty. Push the bar of height **{value}** (index {i}).',
  'mono.rect.push':
    'Push height **{value}** (index {i}). It isn’t lower than {below} below it, so the stack still rises.',
  'mono.rect.pop':
    'Bar **{top}** can’t reach any further right. Its widest rectangle spans indices {from} to {to}: {top} × {width} = {area}.',
  'mono.rect.pop-best':
    'Bar **{top}** can’t reach any further right. Its widest rectangle spans indices {from} to {to}: {top} × {width} = **{area}**, the best so far.',
  'mono.rect.pop-one':
    'Bar **{top}** can’t reach any further right, or left. Its rectangle is just itself: {top} × 1 = {area}.',
  'mono.rect.pop-best-one':
    'Bar **{top}** can’t reach any further right, or left. Its rectangle is just itself: {top} × 1 = **{area}**, the best so far.',
  'mono.rect.end':
    'Past the end, act as if a bar of height 0 arrives. Every bar taller than 0 still on the stack pops and is measured.',
  'mono.rect.done':
    'The largest rectangle has height {height} and width {width} (indices {from} to {to}): area **{best}**.',
  'mono.rect.done-one':
    'The largest rectangle is the single bar at index {from}: {height} × 1 = **{best}**.',
  'mono.rect.done-zero': 'Every bar has height 0, so the largest rectangle has area **0**.',

  // Prefix sums (docs/patterns.md PT-4)
  'prefix.empty': 'There are no numbers to add up.',
  'prefix.build.start':
    'Start the prefix row with **0**: the total of no numbers. Each cell will hold the total of everything before its index.',
  'prefix.build.add': 'prefix[{next}] = prefix[{i}] + a[{i}] = {before} + {value} = **{total}**.',
  'prefix.build.done':
    'Built in one pass, **O(n)**. The row has {cells} cells, one more than the array, because it starts with 0.',
  'prefix.range.bad':
    'Indices {l} to {r} aren’t a range here. Pick a start and an end from 0 to {last}, with the start first.',
  'prefix.range.start':
    'The prefix row is built once, in O(n). Now add up indices {l} to {r} without walking through them.',
  'prefix.range.look':
    'prefix[{end}] = **{high}** is everything before index {end}. prefix[{l}] = **{low}** is everything before index {l}.',
  'prefix.range.answer':
    'Take away the part before {l}: {high} − {low} = **{sum}**, the sum of indices {l} to {r}. One subtraction: **O(1)**.',
  'prefix.k.start':
    'Count subarrays that sum to **{k}**. Seed the map with **0 → 1**, the empty total before index 0, or subarrays that start at index 0 are missed.',
  'prefix.k.miss':
    'Total so far: **{total}**. A subarray ending here sums to {k} only if an earlier total was {total} − {k} = {need}. The map has never seen {need}.',
  'prefix.k.match-one':
    'Total so far: **{total}**. An earlier total of {total} − {k} = **{need}** was seen once, so one subarray ends here. Count: **{count}**.',
  'prefix.k.match-many':
    'Total so far: **{total}**. An earlier total of {total} − {k} = **{need}** was seen {times} times, so {times} subarrays end here. Count: **{count}**.',
  'prefix.k.store': 'Record this total in the map: **{total} → {times}**.',
  'prefix.k.done':
    'Subarrays that sum to {k}: **{count}**. One pass, with one lookup per number: **O(n)** time.',

  // Hash map lookups (docs/patterns.md PT-3)
  'map.pair.start':
    'Find two numbers that add up to **{target}**. For each number, ask the map: have I already seen the number that completes it?',
  'map.pair.store':
    'To make the target, **{value}** needs **{need}**. That isn’t in the map yet, so remember **{value}** at index {index}.',
  'map.pair.found':
    '**{value}** needs **{need}**, and the map has seen it at index {first}. Indices {first} and {second} add up to **{target}**.',
  'map.pair.none':
    'No two numbers add up to **{target}**. Each number was looked up once, so this took **O(n)** time.',
  'map.pair.too-short': 'With {size} numbers, there is no pair that can add up to **{target}**.',
  'map.count.start': 'Walk the word once and count each letter in the map.',
  'map.count.first': '**{letter}** is new, so add it to the map with a count of 1.',
  'map.count.again': 'Seen **{letter}** before: its count goes up to **{count}**.',
  'map.anagram.empty': 'Type two words to compare.',
  'map.anagram.lengths':
    '{a} has {na} letters and {b} has {nb}. Words of different lengths can’t be anagrams, so stop before counting.',
  'map.anagram.take': 'Take one **{letter}** away for the second word. **{count}** left.',
  'map.anagram.missing':
    '{b} needs another **{letter}**, but {a} has none left. So they are **not** anagrams.',
  'map.anagram.yes':
    'Every count is back to 0, so {a} and {b} use exactly the same letters. They are **anagrams**.',
  'map.unique.empty': 'There are no letters to check.',
  'map.unique.repeat': '**{letter}** appears {count} times, so it isn’t unique. Move on.',
  'map.unique.found':
    '**{letter}** appears only once. It’s the first unique letter, at index **{index}**.',
  'map.unique.none': 'Every letter appears more than once, so there is no unique letter.',

  // Linked lists (engine/structures/linked-list/operations.ts)
  'list.create': 'Make a new node for **{value}**. Nothing points to it yet.',
  'list.search.compare':
    'Is **cur** ({current}) the **{value}** we are looking for? No, so follow **next**.',
  'list.search.found': '**cur** holds **{value}**. We found it.',
  'list.search.not-found':
    '**cur** has gone past the end and is null. **{value}** is not in the list. This search took **O(n)** time.',
  'list.search.empty': 'The list is empty, because the head is null. So **{value}** is not in it.',
  'list.head.link': 'Point the new node’s **next** at the current head, {head}.',
  'list.head.link-back': 'Then point {head}’s **prev** back at the new node.',
  'list.first': 'The list was empty, so **{value}** is now the only node.',
  'list.head.moved':
    'Move **head** to the new node. No other node moved, so this takes **O(1)** time.',
  'list.walk.start':
    'There is no tail pointer, so start **cur** at the head, {value}, and walk along the list.',
  'list.walk': 'Its next pointer is not null, so follow it. **cur** is now at {value}.',
  'list.walk.end': '**cur** is at {value}, and its next pointer is null. This is the last node.',
  'list.tail.link':
    'The **tail** pointer finds the last node, {last}, straight away. Point its **next** at the new node.',
  'list.tail.link.walked': 'Point {last}’s **next** at the new node.',
  'list.tail.link-back': 'Then point the new node’s **prev** back at {last}.',
  'list.tail.moved':
    'Move **tail** to the new node. There was no walking, so this takes **O(1)** time with a tail pointer.',
  'list.tail.walked':
    'Done. But reaching the end took {count} steps, so this takes **O(n)** time without a tail pointer.',
  'list.after.not-found': '**{target}** is not in the list, so there is nothing to insert after.',
  'list.after.link': 'Point the new node’s **next** at {next}, the node after {target}.',
  'list.after.link.last': '{target} is the last node, so the new node’s **next** stays null.',
  'list.after.link.doubly': 'Point the new node’s **next** at {next} and its **prev** at {target}.',
  'list.after.link.last.doubly':
    '{target} is the last node. The new node’s **prev** points at it, and its **next** stays null.',
  'list.after.relinked':
    'Now point {target}’s **next** at **{value}**. Only pointers changed, and no nodes moved.',
  'list.after.relinked.doubly':
    'Now {target}’s **next** and the following node’s **prev** both point at **{value}**. No nodes moved.',
  'list.before.singly':
    'A singly linked list has no **prev** pointers, so it cannot step back from {target}.',
  'list.before.not-found': '**{target}** is not in the list, so there is nothing to insert before.',
  'list.before.link': 'Point the new node’s **next** at {target} and its **prev** at {prev}.',
  'list.before.link.first':
    'Point the new node’s **next** at {target}. {target} is the head, so the new node’s **prev** stays null.',
  'list.before.relinked':
    'Now {prev}’s **next** and {target}’s **prev** both point at **{value}**.',
  'list.before.relinked.head':
    'Now {target}’s **prev** points at **{value}**, and **head** moves to the new node.',
  'list.delete.empty': 'The list is empty, so there is no **{value}** to delete.',
  'list.delete.found': '**cur** holds **{value}**. This is the node to remove.',
  'list.delete.not-found': '**{value}** is not in the list, so nothing is deleted.',
  'list.delete.only': '**{value}** is the only node, so **head** becomes null.',
  'list.delete.head': '**{value}** is the head, so move **head** on to {next}.',
  'list.delete.unlink': 'Point {prev}’s **next** past **{value}**, straight to {next}.',
  'list.delete.unlink.tail':
    'Point {prev}’s **next** past **{value}** to null, and move **tail** back to {prev}.',
  'list.delete.forward': 'Point {prev}’s **next** past **{value}**, to {next}.',
  'list.delete.forward.head': '**{value}** is the head, so move **head** on to {next}.',
  'list.delete.back':
    'Point {next}’s **prev** past **{value}**, back to {prev}. The node already knew both of its neighbours, so this takes **O(1)** time.',
  'list.delete.back.tail': '**{value}** is the tail, so move **tail** back to {prev}.',
  'list.delete.freed': 'Nothing points to **{value}** any more, so it is gone from the list.',
  'list.back.singly':
    'A singly linked list has no **prev** pointers, so it can only be walked from the head.',
  'list.traverse.empty':
    'The list is empty, because the head is null. So there is nothing to visit.',
  'list.visit': 'Visit **{value}**.',
  'list.traversed':
    '**cur** has reached null. All {count} nodes were visited, starting from the head. This takes **O(n)** time.',
  'list.traversed.back':
    '**cur** has reached null. All {count} nodes were visited backwards, starting from the tail.',
  'list.reverse.short': 'A list with fewer than two nodes is already the same as its reverse.',
  'list.reverse.save': 'Save **next** = {next}, so that the rest of the list is not lost.',
  'list.reverse.save.last': '{cur} is the last node, so **next** is null.',
  'list.reverse.flip': 'Flip {cur}’s **next** to point back at **prev**, {prev}.',
  'list.reverse.flip.first':
    'Flip {cur}’s **next** to point at **prev**, which is null. {cur} will become the new tail.',
  'list.reverse.advance': 'Step forward. Now **prev** = {prev} and **cur** = {cur}.',
  'list.reverse.advance.end':
    'Step forward. Now **prev** = {prev}, and **cur** is null. Every arrow has been flipped.',
  'list.reverse.head':
    'Make **head** point at **prev**, which is {head}. Each node was visited once, so this takes **O(n)** time.',
  'list.reverse.done':
    'The list is redrawn with the head on the left. It has the same nodes, but in reverse order.',

  // Hash table (engine/structures/hash-table/operations.ts)
  'hash.fn.sum': 'Add up the letter codes of **{key}**. This gives h("{key}") = {hash}.',
  'hash.fn.polynomial':
    'Mix the letter codes of **{key}**, multiplying by {base} at each letter. This gives h("{key}") = {hash}.',
  'hash.fn.length':
    'This **bad hash** only counts the letters in **{key}**, so h("{key}") = {hash}.',
  'hash.index': '{hash} mod {size} = {bucket}, so **{key}** belongs in bucket {bucket}.',
  'hash.resize.check':
    'With {count} keys in {size} buckets, the **load factor** would be {load}. That is over the limit of {limit}.',
  'hash.resize': 'So first, make a bigger table with {to} buckets instead of {from}.',
  'hash.rehash': '**Rehash** {key}. With {size} buckets, it belongs in bucket {bucket}.',
  'hash.rehash.probed':
    '**Rehash** {key}. Bucket {home} is taken, so it probes on to bucket {bucket}.',
  'hash.resized':
    'All {count} keys have moved. This takes **O(n)** time, but it only happens now and then, so put is still **O(1)** on average.',
  'hash.updated': '**{key}** is already in the table, so its value changes from {old} to {value}.',
  'hash.collision':
    'Bucket {bucket} already holds **{other}**. This is a **collision**. Is {other} the key **{key}**? No.',
  'hash.chain.next': 'Is **{other}** the key **{key}**? No, so move to the next key in the chain.',
  'hash.placed': 'Bucket {bucket} is empty, so **{key}** goes straight in.',
  'hash.chain.appended':
    '**{key}** is not in the chain yet, so it joins the end of bucket {bucket}’s chain.',
  'hash.probe.tombstone':
    'Bucket {bucket} has a **tombstone**. Remember this bucket, but keep checking, because **{key}** may be further along.',
  'hash.collision.probe':
    'Bucket {bucket} holds **{other}**. This is a **collision**, so probe the next bucket, {next}.',
  'hash.probe.next': 'Bucket {bucket} holds **{other}**. Try bucket {next}.',
  'hash.probe.reuse':
    '**{key}** is not in the table, so it takes the tombstone’s place in bucket {bucket}.',
  'hash.probe.placed':
    'Bucket {bucket} is empty, so **{key}** goes in here, away from its home bucket.',
  'hash.full': 'All {size} buckets are taken, so **{key}** has nowhere to go. The table is full.',
  'hash.found': 'Found **{key}**. Its value is {value}.',
  'hash.missing.chain': 'The chain ends without **{key}**, so it is not in the table.',
  'hash.missing.empty': 'Bucket {bucket} is empty, so **{key}** is not in the table.',
  'hash.missing.everywhere': 'Every bucket has been checked, and **{key}** is not in the table.',
  'hash.probe.skip': 'Bucket {bucket} holds **{other}**, not **{key}**. Probe on to bucket {next}.',
  'hash.probe.past-tombstone':
    'Bucket {bucket} has a **tombstone**, which means a key was removed here. Keep going to bucket {next}.',
  'hash.remove.missing': '**{key}** is not in the table, so there is nothing to remove.',
  'hash.chain.removed':
    'Remove **{key}** from bucket {bucket}’s chain. The rest of the chain closes up.',
  'hash.tombstone':
    '**{key}** is replaced by a **tombstone** instead of being emptied. This way, searches for keys further along keep going.',

  // Big O (engine/foundations/big-o/operations.ts)
  'bigo.n-range': 'n must be a whole number from 1 to {max}.',
  'bigo.n': 'n = {n}. The dots show how many steps each curve takes at this size.',
  'bigo.n.zoom': 'n = {n}. The chart zooms out to show values of n up to {xMax}.',
  'bigo.show.constant':
    '**{label}** is constant time. It does the same amount of work whatever n is, like reading an array item by its index.',
  'bigo.show.logarithmic':
    '**{label}** is logarithmic time. It halves the problem at every step, like binary search. At n = {n}, it takes about {steps} steps.',
  'bigo.show.linear':
    '**{label}** is linear time. It takes one step per item, like a single loop. At n = {n}, it takes {steps} steps.',
  'bigo.show.linearithmic':
    '**{label}** grows a little faster than linear. The best general sorting algorithms take this much time.',
  'bigo.show.quadratic':
    '**{label}** is quadratic time, like a loop inside a loop. At n = {n}, it already takes {steps} steps.',
  'bigo.show.exponential':
    '**{label}** is exponential time. Each extra item doubles the work, so it is only practical for very small inputs.',
  'bigo.show.scaled-linear':
    '**{label}** takes a few steps per item, plus a few more. It is still a straight line.',
  'bigo.show.scaled-quadratic':
    '**{label}** is half of n², so it starts out small. Watch what happens as n grows.',
  'bigo.run.lookup': 'Run a **constant lookup**. It reads one item by its index, with n = {n}.',
  'bigo.run.loop': 'Run a **single loop** over n = {n} items, counting each step.',
  'bigo.run.nested':
    'Run a **nested loop**. For each of the {n} items, it loops over all {n} items again.',
  'bigo.run.halving':
    'Run a **halving loop**. It starts at n = {n} and halves it until it reaches 1.',
  'bigo.count': 'Steps so far: **{count}**.',
  'bigo.count.skip': 'Steps so far: **{count}**. Some steps are skipped to save time.',
  'bigo.done.lookup':
    'Done in **{count}** step, whatever n is. The dot sits on the **{label}** line.',
  'bigo.done.loop':
    'Done. It took **{count}** steps for n = {n}. The dot lands on the **{label}** curve.',
  'bigo.done.nested':
    'Done. It took **{count}** steps for n = {n}, which is n × n. The dot lands on the **{label}** curve.',
  'bigo.done.halving':
    'Done. It took **{count}** halvings for n = {n}, which is log₂ n rounded down. The dot sits on the **{label}** curve.',

  // Recursion (engine/foundations/recursion/operations.ts)
  'recursion.call.fact':
    'Call **fact({n})**. {n} is more than 1, so it needs the answer to **fact({m})** first, to work out {n} × fact({m}).',
  'recursion.base.fact':
    'Call **fact({n})**. {n} ≤ 1 is the **base case**, so it returns 1 straight away and makes no more calls.',
  'recursion.return.fact':
    '**fact({m})** returned {child}, so fact({n}) = {n} × {child} = **{result}**. It returns that answer.',
  'recursion.call.fib':
    'Call **fib({n})**, which equals fib({a}) + fib({b}). It calls **fib({a})** first and waits for the answer.',
  'recursion.base.fib':
    'Call **fib({n})**. This is a **base case**, so it returns {n} straight away.',
  'recursion.resume.fib': 'fib({a}) returned **{left}**. Now fib({n}) calls **fib({b})**.',
  'recursion.return.fib':
    'fib({b}) returned **{right}**, so fib({n}) = {left} + {right} = **{result}**.',
  'recursion.return.memo':
    'fib({n}) = {left} + {right} = **{result}**. Save this answer in the **memo** before returning it.',
  'recursion.memo.hit':
    '**fib({n})** is already in the memo, so its answer is **{result}**. No more calls are needed.',
  'recursion.call.broken':
    'Call **fact({n})**. There is no base case, so it always calls **fact({m})** next, and waits.',
  'recursion.overflow':
    'The stack is full after {depth} frames, and there is still no base case. This is called a **stack overflow**.',
  'recursion.too-big': '**{label}** would be too big to draw. Try a value of n from 0 to {max}.',
  'recursion.done': '**{label}** = {result}. Calls made: {calls}. Deepest stack: {depth}.',

  // Trees: parts and traversals (engine/structures/tree/traversals.ts)
  'tree.parts.empty': 'This tree is empty, so the **root** is null.',
  'tree.parts.root': 'The top node, **{value}**, is the **root**. Every other node hangs below it.',
  'tree.parts.children':
    '{value} has two **children**, {children}. In a binary tree, a node can have at most two children.',
  'tree.parts.child':
    '{value} has one **child**, {children}. A node can have no children, one child or two children.',
  'tree.parts.leaves': 'Nodes with no children are called **leaves**. Here they are {leaves}.',
  'tree.parts.height':
    'The longest path down from the root is {path}, which has **{height}** edges. This is the tree’s **height**.',
  'tree.traverse.empty':
    'The tree is empty, because the root is null. So there is nothing to visit.',
  'tree.traverse.done': 'Every node has been visited once, in this order: **{order}**.',
  'tree.pre.visit': 'In pre-order, visit **{value}** first, and then its left and right subtrees.',
  'tree.pre.visit.leaf': 'Visit **{value}**. It is a leaf, so there is nothing below it.',
  'tree.back.right': 'Go back up to {value}. Its left side is done, so now go right to {right}.',
  'tree.in.left': 'We are at {value}. In-order visits the **left subtree first**, so go left.',
  'tree.in.visit':
    'Everything to the left of {value} is done, so visit **{value}**. Then visit its right subtree.',
  'tree.in.visit.no-left': '{value} has no left child, so visit **{value}** now.',
  'tree.post.left': 'We are at {value}. Post-order visits **both children first**, so go left.',
  'tree.post.right-only':
    'We are at {value}. It only has a right child, so visit that child first.',
  'tree.post.visit': 'Both of {value}’s subtrees are done, so now visit **{value}** last.',
  'tree.post.visit.leaf':
    '{value} is a leaf, so it has no children to wait for. Visit **{value}**.',
  'tree.level.start':
    'Put the root, {value}, in a **queue**. Nodes wait in the queue until it is their turn.',
  'tree.level.dequeue': 'Take **{value}** from the front of the queue and visit it.',
  'tree.level.enqueue.both': 'Add {value}’s children, {children}, to the back of the queue.',
  'tree.level.enqueue.one': 'Add {value}’s child, {children}, to the back of the queue.',
  'tree.iter.push': 'Push **{value}** onto the stack, and go left.',
  'tree.iter.push.right':
    'Go right to {value}. Push **{value}** onto the stack, and go left from there.',
  'tree.iter.pop':
    'There is nothing more to the left. Pop **{value}**, visit it, and then go right.',
  'tree.iter.pop.no-right': 'Pop **{value}** and visit it. It has no right child.',
  'tree.add.root': 'The tree was empty, so **{value}** becomes the root.',
  'tree.add.find.left':
    'Look level by level for the first free spot. {parent} has no left child, so **{value}** goes there.',
  'tree.add.find.right':
    'Look level by level for the first free spot. {parent} has no right child, so **{value}** goes there.',
  'tree.add.linked': '**{value}** is now {parent}’s child.',
  'tree.full':
    'The tree holds {limit} nodes, which is the most that fits, so **{value}** is not added.',

  // Binary search tree (engine/structures/tree/bst.ts)
  'bst.search.empty': 'The tree is empty, so **{value}** is not in it.',
  'bst.search.left': '{value} is less than {current}, so it can only be in the **left** subtree.',
  'bst.search.right':
    '{value} is greater than {current}, so it can only be in the **right** subtree.',
  'bst.search.left.end': '{value} is less than {current}, so go **left**.',
  'bst.search.right.end': '{value} is greater than {current}, so go **right**.',
  'bst.search.found':
    'Found **{value}** after {steps} comparisons, one for each level of the tree.',
  'bst.search.missing':
    '{parent} has no {side} child, so **{value}** is not in the tree. If it were added, it would go right here.',
  'bst.insert.root': 'The tree was empty, so **{value}** becomes the root.',
  'bst.insert.left': 'Insert {value}. It is less than {current}, so go **left**.',
  'bst.insert.right': 'Insert {value}. It is greater than {current}, so go **right**.',
  'bst.insert.left.end': '{value} is less than {current}, and {current} has no left child.',
  'bst.insert.right.end': '{value} is greater than {current}, and {current} has no right child.',
  'bst.insert.duplicate':
    '**{value}** is already in the tree. A BST keeps only one copy of each value, so stop here.',
  'bst.insert.linked':
    '**{value}** becomes {parent}’s {side} child. It is a new leaf, in exactly the place where a search will look for it.',
  'bst.min.empty': 'The tree is empty, so there is no smallest value.',
  'bst.min.walk': 'Smaller values are always to the left, so go from {current} to {next}.',
  'bst.min.found': '**{value}** has no left child, so it is the **smallest** value.',
  'bst.max.empty': 'The tree is empty, so there is no largest value.',
  'bst.max.walk': 'Larger values are always to the right, so go from {current} to {next}.',
  'bst.max.found': '**{value}** has no right child, so it is the **largest** value.',
  'bst.delete.empty': 'The tree is empty, so there is no **{value}** to delete.',
  'bst.delete.left': 'Delete {value}. It is less than {current}, so go **left**.',
  'bst.delete.right': 'Delete {value}. It is greater than {current}, so go **right**.',
  'bst.delete.left.end': '{value} is less than {current}, and {current} has no left child.',
  'bst.delete.right.end': '{value} is greater than {current}, and {current} has no right child.',
  'bst.delete.missing': '**{value}** is not in the tree, so nothing is deleted.',
  'bst.delete.found.0': 'Found **{value}**. It is a **leaf**, which is the easy case.',
  'bst.delete.found.1': 'Found **{value}**. It has **one child**, {child}.',
  'bst.delete.found.2':
    'Found **{value}**. It has **two children**, so it cannot simply be removed.',
  'bst.delete.leaf': 'Remove **{value}**. Nothing hangs below it, so it can simply be removed.',
  'bst.delete.child':
    'Point {parent} past **{value}**, straight to {child}. The child’s subtree moves up one level.',
  'bst.delete.child.root': '**{value}** was the root, so its child {child} becomes the new root.',
  'bst.delete.succ.start':
    'Use its **in-order successor**, which is the smallest value to the right of {value}. Start at {right}.',
  'bst.delete.succ.left': 'Keep going left. **succ** is now at {succ}.',
  'bst.delete.copy':
    '{succ} has no left child, so it is the successor. Copy **{succ}** into {value}’s node.',
  'bst.delete.succ.removed':
    'Now remove the old **{value}**. It is a leaf, so it can simply be removed.',
  'bst.delete.succ.child':
    'Now remove the old **{value}**. Its right child, {child}, moves up into its place.',

  // AVL tree (engine/structures/tree/avl.ts). Heights count levels: an empty subtree is 0.
  'avl.check':
    'At {value}, the left subtree is {left} tall and the right is {right} tall. The balance is **{balance}**, which is fine.',
  'avl.check.off':
    'At {value}, the left subtree is {left} tall and the right is {right} tall. The balance is **{balance}**, so this node is out of balance.',
  'avl.unbalanced.ll':
    'At {value}, the left subtree is {left} tall and the right is {right} tall. The balance is **{balance}**, so it is left-heavy, and {child} also leans left. This is the **LL** case.',
  'avl.unbalanced.rr':
    'At {value}, the left subtree is {left} tall and the right is {right} tall. The balance is **{balance}**, so it is right-heavy, and {child} also leans right. This is the **RR** case.',
  'avl.unbalanced.lr':
    '{value} has a balance of **{balance}**, so it is left-heavy. But {child} leans right ({lean}), which makes a zig-zag. This is the **LR** case.',
  'avl.unbalanced.rl':
    '{value} has a balance of **{balance}**, so it is right-heavy. But {child} leans left ({lean}), which makes a zig-zag. This is the **RL** case.',
  'avl.rotate.right':
    '**Rotate right** at {value}. {child} rises into its place, and {value} becomes its right child.',
  'avl.rotate.left':
    '**Rotate left** at {value}. {child} rises into its place, and {value} becomes its left child.',
  'avl.rotate.left.first':
    'First, **rotate left** at {value}, so that {child} rises. Now the zig-zag is a straight line.',
  'avl.rotate.right.first':
    'First, **rotate right** at {value}, so that {child} rises. Now the zig-zag is a straight line.',
  'avl.rotate.right.then':
    'Then **rotate right** at {value}, so that {child} rises to the top of this subtree.',
  'avl.rotate.left.then':
    'Then **rotate left** at {value}, so that {child} rises to the top of this subtree.',
  'avl.fixed.insert':
    'The subtree under **{value}** is balanced again, and it is as tall as it was before the insert. So nothing above it needs checking.',
  'avl.fixed.delete':
    'The subtree under **{value}** is balanced again. It may be shorter now, so keep checking upwards.',
  'avl.fixed.root':
    'The tree is balanced again, with **{value}** as the new root. There is nothing above it to check.',
  'avl.balanced':
    'Every node on the path is balanced, with a balance of −1, 0 or +1. This is still an **AVL tree**.',
  'avl.balances.ok': 'Every balance is −1, 0 or +1, so this is a valid **AVL tree**.',
  'avl.balances.off':
    'At least one node has a balance outside −1 to +1, so this tree needs **rebalancing**.',

  // Heap (engine/structures/heap/operations.ts). {top} is smallest or largest, {better} smaller
  // or larger, {lt} < or >, {name} min or max.
  'heap.empty': 'The heap is empty.',
  'heap.order.root': 'Index **0** is the root, {value}.',
  'heap.order.next':
    'Index **{index}** is {value}. It is the next spot, going level by level and from left to right.',
  'heap.order.done':
    'If you read the tree level by level, you get the array. So the tree **is** the array, and no pointers are needed.',
  'heap.no-index': 'There is no index {index}, because the heap has {size} items.',
  'heap.family.children':
    'Index {index} holds {value}. Its children are at 2×{index}+1 = {left} and 2×{index}+2 = {right}. They are {children}.',
  'heap.family.child':
    'Index {index} holds {value}. Its one child is at 2×{index}+1 = {left}. It is {children}.',
  'heap.family.leaf':
    'Index {index} holds {value}. 2×{index}+1 = {left} is past the end of the array, so this node is a leaf.',
  'heap.family.root': 'Index 0 is the root, so it has no parent.',
  'heap.family.parent':
    'Its parent is at (i − 1) ÷ 2, rounded down. That is ({index} − 1) ÷ 2 = {parent}, which holds {value}.',
  'heap.full':
    'The heap holds {limit} items, which is the most that fits, so **{value}** is not added.',
  'heap.insert.first': 'The heap was empty, so **{value}** goes in at index 0, which is the root.',
  'heap.insert.append':
    'Add **{value}** at the end, at index {index}. This is the next free spot in the tree.',
  'heap.up.compare': '{value} {lt} {parent}, so it belongs above its parent. They **swap**.',
  'heap.up.swap': 'Swap: **{value}** moves up to index {index}.',
  'heap.up.stop':
    '{parent}, its parent, already belongs above **{value}**, so the heap is in order.',
  'heap.up.root': '**{value}** has reached the root, so it is the new {top} value.',
  'heap.down.compare':
    'Of its children, **{child}** is {better}. {child} {lt} {value}, so they **swap**.',
  'heap.down.compare.one': 'Its only child is **{child}**. {child} {lt} {value}, so they **swap**.',
  'heap.down.swap': 'Swap: **{value}** moves down to index {index}.',
  'heap.down.stop':
    'Its {better} child, {child}, does not belong above **{value}**, so the heap is in order.',
  'heap.down.leaf': '**{value}** has no children below it now, so the heap is in order.',
  'heap.extract.empty': 'The heap is empty, so there is no {name} to extract.',
  'heap.extract.root': 'The root, **{value}**, is the {top}. Take it out.',
  'heap.extract.only': '**{value}** was the only item, so the heap is now empty.',
  'heap.extract.move':
    '{value} has been removed. Move the last item, **{last}**, into the root’s place, so that the tree stays complete.',
  'heap.peek':
    'The {top} value is always at the root, so it is **{value}**. This takes one step, **O(1)**.',
  'heap.peek.empty': 'The heap is empty, so there is nothing to peek at.',
  'heap.build.small': 'A list with one item or none is already a heap.',
  'heap.build.start':
    'Here are the numbers as given. They form a complete tree, but not a heap yet. The nodes from index {first} onwards are leaves, and each leaf is already a heap.',
  'heap.build.node':
    'Sift down from index {index}, which holds **{value}**. Each parent is handled in turn, starting with the last one.',
  'heap.build.done':
    'Done. This is now a {name}-heap, with **{value}** on top. Building it from the bottom up took **O(n)** time.',

  // Heap sort (engine/structures/heap/sort.ts)
  'heap-sort.swap':
    'The root, **{value}**, is the largest item in the heap. Swap it with the heap’s last item, {last}, at index {index}.',
  'heap-sort.swap.two':
    'Two items are left in the heap. The root, **{value}**, is the larger, so swap it with {last} at index {index}.',
  'heap-sort.placed':
    '**{value}** is now in its **final place**, at index {index}. The heap shrinks to {size} items, and the sorted part grows by one.',
  'heap-sort.placed.one':
    '**{value}** is now in its **final place**, at index {index}. The heap is down to one item.',
  'heap-sort.sift':
    '**{value}** is at the root now, but it is probably too small to stay there. Sift it down, inside the heap only.',
  'heap-sort.last':
    'Only **{value}** is left in the heap. It is the smallest item, so it is already in place. The array is **sorted**.',
  'heap-sort.already': 'Every item is already in its sorted place, so there is nothing to do.',
  'heap-sort.not-heap':
    'This is not a max-heap yet, so the root, {value}, may not be the largest. **Build** the heap first.',

  // Graph edits (engine/structures/graph/operations.ts). {arrow} is – or →.
  'graph.node.added': 'Added node **{label}**.',
  'graph.full': 'A graph here can have at most {limit} nodes, so there is no room for another.',
  'graph.crowded': 'That is too close to **{near}**. Nodes need some space around them.',
  'graph.missing': 'There is no node **{label}**.',
  'graph.edge.added': 'Added the edge **{from}{arrow}{to}**.',
  'graph.edge.added.weighted': 'Added the edge **{from}{arrow}{to}**, with weight {weight}.',
  'graph.edge.self': 'An edge must join two different nodes, so **{from}** cannot join itself.',
  'graph.edge.exists': '**{from}{arrow}{to}** is already an edge.',
  'graph.edge.missing': 'There is no edge **{from}{arrow}{to}**.',
  'graph.node.removed': 'Removed node **{label}**.',
  'graph.node.removed.edge': 'Removed node **{label}** and the edge that touched it.',
  'graph.node.removed.edges': 'Removed node **{label}** and the {edges} edges that touched it.',
  'graph.edge.removed': 'Removed the edge **{from}{arrow}{to}**.',
  'graph.node.moved': 'Moved node **{label}**. Its edges move with it.',
  'graph.weight.set': '**{from}{arrow}{to}** now has weight **{weight}**.',
  'graph.weight.bad':
    'A weight must be a whole number from {min} to {max}, so {weight} is not allowed.',
  'graph.directed.on':
    'The graph is now **directed**. Each edge goes one way, from its first node to its second.',
  'graph.directed.off': 'The graph is now **undirected**. Every edge goes both ways.',
  'graph.directed.off.merged':
    'The graph is now **undirected**, so every edge goes both ways. Pairs of edges in opposite directions were merged ({merged} merged).',
  'graph.weighted.on':
    'The graph is now **weighted**. Each edge has a number, such as a distance or a cost.',
  'graph.weighted.off': 'The graph is now **unweighted**. Every edge counts the same.',

  // Graph basics (engine/structures/graph/basics.ts)
  'graph.empty': 'The graph is empty, so there is nothing to look at yet.',
  'graph.parts.vertices':
    'This graph has {count} **vertices**, which are also called nodes. They are {labels}. Each vertex stands for a thing, such as a place.',
  'graph.parts.edge':
    'There is 1 **edge**, and it joins two vertices. Vertices joined by an edge are called **neighbours**.',
  'graph.parts.edges':
    'There are {count} **edges**, and each one joins two vertices. Vertices joined by an edge are called **neighbours**.',
  'graph.neighbours': '**{label}**’s **neighbours** are {list}. Each of them is one edge away.',
  'graph.neighbours.directed':
    '**{label}**’s edges lead out to {list}. Edges coming into {label} point the other way, so they do not count.',
  'graph.neighbours.none': '**{label}** has no edges going out, so it has no neighbours.',
  'graph.degree': '**{label}** has {degree} edges, so its **degree** is {degree}.',
  'graph.degree.one': '**{label}** has 1 edge, so its **degree** is 1.',
  'graph.degree.directed':
    '**{label}** has {into} edges coming in and {out} going out, shown as in/out. These are its **in-degree** and **out-degree**.',
  'graph.degree.done':
    'The degrees add up to {total}. That is twice the number of edges, {edges}, because every edge has two ends.',
  'graph.degree.done.directed':
    'The in-degrees add up to {edges}, and so do the out-degrees. That is the number of edges, because each edge leaves one vertex and enters one.',
  'graph.list.start':
    'An **adjacency list** keeps a list for each vertex, holding the vertices it links to. All the lists are empty so far.',
  'graph.list.add':
    'For the edge **{from}–{to}**, add {to} to {from}’s list, and add {from} to {to}’s list.',
  'graph.list.add.directed':
    'For the edge **{from}→{to}**, add {to} to {from}’s list. The edge only goes one way.',
  'graph.list.done':
    'There are {entries} entries for {edges} edges. This uses **O(V + E)** space, and each vertex’s neighbours are kept together.',
  'graph.list.done.weighted':
    'There are {entries} entries for {edges} edges, and each entry also holds its weight. This uses **O(V + E)** space.',
  'graph.matrix.start':
    'An **adjacency matrix** is a {n} × {n} grid. The cell at row A, column B says whether there is an edge from A to B.',
  'graph.matrix.set':
    'For the edge **{from}–{to}**, put {value} at row {from}, column {to}, and also at row {to}, column {from}.',
  'graph.matrix.set.directed':
    'For the edge **{from}→{to}**, put {value} at row {from}, column {to}. Row {to}, column {from} stays 0.',
  'graph.matrix.done':
    'There are {cells} cells for {edges} edges, so this uses **O(V²)** space, and most cells are 0. But you can check any pair of vertices in **O(1)** time.',
  'graph.walk.short': 'A walk needs at least two vertices.',
  'graph.walk.missing': 'There is no edge **{from}{arrow}{to}**, so the walk cannot go that way.',
  'graph.walk.start': 'Start at **{label}**.',
  'graph.walk.step': 'Follow the edge **{from}{arrow}{to}**.',
  'graph.walk.cycle':
    'We are back at **{label}** after {count} edges, without using any edge twice. This is called a **cycle**.',
  'graph.walk.path':
    'This is a **path** from {from} to {to}, because no vertex appears twice. It has {count} edges, so its **length** is {count}.',
  'graph.walk.path.one':
    'This is a **path** from {from} to {to} with just 1 edge, so they are neighbours.',
  'graph.walk.path.weighted':
    'This is a **path** from {from} to {to}. It has {count} edges, and their weights add up to **{total}**.',
  'graph.walk.repeats':
    'That walk visits a vertex twice, so it is neither a simple path nor a cycle.',

  // Breadth-first search (engine/structures/graph/search.ts)
  'graph.bfs.start':
    'Start at **{label}**, at distance 0. Mark it as **seen** and put it in the **queue**.',
  'graph.bfs.dequeue':
    'Take **{label}** from the front of the queue and visit it. Its distance is {distance}. Now check its neighbours.',
  'graph.bfs.dequeue.none':
    'Take **{label}** from the front of the queue and visit it. It has no edges going out.',
  'graph.bfs.found': '**{label}** is the target. We found it, so the search stops.',
  'graph.bfs.skip': '**{label}** has already been seen, so skip it.',
  'graph.bfs.discover':
    '**{label}** is new. Mark it as seen, at distance {distance}, and add it to the back of the queue.',
  'graph.bfs.done':
    'The queue is empty, so the search is done. The visit order was {order}. Each vertex and edge was handled once, so this is **O(V + E)**.',
  'graph.bfs.done.unreached':
    'The queue is empty, so the search is done. There is no path from {label} to {missed}, so BFS never saw them.',
  'graph.path.same': '**{label}** is already the target. The path is just {label}, with 0 edges.',
  'graph.path.none':
    'The queue ran out without reaching **{to}**. There is no path from {from} to {to}.',
  'graph.path.back': '**{label}** was found from **{parent}**, so step back to it.',
  'graph.path.done':
    'The shortest path is **{path}**, with {count} edges. BFS always reaches each vertex using the fewest edges.',
  'graph.path.done.one': 'The shortest path is **{path}**, which is a single edge.',
  'graph.levels.start': 'Level 0 is the start, **{label}**, 0 edges away.',
  'graph.levels.one': 'Level 1 is {list}, the neighbours of {label}. Each one is 1 edge away.',
  'graph.levels.next':
    'Level {level} is {list}. These are one edge past the level before, so they are {level} edges from {label}.',
  'graph.levels.done':
    'This is what **breadth-first** means. Every vertex in one level comes before any vertex in the next level.',
  'graph.levels.unreached': 'No level holds {missed}, because no path leads there from {label}.',
  'graph.tree.edges':
    'BFS found new vertices through {count} edges. These edges form the **BFS tree**, with {label} as its root.',
  'graph.tree.others':
    'The other {count} edges led to vertices that were already seen. Each path in the tree from {label} is a shortest path.',
  'graph.tree.others.one':
    'The other edge led to a vertex that was already seen. Each path in the tree from {label} is a shortest path.',
  'graph.tree.others.none':
    'No edges are left over, so the graph is itself a tree. Each path from {label} is a shortest path.',

  // Depth-first search (engine/structures/graph/search.ts)
  'graph.dfs.start':
    'Start at **{label}**. Visit it and mark it as **visited**. Its call goes on the **call stack**.',
  'graph.dfs.visit':
    'Visit **{label}** and mark it as visited. Its call goes on top of the call stack.',
  'graph.dfs.skip': '**{label}** has already been visited, so skip it.',
  'graph.dfs.deeper':
    '**{label}** has not been visited yet, so go **deeper** by calling dfs on {label}.',
  'graph.dfs.back':
    'There is nothing new to visit from **{label}**. Its call returns, and we **backtrack** to {back}.',
  'graph.dfs.finish':
    'There is nothing new to visit from **{label}** either. The first call returns, and the call stack is now empty.',
  'graph.dfs.done':
    'Done. The visit order was {order}. Each vertex and edge was handled once, so this is **O(V + E)**.',
  'graph.dfs.done.unreached':
    'Done. There is no path from {label} to {missed}, so the search never reached them.',
  'graph.iter.start':
    'Push **{label}** onto a **stack** of our own. This stack does the same job as the call stack.',
  'graph.iter.skip': 'Pop **{label}**. It was visited after it was pushed, so skip it.',
  'graph.iter.visit': 'Pop **{label}** off the top and visit it.',
  'graph.iter.visit.none':
    'Pop **{label}** off the top and visit it. All its neighbours are already visited, so there is nothing to push.',
  'graph.iter.push':
    'Push its unvisited neighbours, {list}, in reverse order, so that **{first}** comes off next.',
  'graph.iter.push.one': 'Push its unvisited neighbour, **{first}**.',
  'graph.iter.done':
    'The stack is empty, so the search is done. The visit order was {order}, the same as with recursion.',
  'graph.cycle.visit': 'Visit **{label}**. The **path** so far is {path}.',
  'graph.cycle.parent':
    '**{label}** is the vertex we just came from. Going back along the same edge is not a cycle.',
  'graph.cycle.found':
    '**{label}** is already on the path, so this edge closes a **cycle**. The cycle is {cycle}.',
  'graph.cycle.finished':
    '**{label}** was finished earlier and is not on the current path, so there is no cycle through it.',
  'graph.cycle.deeper': '**{label}** has not been visited yet, so go deeper.',
  'graph.cycle.back': 'There is nothing new to visit from **{label}**, so take it off the path.',
  'graph.cycle.start': '**{label}** has not been visited yet, so start a new search from it.',
  'graph.cycle.none':
    'Every vertex has been visited, and no edge led back onto the path. So there is **no cycle**.',
  'graph.cycle.none.directed':
    'No edge led back onto the path, so there is **no cycle**. A directed graph like this is called a **DAG**.',
  'graph.comp.directed':
    'Components are shown here only for undirected graphs. Make the edges two-way first.',
  'graph.comp.start':
    '**{label}** is not in a component yet. Start component **{count}** there, and find every vertex it can reach.',
  'graph.comp.visit': '**{label}** can be reached, so it is in component {count} too.',
  'graph.comp.done':
    'There are **{count} connected components**. No edge joins one component to another.',
  'graph.comp.done.one':
    'There is only one component, because every vertex can reach every other vertex. The graph is **connected**.',

  // Topological sort (engine/structures/graph/topo.ts)
  'topo.undirected':
    'A topological order needs one-way edges. A two-way edge has no “before” and “after”.',
  'topo.indegree.zero':
    '**{label}** has no edges coming in, so its **in-degree** is 0. Nothing has to come before it.',
  'topo.indegree.one': '**{label}** has 1 edge coming in, so its **in-degree** is 1.',
  'topo.indegree': '**{label}** has {count} edges coming in, so its **in-degree** is {count}.',
  'topo.indegree.none':
    'Every vertex has an edge coming in, so none of them can go first. This means there must be a **cycle**.',
  'topo.indegree.done': '{list} can go first, because nothing has to come before them.',
  'topo.start.count':
    'Count each vertex’s **in-degree**, which is the number of edges coming into it.',
  'topo.start.none':
    'No vertex has an in-degree of 0. Each one waits for another, so nothing can start.',
  'topo.start.one':
    '**{list}** has an in-degree of 0, so nothing comes before it. It joins the **queue**.',
  'topo.start':
    '**{list}** have an in-degree of 0, so nothing comes before them. They join the **queue**.',
  'topo.take': 'Take **{label}** from the queue. It is next in the order. Now remove its edges.',
  'topo.ready':
    'Remove {from}→{to}. {to}’s in-degree drops to 0. Everything it needs is done, so it joins the queue.',
  'topo.drop.one':
    'Remove {from}→{to}. {to}’s in-degree drops to 1, so it still waits for one more.',
  'topo.drop':
    'Remove {from}→{to}. {to}’s in-degree drops to {count}, so it still waits for {count} more.',
  'topo.cycle':
    'The queue is empty, but {list} are still waiting. They are on a **cycle**, or they come after one. No valid order exists.',
  'topo.done':
    'The order is **{order}**. Every edge points forward in this order. Each vertex and edge was handled once, so this is **O(V + E)**.',

  // Dijkstra's algorithm (engine/structures/graph/dijkstra.ts)
  'dij.table':
    'This is the **distance table**. {label} is 0 away from itself. Every other vertex is ∞ (infinity) until a path to it is found.',
  'dij.start':
    'Start at **{label}**, at distance 0. The other vertices are ∞ for now. {label} goes into the **priority queue**.',
  'dij.pop.start':
    'Take **{label}** (distance 0), the closest vertex. It is now **settled**, which means its distance is final.',
  'dij.pop':
    'Take **{label}** (distance {distance}), the closest vertex that is not settled yet. No other route can be cheaper, so it is now **settled**.',
  'dij.stale':
    'Take {label} (distance {distance}). This is an old entry. {label} was already settled at {best}, so skip it.',
  'dij.found': '**{label}** is settled at {distance}. It is the target, so stop.',
  'dij.settled': '**{to}** is already settled, so skip it.',
  'dij.settled.late':
    '{from}{arrow}{to}: {distance} + {weight} = {offer}, which beats {best}. But **{to}** is already settled, and Dijkstra’s algorithm never goes back to change it.',
  'dij.keep':
    '{from}{arrow}{to}: {distance} + {weight} = {offer}, which is not better than {best}. Keep {best}.',
  'dij.relax.first':
    '{from}{arrow}{to}: {distance} + {weight} = {offer}, which is better than ∞. **{to}** gets the distance {offer}, via {from}.',
  'dij.relax':
    '{from}{arrow}{to}: {distance} + {weight} = {offer}, which is better than {best}. **{to}** drops to {offer}, via {from}.',
  'dij.done':
    'Every vertex is settled. The table now holds the cheapest distance from {label} to each vertex.',
  'dij.done.unreached': 'The queue is empty. {list} cannot be reached, so their distance stays ∞.',
  'dij.done.wrong':
    'Done, but the answer is **wrong** for {list}. A negative edge found a cheaper way after the vertex was settled, and Dijkstra’s algorithm cannot fix that.',
  'dij.path.none': '**{to}** was never reached, so there is no path from {from} to {to}.',
  'dij.path.read':
    'After Dijkstra’s algorithm, **{label}**’s distance is {distance}. Its via column shows which vertex it came from.',
  'dij.path.back': '**{label}** came via **{via}**, so step back to it.',
  'dij.path.done': 'The cheapest path is **{path}**, with a total of **{total}**.',

  // Minimum spanning trees (engine/structures/graph/mst.ts). {edge} reads A–C.
  'mst.directed':
    'This graph has one-way edges. A spanning tree here needs **two-way** edges, so this cannot run.',
  'mst.unweighted':
    'This graph has no weights, so every spanning tree costs the same. Turn **weights** on to find the cheapest.',
  'mst.prim.start':
    'Start the tree at **{label}**. Its edges go **on offer**, cheapest first: {list}.',
  'mst.prim.start.alone':
    'Start the tree at **{label}**. It has no edges, so nothing goes on offer.',
  'mst.prim.skip':
    '**{edge}** ({weight}) is the cheapest on offer, but both ends are in the tree already. It would make a **cycle**, so throw it away.',
  'mst.prim.take':
    '**{edge}** ({weight}) is the cheapest on offer, and it reaches **{label}**, which is new. Add both to the tree. Total so far: {total}.',
  'mst.prim.offer': '{label}’s edges to vertices outside the tree go on offer: {list}.',
  'mst.prim.pieces':
    'Nothing is left on offer, but {list} never joined the tree. The graph is in pieces, so it has **no spanning tree**.',
  'mst.kruskal.start':
    'Sort all {count} edges by weight, cheapest first. Each vertex starts in a **group** of its own.',
  'mst.kruskal.skip':
    'Next is **{edge}** ({weight}). {a} and {b} are both in group {groupA}, so they are joined already. It would make a **cycle**: skip it.',
  'mst.kruskal.take':
    'Next is **{edge}** ({weight}). {a} is in group {groupA}, {b} in group {groupB}: not joined yet, so take it. Group {join} joins group {keep}. Total: {total}.',
  'mst.kruskal.pieces':
    'Every edge has been tried, but {groups} groups are left. The graph is in pieces, so this is a **spanning forest**: one tree per piece, weighing {total}.',
  'mst.done':
    'Every vertex is joined. These {count} edges weigh **{total}** in all, the least possible: the **minimum spanning tree**.',

  // Dynamic programming (engine/algorithms/dynamic-programming/)
  'dp.naive.first':
    'Asked for **ways({i})**: that is ways({a}) + ways({b}), so work both of those out first.',
  'dp.naive.again':
    'Asked for **ways({i})** again, {times} now. Nothing was written down, so it is worked out from scratch.',
  'dp.naive.base': '**ways({i}) = 1**, a base case. Worked out {times} so far.',
  'dp.naive.done':
    'ways({n}) = **{answer}**, after {calls} calls. ways({most}) alone was worked out {times}: the same **subproblems** again and again.',
  'dp.memo.call':
    'ways({i}) is not in the memo yet. Mark it **?** and ask for ways({a}) and ways({b}).',
  'dp.memo.hit': 'ways({i}) is already in the memo: **{value}**. Read it back, no work needed.',
  'dp.memo.base': '**ways({i}) = 1**, a base case. Write it in the memo.',
  'dp.memo.fill':
    'ways({i}) = {x} + {y} = **{value}**. Write it in the memo, so it is never worked out again.',
  'dp.memo.done':
    'ways({n}) = **{answer}** after {calls} calls, not {naive}: each answer was worked out **once**.',
  'dp.table.base': 'Bottom up: start with the base cases, **ways(0) = 1** and **ways(1) = 1**.',
  'dp.table.fill':
    'ways({i}) = ways({a}) + ways({b}) = {x} + {y} = **{value}**. Both are already in the table.',
  'dp.table.done':
    'The last cell is the answer: **{answer}** ways up {n} stairs, in one pass from left to right.',
  'dp.stairs.set': 'A fresh table for **{n}** stairs.',
  'dp.not-filled': 'Fill the table first: the answer is read back from it.',
  'dp.ks.start':
    'With no items, nothing fits: the top row is **0** for every capacity from 0 to {capacity}.',
  'dp.ks.heavy':
    '{item} weighs {weight}, more than capacity {c}, so it can’t go in. Copy **{value}** from above.',
  'dp.ks.take':
    'Capacity {c}: leave {item} for {leave}, or take it for {worth} + {restValue} (best at {rest}) = {take}. Take it: **{value}**.',
  'dp.ks.leave':
    'Capacity {c}: leave {item} for {leave}, or take it for {worth} + {restValue} (best at {rest}) = {take}. Leave it: **{value}**.',
  'dp.ks.answer':
    'The bottom-right cell is the best value that fits in capacity {capacity}: **{value}**.',
  'dp.ks.took':
    '{value} is more than {above} above it, so **{item} was taken**. Its weight {weight} leaves capacity {rest}.',
  'dp.ks.not': '{value} is the same as above it, so {item} was **left out**.',
  'dp.ks.picked': 'Take **{list}**: weight {weight}, value **{value}**.',
  'dp.ks.picked.none': 'Nothing fits, so the bag stays empty.',
  'dp.ks.set': 'The same items in a fresh table, capacity **{capacity}**.',
  'dp.lcs.start':
    'With an empty word on either side nothing is shared, so row and column 0 are all **0**.',
  'dp.lcs.match':
    '{x} and {x} **match**: one more than the cell up and to the left. {diag} + 1 = **{value}**.',
  'dp.lcs.differ':
    '{x} and {y} differ, so one goes unused. Take the larger of above ({up}) and left ({left}): **{value}**.',
  'dp.lcs.answer': 'The bottom-right cell: {a} and {b} share a subsequence of **{value}** letters.',
  'dp.lcs.back.match': '{x} matches, so it is part of the answer. Step up and to the left.',
  'dp.lcs.back.up':
    '{x} and {y} differ. Above ({up}) is at least as large as left ({left}), so step **up**.',
  'dp.lcs.back.left':
    '{x} and {y} differ. Left ({left}) is larger than above ({up}), so step **left**.',
  'dp.lcs.word': '**{word}** is a longest common subsequence of {a} and {b}.',
  'dp.lcs.word.none': '{a} and {b} share no letters, so their longest common subsequence is empty.',

  // Circular linked list (engine/structures/linked-list/circular.ts)
  'circ.first':
    'The list was empty, so **{value}** is the only node. Its next pointer points back at **itself**.',
  'circ.link': 'Point the new node’s **next** at the head, {head}.',
  'circ.close.head':
    'Point the tail, {tail}, at the new node. The circle now closes through the new node.',
  'circ.close.tail':
    'Point the old tail, {tail}, at the new node, so that the circle runs through it.',
  'circ.head.moved':
    'Move **head** to the new node. Thanks to the tail pointer, this takes **O(1)** time.',
  'circ.tail.moved':
    'Move **tail** to the new node. There was no walking, so both ends take **O(1)** time.',
  'circ.search.missing':
    'We are back at the head, {head}, without finding **{value}**. So it is not in the list.',
  'circ.delete.head':
    '**{value}** is the head. Move **head** on to {next}, and point the tail, {prev}, at the new head.',
  'circ.delete.tail':
    '**{value}** is the tail. Point {prev} back at the head, {next}, and move **tail** to {prev}.',
  'circ.delete.middle': 'Point {prev}’s **next** past **{value}**, straight to {next}.',
  'circ.traverse.back':
    '**cur** is back at the head, {value}. There is no null to stop at, so we stop here. Every node has been visited.',
  'circ.rotate.empty': 'The list is empty, so nobody is waiting for a turn.',
  'circ.serve': 'It is **{value}**’s turn. Serve the head.',
  'circ.rotated':
    'Move on. Now **head** = {next} and **tail** = {value}. {value} waits at the back for another turn.',

  // Deque (engine/structures/queue/deque.ts)
  'deque.full': 'All {capacity} slots are taken, so **{value}** cannot join at either end.',
  'deque.pushed.first':
    'The deque was empty, so **{value}** goes in slot {slot}. It is both the front and the back.',
  'deque.pushed.front':
    '**{value}** joins at the **front**, in slot {slot}. The front index moves back one slot.',
  'deque.pushed.front.wrap':
    'Slot 0 was the front, so the front index goes back round to slot {slot}. **{value}** is the new **front**.',
  'deque.pushed.back': '**{value}** joins at the **back**, in slot {slot}.',
  'deque.pushed.back.wrap':
    '**{value}** joins at the **back**. The index goes back round to slot {slot}.',
  'deque.pop.empty': 'The deque is empty, so there is nothing to pop from the {end}.',
  'deque.peek.empty': 'The deque is empty, so there is nothing at the {end}.',
  'deque.pop.read.front': 'The **front** item is **{value}**.',
  'deque.pop.read.back': 'The **back** item is **{value}**.',
  'deque.popped.front':
    '**{value}** leaves from the front. The next item becomes the new **front**.',
  'deque.popped.back':
    '**{value}** leaves from the back. The item before it becomes the new **back**.',
  'deque.peek.front': 'Peeking at the front shows **{value}** without removing it.',
  'deque.peek.back': 'Peeking at the back shows **{value}** without removing it.',

  // Queue (engine/structures/queue/operations.ts)
  'queue.enqueue.check': 'Enqueue **{value}**. First, check that there is a free slot.',
  'queue.enqueued': '**{value}** joins at the **rear**.',
  'queue.enqueued.wrap':
    '**{value}** goes into slot {slot}. The **rear** went back round to the start of the array.',
  'queue.full':
    'All {capacity} slots are taken, so **{value}** cannot join. This is called an **overflow**.',
  'queue.full.wasted':
    'The rear has reached the last slot, so **{value}** cannot join, even though {free} slots at the start are free.',
  'queue.dequeue.check': 'Dequeue. First, check that the queue is not empty.',
  'queue.dequeue.read': 'The **front** item is **{value}**.',
  'queue.dequeued': '**{value}** leaves from the front. The next item becomes the new **front**.',
  'queue.underflow':
    'The queue is empty, so there is nothing to dequeue. This is called an **underflow**.',
  'queue.front': 'Front shows **{value}**, the next item to leave, without removing it.',
  'queue.empty': 'The queue is empty, so there is no front item to show.',
  'queue.clear.start': 'Clear removes all {count} items at once.',
  'queue.cleared': 'The queue is empty again.',
  'queue.already-empty': 'The queue is already empty.',

  // Bracket checker (engine/structures/stack/brackets.ts)
  'brackets.start': 'Read **{expression}** from left to right. Opening brackets wait on the stack.',
  'brackets.open': '**{bracket}** opens a group, so push it onto the stack.',
  'brackets.match': '**{bracket}** closes the **{open}** on top of the stack. They match.',
  'brackets.popped': 'Pop **{open}**. That pair is done.',
  'brackets.unmatched':
    '**{bracket}** has nothing to close, because the stack is empty. The brackets are **unbalanced**.',
  'brackets.mismatch':
    '**{bracket}** cannot close the **{open}** on top of the stack. The brackets are **unbalanced**.',
  'brackets.unclosed':
    'We reached the end, but the stack is not empty. An opening bracket was never closed, so the brackets are **unbalanced**.',
  'brackets.balanced':
    'We reached the end, and the stack is empty. Every bracket found its partner, so the brackets are **balanced**.',

  // Lessons (engine/lesson/compile.ts)
  'lesson.predict': 'What happens next?',

  // Engine (engine/core)
  'engine.step-limit': 'This run is too long to show step by step. Try a smaller input.',
  'engine.too-many-items': 'That is {count} items, but the most that fits is {limit}.',
  'engine.value-out-of-range': '{value} is outside the range {min} to {max}.',
  'engine.not-a-whole-number': '{value} is not a whole number.',
};

/** The text to show for a caption, with params filled in. Unknown keys show the key itself. */
export function captionText(caption: Caption): string {
  if ('text' in caption) return caption.text;
  const template = CAPTIONS[caption.key];
  if (template === undefined) return caption.key;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = caption.params?.[name];
    return value === undefined ? match : String(value);
  });
}

export type CaptionSegment = { text: string; bold: boolean };

/** Splits "**Sid** also hashes…" into plain and bold runs. */
export function captionSegments(text: string): CaptionSegment[] {
  return text
    .split('**')
    .map((part, index) => ({ text: part, bold: index % 2 === 1 }))
    .filter((segment) => segment.text.length > 0);
}
