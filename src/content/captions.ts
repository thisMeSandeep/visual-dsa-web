/**
 * What the learner reads for each engine caption key. Templates use {param} placeholders and
 * **bold** for the key terms (VISUAL-SPEC §3: bold only key terms, never whole sentences).
 * Lessons can also write their own text captions, which are used as they are.
 */
import type { Caption } from '@/engine/core/types';

export const CAPTIONS: Readonly<Record<string, string>> = {
  // Stack (engine/structures/stack/operations.ts)
  'stack.push.check': 'Push **{value}**. First, check there’s room on the stack.',
  'stack.pushed': '**{value}** goes on top. It’s the new **top**.',
  'stack.overflow':
    'The stack is full ({capacity} items), so **{value}** doesn’t fit. That’s an **overflow**.',
  'stack.pop.check': 'Pop. First, check the stack isn’t empty.',
  'stack.pop.read': 'The **top** item is **{value}**.',
  'stack.popped': '**{value}** comes off the top and is returned.',
  'stack.underflow': 'The stack is empty, so there’s nothing to pop. That’s an **underflow**.',
  'stack.peeked': 'Peek shows the **top** item, **{value}**, without removing it.',
  'stack.empty': 'The stack is empty, so there’s no top to peek at.',
  'stack.clear.start': 'Clear removes all {count} items at once.',
  'stack.cleared': 'The stack is empty again.',
  'stack.already-empty': 'The stack is already empty.',

  // Array (engine/structures/array/operations.ts)
  'array.get.check': 'Get index {index}. First, check it’s less than the size, {size}.',
  'array.got':
    'Index {index} holds **{value}**. One step, wherever it is: its address is start + {index} × slot size.',
  'array.set.check':
    'Set index {index} to **{value}**. First, check it’s less than the size, {size}.',
  'array.set': '**{old}** at index {index} is overwritten with **{value}**. Also one step.',
  'array.out-of-bounds':
    'Index {index} is **out of bounds**: there are {size} items, so the indices are 0 to {last}.',
  'array.out-of-bounds.empty':
    'The array is empty, so there’s no index {index}: **out of bounds**.',
  'array.push.check': 'Push **{value}** onto the end. First, check there’s a free slot.',
  'array.pushed': '**{value}** goes in slot {index}, the first free one. Nothing has to move.',
  'array.grow': 'All {from} slots are full. Make a new array twice the size: {to} slots.',
  'array.grow.limit':
    'All {from} slots are full. Make a new array of {to} slots, the most this app draws.',
  'array.copy': 'Copy **{value}** into slot {index} of the new array.',
  'array.grown':
    'The old array is let go. Copying took one step per item, {count} in all: **O(n)**, but only now and then.',
  'array.limit':
    'All {capacity} slots are full, and {capacity} is the most this app draws, so **{value}** can’t be added.',
  'array.insert.check':
    'Insert **{value}** at index {index}. First, check the index is from 0 to the size, {size}.',
  'array.insert.out-of-bounds':
    'Index {index} would leave a gap: with {size} items you can insert at 0 to {size}. **Out of bounds**.',
  'array.shift-right': 'Move **{value}** right, from index {from} to {to}, to make room.',
  'array.inserted':
    '**{value}** goes in at index {index}, after shifting {shifted} along. Inserting is **O(n)**.',
  'array.inserted.end': '**{value}** goes in at index {index}, the end. Nothing had to move.',
  'array.remove.check': 'Remove index {index}. First, check it’s less than the size, {size}.',
  'array.remove.read': 'Index {index} holds **{value}**. Take it out.',
  'array.removed': '**{value}** is gone, leaving a gap at index {index}.',
  'array.removed.end': '**{value}** was the last item, so nothing has to move.',
  'array.shift-left': 'Move **{value}** left, from index {from} to {to}, to close the gap.',
  'array.remove.done': 'The gap is closed after shifting {shifted} along. Removing is **O(n)**.',
  'array.search.compare': 'Index {index}: is **{item}** equal to **{value}**? No, move on.',
  'array.found': 'Index {index} holds **{value}**. Found it, so the search stops here.',
  'array.not-found':
    '**{value}** isn’t here: all {size} items were checked. That’s the worst case, **O(n)**.',
  'array.search.empty': 'The array is empty, so **{value}** isn’t in it.',
  'array.visit': 'Index {index}: visit **{value}**.',
  'array.traversed': 'All {size} items visited once, front to back. Traversal is **O(n)**.',
  'array.traverse.empty': 'The array is empty: nothing to visit.',

  // Binary search (engine/algorithms/searching/operations.ts)
  'binary-search.start':
    'Look for **{value}** among {size} items. **low** starts at index 0, **high** at index {high}.',
  'binary-search.first.start':
    'Look for the **first {value}**. **low** starts at 0, **high** at {high}, and there’s no answer yet.',
  'binary-search.last.start':
    'Look for the **last {value}**. **low** starts at 0, **high** at {high}, and there’s no answer yet.',
  'binary-search.empty':
    'The array is empty, so there’s nothing to search: **{value}** isn’t here.',
  'binary-search.mid':
    'The middle of index {low} to {high} is ({low} + {high}) ÷ 2 = **{mid}**, rounded down. It holds **{item}**.',
  'binary-search.found': '**{value}** is at index {mid}. Found it! Checks made: {checks}.',
  'binary-search.go-right':
    '**{item}** is less than **{value}**, so {value} can only be further right. **low** moves to {low}.',
  'binary-search.go-left':
    '**{item}** is more than **{value}**, so {value} can only be further left. **high** moves to {high}.',
  'binary-search.not-found':
    '**low** ({low}) has passed **high** ({high}): nothing is left. **{value}** isn’t here. Checks made: {checks}.',
  'binary-search.not-found.unsorted':
    'Nothing is left, so it says **{value}** isn’t here. But the array isn’t **sorted**, so that may be wrong.',
  'binary-search.first.match':
    'A **{value}** at index {mid}. Remember it, but an earlier one could be to the left: **high** moves to {high}.',
  'binary-search.last.match':
    'A **{value}** at index {mid}. Remember it, but a later one could be to the right: **low** moves to {low}.',
  'binary-search.first.done':
    'Nothing is left. The **first {value}** is the one remembered, at index {result}. Checks made: {checks}.',
  'binary-search.last.done':
    'Nothing is left. The **last {value}** is the one remembered, at index {result}. Checks made: {checks}.',

  // Sorting (engine/algorithms/sorting/operations.ts)
  'sort.trivial.empty': 'An empty array is already sorted: there’s nothing to do.',
  'sort.trivial.one': 'One item is already sorted: there’s nothing to compare it with.',
  'sort.done': 'Sorted! Comparisons: {comparisons}. Swaps: {swaps}.',
  'sort.done.rest': 'Sorted! These last rounds took comparisons: {comparisons}, swaps: {swaps}.',
  'bubble.start':
    'Bubble sort {size} items: compare each pair of neighbours, and swap them if they’re out of order.',
  'bubble.compare.swap': 'Compare **{a}** and **{b}**. {a} is bigger, so they swap.',
  'bubble.compare.keep': 'Compare **{a}** and **{b}**. They’re in order, so leave them.',
  'bubble.swapped': '**{a}** moves one place right, **{b}** one place left.',
  'bubble.pass-done':
    'Pass {pass} done: **{value}**, the biggest of the rest, has bubbled to index {index}. It’s in place.',
  'bubble.last-pass': 'Pass {pass} done: the last two items are in place, so everything is.',
  'bubble.early-exit':
    'Pass {pass} made **no swaps**, so every pair is in order. The array is sorted: stop early.',
  'selection.start':
    'Selection sort {size} items: find the smallest, swap it to the front, then repeat on the rest.',
  'selection.scan':
    'Find the smallest from index {i} to {last}. **min** starts on **{value}**, at index {i}.',
  'selection.new-min': '**{value}** is smaller than **{min}**: it’s the new **min**.',
  'selection.not-smaller': '**{value}** isn’t smaller than **{min}**. Keep looking.',
  'selection.in-place':
    'The smallest, **{min}**, is already at index {i}. No swap needed: it’s in place.',
  'selection.swap':
    'The smallest is **{min}**. Swap it with **{value}** at index {i}: {min} is now in place.',
  'insertion.start':
    'Insertion sort {size} items: take each item in turn and slide it into place among those before it.',
  'insertion.take':
    'Take out **{key}**, the item at index {i}. Everything to its left is sorted so far.',
  'insertion.shift': '**{value}** is bigger than **{key}**, so shift it one place right.',
  'insertion.insert':
    '**{value}** isn’t bigger than **{key}**, so {key} drops into the gap at index {index}.',
  'insertion.stay':
    '**{value}** isn’t bigger than **{key}**, so {key} goes back where it was. Nothing moved.',
  'insertion.front': 'Nothing is left to compare, so **{key}** drops in at the front, index 0.',
  'insertion.done': 'Sorted! Comparisons: {comparisons}. Shifts: {shifts}.',
  'insertion.done.rest':
    'Sorted! These last rounds took comparisons: {comparisons}, shifts: {shifts}.',

  'quick.start':
    'Quick sort {size} items: pick a **pivot**, put smaller items left of it and bigger ones right, then repeat.',
  'quick.start.random':
    'Quick sort {size} items, with a **random pivot** each time instead of the last item.',
  'quick.partition':
    'Partition index {lo} to {hi} around the **pivot**, **{pivot}**. **i** marks where the next small item goes.',
  'quick.small': '**{value}** ≤ **{pivot}**: it belongs on the left, so swap it to index {i}.',
  'quick.small.stay':
    '**{value}** ≤ **{pivot}**: it belongs on the left, and it’s already there. **i** moves on.',
  'quick.big': '**{value}** > **{pivot}**: it stays on the right side for now.',
  'quick.swapped': '**{value}** swaps with **{other}**, into index {i}. **i** moves on.',
  'quick.place':
    'Swap the pivot **{pivot}** into index {index}: smaller or equal on its left, bigger on its right. It’s in place.',
  'quick.place.end':
    '**{pivot}** is the biggest here, so it stays at index {index}, with everything left of it smaller. In place.',
  'quick.single': 'Only **{value}** is left between placed items, so it’s in place too.',
  'quick.random':
    'Pick a **random pivot**: **{pivot}**. Swap it to the end, then partition as usual.',
  'quick.random.last': 'Pick a **random pivot**: **{pivot}**, which is already at the end.',
  'merge.start':
    'Merge sort {size} items: split in half until each piece is one item, then merge the pieces back in order.',
  'merge.split': 'Split into two halves: **{left}** and **{right}**.',
  'merge.take': '**{value}** is smaller than **{other}**, so it goes up next.',
  'merge.take.equal':
    '**{value}** and **{other}** are equal: take the left one first, so equal values keep their order.',
  'merge.rest': 'One half is used up, so the rest of the other, **{items}**, goes up in order.',
  'merge.merged': 'Merged: **{items}** is one sorted run.',
  'merge.done': 'Sorted! Comparisons: {comparisons}.',

  // Two pointers (engine/algorithms/patterns/two-pointers.ts)
  'pointers.reverse.start':
    'Reverse in place: **left** starts at the first item, **right** at the last.',
  'pointers.reverse.swap': 'Swap **{a}** and **{b}**, then move both pointers one step in.',
  'pointers.reverse.done':
    '**left** and **right** have met in the middle, so it’s reversed. Swaps made: {swaps}.',
  'pointers.reverse.trivial': 'With {size} items there’s nothing to reverse.',
  'pointers.pair.start':
    'Find two items that add up to **{target}**. **left** starts at the smallest, **right** at the biggest.',
  'pointers.pair.small':
    '{a} + {b} = **{sum}**, less than {target}. For a bigger sum, **left** moves right.',
  'pointers.pair.big':
    '{a} + {b} = **{sum}**, more than {target}. For a smaller sum, **right** moves left.',
  'pointers.pair.found': '{a} + {b} = **{sum}**. Found the pair, at index {left} and {right}.',
  'pointers.pair.none': '**left** and **right** have met: no two items add up to **{target}**.',
  'pointers.pair.unsorted':
    'The pointers have met with no pair for **{target}**. But the array isn’t sorted, so one may be missed.',
  'pointers.pair.too-short': 'With {size} items there’s no pair to add up to **{target}**.',
  'pointers.dedupe.start':
    'Remove repeats in place. **{value}** is kept; **write** marks where the next new value goes.',
  'pointers.dedupe.repeat': '**{value}** is the same as the last value kept: skip it.',
  'pointers.dedupe.keep':
    '**{value}** is new: copy it down to index {write}, and **write** moves on.',
  'pointers.dedupe.keep-in-place':
    '**{value}** is new, and it’s already at index {write}: keep it, and **write** moves on.',
  'pointers.dedupe.done':
    'The first {count} items are the unique values; the other {dropped} are dropped. One pass, no new array.',
  'pointers.dedupe.trivial': 'With {size} items there can’t be any repeats.',

  // Sliding window (engine/algorithms/patterns/sliding-window.ts)
  'window.sum.start': 'A window of **{k}**: add up the first {k} items. Sum: **{sum}**.',
  'window.sum.slide':
    'Slide right: add **{entering}**, take away **{leaving}**. Sum: **{sum}**, without adding the rest again.',
  'window.sum.slide.best':
    'Slide right: add **{entering}**, take away **{leaving}**. Sum: **{sum}**, the best so far.',
  'window.sum.done':
    'The biggest sum of {k} in a row is **{best}**, at index {start} to {end}. One pass: **O(n)**.',
  'window.too-small': 'A window of {k} doesn’t fit in {size} items: there’s nothing to slide.',
  'window.not-numbers': 'This needs numbers to add up, and **{value}** isn’t one.',
  'window.empty': 'The array is empty, so there’s no window.',
  'window.unique.start':
    'Find the longest run with no repeats. The window starts empty, at index 0.',
  'window.unique.grow':
    'Add **{value}**: it’s not in the window yet, so the window grows to {length}.',
  'window.unique.grow.best':
    'Add **{value}**: no repeat, so the window grows to {length}, the longest so far.',
  'window.unique.repeat':
    '**{value}** is already in the window. Shrink it from the left until it isn’t.',
  'window.unique.shrink': 'Drop **{value}** from the left. The window is now {length} long.',
  'window.unique.shrink.empty':
    'Drop **{value}** from the left. For a moment, the window is empty.',
  'window.unique.done':
    'The longest run with no repeats has **{best}** items, index {start} to {end}. Each item went in and out once.',
  'window.max.start':
    'Find the biggest item in each window of **{k}**. The **deque** keeps only items that could still be the biggest.',
  'window.max.expire':
    '**{value}** has slid out of the window, so it leaves the front of the deque.',
  'window.max.pop':
    '**{value}** ≤ **{incoming}** and leaves sooner, so it can never be the biggest again: pop it.',
  'window.max.push': 'Push **{value}** onto the back of the deque. Deque: {deque}.',
  'window.max.max':
    'Window {start} to {end}: the biggest is at the front of the deque, **{value}**.',
  'window.max.done':
    'Window maxima: **{maxima}**. Each item joined and left the deque at most once: **O(n)**.',
  'window.k': 'The window is now **{k}** items wide.',
  'window.k.limit': 'The window can’t be {k} items wide: it must be 1 to {size}.',

  // Linked lists (engine/structures/linked-list/operations.ts)
  'list.create': 'Make a new node for **{value}**. Nothing points to it yet.',
  'list.search.compare':
    'Is **cur** ({current}) the **{value}** we’re looking for? No: follow **next**.',
  'list.search.found': '**cur** holds **{value}**. Found it.',
  'list.search.not-found':
    '**cur** fell off the end (null): **{value}** isn’t in the list. That took **O(n)**.',
  'list.search.empty': 'The list is empty (head is null), so **{value}** isn’t in it.',
  'list.head.link': 'Point its **next** at the current head, {head}.',
  'list.head.link-back': 'And point {head}’s **prev** back at the new node.',
  'list.first': 'The list was empty: **{value}** is now the only node.',
  'list.head.moved': 'Move **head** to the new node. Nothing else moved: **O(1)**.',
  'list.walk.start': 'No tail pointer, so start **cur** at the head, {value}, and walk.',
  'list.walk': 'Its next isn’t null, so follow it: **cur** is at {value}.',
  'list.walk.end': '**cur** is at {value}, whose next is null: the last node.',
  'list.tail.link':
    'The **tail** pointer finds the last node, {last}, at once. Point its **next** at the new node.',
  'list.tail.link.walked': 'Point {last}’s **next** at the new node.',
  'list.tail.link-back': 'And point the new node’s **prev** back at {last}.',
  'list.tail.moved': 'Move **tail** to the new node. No walking: **O(1)** with a tail pointer.',
  'list.tail.walked':
    'Done, but reaching the end took {count} steps: **O(n)** without a tail pointer.',
  'list.after.not-found': '**{target}** isn’t in the list, so there’s nothing to insert after.',
  'list.after.link': 'Point the new node’s **next** at {next}, the node after {target}.',
  'list.after.link.last': '{target} is last, so the new node’s **next** stays null.',
  'list.after.link.doubly': 'Point the new node’s **next** at {next} and its **prev** at {target}.',
  'list.after.link.last.doubly':
    '{target} is last: the new node’s **prev** points at it, and its **next** stays null.',
  'list.after.relinked':
    'Now point {target}’s **next** at **{value}**. Pointers changed; nothing moved.',
  'list.after.relinked.doubly':
    'Now {target}’s **next** and the following node’s **prev** point at **{value}**. Nothing moved.',
  'list.before.singly':
    'A singly linked list has no **prev** pointers, so it can’t step back from {target}.',
  'list.before.not-found': '**{target}** isn’t in the list, so there’s nothing to insert before.',
  'list.before.link': 'Point the new node’s **next** at {target} and its **prev** at {prev}.',
  'list.before.link.first':
    'Point the new node’s **next** at {target}. {target} is the head, so its **prev** stays null.',
  'list.before.relinked': 'Now {prev}’s **next** and {target}’s **prev** point at **{value}**.',
  'list.before.relinked.head':
    'Now {target}’s **prev** points at **{value}**, and **head** moves to it.',
  'list.delete.empty': 'The list is empty, so there’s no **{value}** to delete.',
  'list.delete.found': '**cur** holds **{value}**. This is the node to remove.',
  'list.delete.not-found': '**{value}** isn’t in the list, so nothing is deleted.',
  'list.delete.only': '**{value}** is the only node: **head** becomes null.',
  'list.delete.head': '**{value}** is the head: move **head** on to {next}.',
  'list.delete.unlink': 'Point {prev}’s **next** past **{value}**, straight to {next}.',
  'list.delete.unlink.tail':
    'Point {prev}’s **next** past **{value}**, to null, and move **tail** back to {prev}.',
  'list.delete.forward': 'Point {prev}’s **next** past **{value}**, to {next}.',
  'list.delete.forward.head': '**{value}** is the head: move **head** on to {next}.',
  'list.delete.back':
    'Point {next}’s **prev** past **{value}**, back to {prev}. The node knew both neighbours: **O(1)**.',
  'list.delete.back.tail': '**{value}** is the tail: move **tail** back to {prev}.',
  'list.delete.freed': 'Nothing points to **{value}** any more, so it’s gone.',
  'list.back.singly':
    'A singly linked list has no **prev** pointers: it can only be walked from the head.',
  'list.traverse.empty': 'The list is empty: head is null, so there’s nothing to visit.',
  'list.visit': 'Visit **{value}**.',
  'list.traversed':
    '**cur** reached null: all {count} nodes visited, from the head. That’s **O(n)**.',
  'list.traversed.back':
    '**cur** reached null: all {count} nodes visited backwards, from the tail.',
  'list.reverse.short': 'With fewer than two nodes, the list is already its own reverse.',
  'list.reverse.save': 'Save **next** = {next}, so the rest of the list isn’t lost.',
  'list.reverse.save.last': '{cur} is the last node: **next** is null.',
  'list.reverse.flip': 'Flip {cur}’s **next** to point back at **prev**, {prev}.',
  'list.reverse.flip.first':
    'Flip {cur}’s **next** to **prev**, which is null: {cur} will be the new tail.',
  'list.reverse.advance': 'Step forward: **prev** = {prev}, **cur** = {cur}.',
  'list.reverse.advance.end':
    'Step forward: **prev** = {prev}, and **cur** is null. Every arrow is flipped.',
  'list.reverse.head':
    'Make **head** point at **prev**, {head}. Each node was visited once: **O(n)**.',
  'list.reverse.done': 'Redrawn with the head on the left: the same nodes, in reverse order.',

  // Hash table (engine/structures/hash-table/operations.ts)
  'hash.fn.sum': 'Add up the letter codes of **{key}**: h("{key}") = {hash}.',
  'hash.fn.polynomial':
    'Mix the letter codes of **{key}**, multiplying by {base} at each letter: h("{key}") = {hash}.',
  'hash.fn.length': 'This **bad hash** only counts the letters of **{key}**: h("{key}") = {hash}.',
  'hash.index': '{hash} mod {size} = {bucket}, so **{key}** belongs in bucket {bucket}.',
  'hash.resize.check':
    '{count} keys in {size} buckets would make the **load factor** {load}, over the limit of {limit}.',
  'hash.resize': 'So first, make a bigger table: {to} buckets instead of {from}.',
  'hash.rehash': '**Rehash** {key}: with {size} buckets it belongs in bucket {bucket}.',
  'hash.rehash.probed': '**Rehash** {key}: bucket {home} is taken, so it probes on to {bucket}.',
  'hash.resized':
    'All {count} keys moved: **O(n)**, but only now and then, so put is still **O(1)** on average.',
  'hash.updated': '**{key}** is already here, so its value changes from {old} to {value}.',
  'hash.collision':
    'Bucket {bucket} already holds **{other}**: a **collision**. Is {other} the key **{key}**? No.',
  'hash.chain.next': 'Is **{other}** the key **{key}**? No: next in the chain.',
  'hash.placed': 'Bucket {bucket} is empty, so **{key}** goes straight in.',
  'hash.chain.appended':
    '**{key}** isn’t in the chain yet, so it joins the end of bucket {bucket}’s chain.',
  'hash.probe.tombstone':
    'Bucket {bucket} has a **tombstone**. Remember it, but check on: **{key}** may be further along.',
  'hash.collision.probe':
    'Bucket {bucket} holds **{other}**: a **collision**. Probe the next bucket, {next}.',
  'hash.probe.next': 'Bucket {bucket} holds **{other}**. Try bucket {next}.',
  'hash.probe.reuse':
    '**{key}** isn’t in the table, so it takes the tombstone’s place in bucket {bucket}.',
  'hash.probe.placed':
    'Bucket {bucket} is empty: **{key}** goes in here, away from its home bucket.',
  'hash.full': 'All {size} buckets are taken, so **{key}** has nowhere to go: the table is full.',
  'hash.found': 'Found **{key}**: {value}.',
  'hash.missing.chain': 'The chain ends without **{key}**, so it isn’t in the table.',
  'hash.missing.empty': 'Bucket {bucket} is empty, so **{key}** isn’t in the table.',
  'hash.missing.everywhere': 'Every bucket has been checked: **{key}** isn’t in the table.',
  'hash.probe.skip': 'Bucket {bucket} holds **{other}**, not **{key}**. Probe on to {next}.',
  'hash.probe.past-tombstone':
    'Bucket {bucket} is a **tombstone**: a key was removed here, so keep going to {next}.',
  'hash.remove.missing': '**{key}** isn’t in the table, so there’s nothing to remove.',
  'hash.chain.removed':
    'Unlink **{key}** from bucket {bucket}’s chain. The rest of the chain closes up.',
  'hash.tombstone':
    '**{key}** is replaced by a **tombstone**, not emptied, so searches for keys further on keep going.',

  // Big O (engine/foundations/big-o/operations.ts)
  'bigo.n-range': 'n must be a whole number from 1 to {max}.',
  'bigo.n': 'n = {n}. The dots show how many steps each curve takes at this size.',
  'bigo.n.zoom': 'n = {n}. The chart zooms out to show n up to {xMax}.',
  'bigo.show.constant':
    '**{label}**, constant: the same work whatever n is, like reading an array item by its index.',
  'bigo.show.logarithmic':
    '**{label}**: halve the problem every step, like binary search. At n = {n}, about {steps} steps.',
  'bigo.show.linear':
    '**{label}**, linear: one step per item, like a single loop. {steps} steps at n = {n}.',
  'bigo.show.linearithmic':
    '**{label}**: a little more than linear. The best general sorting algorithms land here.',
  'bigo.show.quadratic':
    '**{label}**, quadratic: a loop inside a loop. Already {steps} steps at n = {n}.',
  'bigo.show.exponential':
    '**{label}**, exponential: each extra item doubles the work. Only tiny inputs are practical.',
  'bigo.show.scaled-linear':
    '**{label}**: a few steps per item, plus a few more. Still a straight line.',
  'bigo.show.scaled-quadratic': '**{label}**: half of n², so it starts out small…',
  'bigo.run.lookup': 'Run a **constant lookup**: read one item by its index, with n = {n}.',
  'bigo.run.loop': 'Run a **single loop** over n = {n} items, counting each step.',
  'bigo.run.nested': 'Run a **nested loop**: for each of the {n} items, loop over all {n} again.',
  'bigo.run.halving': 'Run a **halving loop**: start at n = {n} and halve it until it reaches 1.',
  'bigo.count': 'Steps so far: **{count}**.',
  'bigo.count.skip': 'Steps so far: **{count}** (skipping ahead).',
  'bigo.done.lookup':
    'Done in **{count}** step, whatever n is: the dot sits on the **{label}** line.',
  'bigo.done.loop': 'Done: **{count}** steps for n = {n}. The dot lands on the **{label}** curve.',
  'bigo.done.nested':
    'Done: **{count}** steps for n = {n}, that’s n × n. The dot lands on the **{label}** curve.',
  'bigo.done.halving':
    'Done: **{count}** halvings for n = {n}: log₂ n, rounded down. The dot sits on the **{label}** curve.',

  // Recursion (engine/foundations/recursion/operations.ts)
  'recursion.call.fact':
    'Call **fact({n})**. {n} is more than 1, so it needs **fact({m})** first: {n} × fact({m}).',
  'recursion.base.fact':
    'Call **fact({n})**. {n} ≤ 1 is the **base case**: it returns 1 straight away, with no more calls.',
  'recursion.return.fact':
    '**fact({m})** returned {child}, so fact({n}) = {n} × {child} = **{result}**. It returns that.',
  'recursion.call.fib':
    'Call **fib({n})** = fib({a}) + fib({b}). It calls **fib({a})** first and waits.',
  'recursion.base.fib': 'Call **fib({n})**: a **base case**, so it returns {n} straight away.',
  'recursion.resume.fib': 'fib({a}) returned **{left}**. Now fib({n}) calls **fib({b})**.',
  'recursion.return.fib':
    'fib({b}) returned **{right}**, so fib({n}) = {left} + {right} = **{result}**.',
  'recursion.return.memo':
    'fib({n}) = {left} + {right} = **{result}**. Save it in the **memo** before returning.',
  'recursion.memo.hit': '**fib({n})** is already in the memo: **{result}**. No more calls needed.',
  'recursion.call.broken':
    'Call **fact({n})**. With no base case, it always calls **fact({m})** next, and waits.',
  'recursion.overflow':
    'The stack is full after {depth} frames, with no base case in sight. That’s a **stack overflow**.',
  'recursion.too-big': '**{label}** would be too big to draw. Try n from 0 to {max}.',
  'recursion.done': '**{label}** = {result}. Calls made: {calls}. Deepest stack: {depth}.',

  // Trees: parts and traversals (engine/structures/tree/traversals.ts)
  'tree.parts.empty': 'An empty tree: the **root** is null.',
  'tree.parts.root': 'The top node, **{value}**, is the **root**. Every other node hangs below it.',
  'tree.parts.children':
    '{value} has two **children**: {children}. In a binary tree, a node has at most two.',
  'tree.parts.child': '{value} has one **child**, {children}. A node can have none, one or two.',
  'tree.parts.leaves': 'Nodes with no children are **leaves**: {leaves}.',
  'tree.parts.height':
    'The longest path down is {path}: **{height}** edges. That’s the tree’s **height**.',
  'tree.traverse.empty': 'The tree is empty: the root is null, so there’s nothing to visit.',
  'tree.traverse.done': 'Every node visited once: **{order}**.',
  'tree.pre.visit': 'Pre-order: visit **{value}** first, then its left and right subtrees.',
  'tree.pre.visit.leaf': 'Visit **{value}**. It’s a leaf, so there’s nothing below it.',
  'tree.back.right': 'Back up at {value}: its left side is done, so go right to {right}.',
  'tree.in.left': 'At {value}. In-order visits the **left subtree first**, so go left.',
  'tree.in.visit': 'Left of {value} is done, so visit **{value}**. Then its right subtree.',
  'tree.in.visit.no-left': '{value} has no left child, so visit **{value}** now.',
  'tree.post.left': 'At {value}. Post-order visits **both children first**, so go left.',
  'tree.post.right-only': 'At {value}. It has only a right child: visit that first.',
  'tree.post.visit': 'Both of {value}’s subtrees are done, so visit **{value}** last.',
  'tree.post.visit.leaf': '{value} is a leaf: no children to wait for, so visit **{value}**.',
  'tree.level.start': 'Put the root, {value}, in a **queue**. Nodes wait there for their turn.',
  'tree.level.dequeue': 'Take **{value}** from the front of the queue and visit it.',
  'tree.level.enqueue.both': 'Add {value}’s children, {children}, to the back of the queue.',
  'tree.level.enqueue.one': 'Add {value}’s child, {children}, to the back of the queue.',
  'tree.iter.push': 'Push **{value}** on the stack and go left.',
  'tree.iter.push.right': 'Go right to {value}: push **{value}** and go left from there.',
  'tree.iter.pop': 'Nothing more to the left: pop **{value}**, visit it, then go right.',
  'tree.iter.pop.no-right': 'Pop **{value}** and visit it. It has no right child.',
  'tree.add.root': 'The tree was empty: **{value}** becomes the root.',
  'tree.add.find.left':
    'Look level by level for the first free spot: {parent} has no left child. **{value}** goes there.',
  'tree.add.find.right':
    'Look level by level for the first free spot: {parent} has no right child. **{value}** goes there.',
  'tree.add.linked': '**{value}** is now {parent}’s child.',
  'tree.full': 'The tree holds {limit} nodes, the most that fits, so **{value}** isn’t added.',

  // Binary search tree (engine/structures/tree/bst.ts)
  'bst.search.empty': 'The tree is empty, so **{value}** isn’t in it.',
  'bst.search.left': '{value} < {current}, so it can only be in the **left** subtree.',
  'bst.search.right': '{value} > {current}, so it can only be in the **right** subtree.',
  'bst.search.left.end': '{value} < {current}, so go **left**.',
  'bst.search.right.end': '{value} > {current}, so go **right**.',
  'bst.search.found': 'Found **{value}** after {steps} comparisons, one per level of the tree.',
  'bst.search.missing':
    '{parent} has no {side} child, so **{value}** isn’t in the tree. It would be right here.',
  'bst.insert.root': 'The tree was empty: **{value}** becomes the root.',
  'bst.insert.left': 'Insert {value}: {value} < {current}, so go **left**.',
  'bst.insert.right': 'Insert {value}: {value} > {current}, so go **right**.',
  'bst.insert.left.end': '{value} < {current}, and {current} has no left child.',
  'bst.insert.right.end': '{value} > {current}, and {current} has no right child.',
  'bst.insert.duplicate': '**{value}** is already in the tree. A BST keeps one of each, so stop.',
  'bst.insert.linked':
    '**{value}** becomes {parent}’s {side} child: a new leaf, exactly where a search will look.',
  'bst.min.empty': 'The tree is empty, so there’s no smallest value.',
  'bst.min.walk': 'Smaller values are always to the left: go from {current} to {next}.',
  'bst.min.found': '**{value}** has no left child: it’s the **smallest** value.',
  'bst.max.empty': 'The tree is empty, so there’s no largest value.',
  'bst.max.walk': 'Larger values are always to the right: go from {current} to {next}.',
  'bst.max.found': '**{value}** has no right child: it’s the **largest** value.',
  'bst.delete.empty': 'The tree is empty, so there’s no **{value}** to delete.',
  'bst.delete.left': 'Delete {value}: {value} < {current}, so go **left**.',
  'bst.delete.right': 'Delete {value}: {value} > {current}, so go **right**.',
  'bst.delete.left.end': '{value} < {current}, and {current} has no left child.',
  'bst.delete.right.end': '{value} > {current}, and {current} has no right child.',
  'bst.delete.missing': '**{value}** isn’t in the tree, so nothing is deleted.',
  'bst.delete.found.0': 'Found **{value}**. It’s a **leaf**: the easy case.',
  'bst.delete.found.1': 'Found **{value}**. It has **one child**, {child}.',
  'bst.delete.found.2':
    'Found **{value}**. It has **two children**, so it can’t just be taken out.',
  'bst.delete.leaf': 'Remove **{value}**. Nothing hangs below it, so it just goes.',
  'bst.delete.child': 'Point {parent} past **{value}**, straight to {child}. Its subtree moves up.',
  'bst.delete.child.root': '**{value}** was the root: its child {child} becomes the new root.',
  'bst.delete.succ.start':
    'Use its **in-order successor**: the smallest value right of {value}. Start at {right}.',
  'bst.delete.succ.left': 'Keep going left: **succ** is at {succ}.',
  'bst.delete.copy':
    '{succ} has no left child: it’s the successor. Copy **{succ}** into {value}’s node.',
  'bst.delete.succ.removed': 'Now remove the old **{value}**. It’s a leaf, so it just goes.',
  'bst.delete.succ.child': 'Now remove the old **{value}**: its right child, {child}, moves up.',

  // AVL tree (engine/structures/tree/avl.ts). Heights count levels: an empty subtree is 0.
  'avl.check':
    '{value}: left subtree {left} tall, right {right}. Balance **{balance}**, which is fine.',
  'avl.check.off':
    '{value}: left subtree {left} tall, right {right}. Balance **{balance}**: out of balance.',
  'avl.unbalanced.ll':
    '{value}: left {left} tall, right {right}. Balance **{balance}**: left-heavy, and {child} leans left too. **LL**.',
  'avl.unbalanced.rr':
    '{value}: left {left} tall, right {right}. Balance **{balance}**: right-heavy, and {child} leans right too. **RR**.',
  'avl.unbalanced.lr':
    '{value}: balance **{balance}**, left-heavy. But {child} leans right ({lean}): a zig-zag. **LR**.',
  'avl.unbalanced.rl':
    '{value}: balance **{balance}**, right-heavy. But {child} leans left ({lean}): a zig-zag. **RL**.',
  'avl.rotate.right':
    '**Rotate right** at {value}: {child} rises into its place, {value} becomes its right child.',
  'avl.rotate.left':
    '**Rotate left** at {value}: {child} rises into its place, {value} becomes its left child.',
  'avl.rotate.left.first':
    'First **rotate left** at {value}, so {child} rises. Now the zig-zag is a straight line.',
  'avl.rotate.right.first':
    'First **rotate right** at {value}, so {child} rises. Now the zig-zag is a straight line.',
  'avl.rotate.right.then':
    'Then **rotate right** at {value}: {child} rises to the top of this subtree.',
  'avl.rotate.left.then':
    'Then **rotate left** at {value}: {child} rises to the top of this subtree.',
  'avl.fixed.insert':
    'Balanced again under **{value}**, and as tall as before the insert, so nothing above needs checking.',
  'avl.fixed.delete':
    'Balanced again under **{value}**. It may be shorter now, so keep checking upwards.',
  'avl.fixed.root':
    'Balanced again, with **{value}** as the new root. Nothing is above it to check.',
  'avl.balanced': 'Every node on the path is balanced: −1, 0 or +1. Still an **AVL tree**.',
  'avl.balances.ok': 'Every balance is −1, 0 or +1: this is a valid **AVL tree**.',
  'avl.balances.off': 'Some node’s balance is beyond ±1: this tree needs **rebalancing**.',

  // Heap (engine/structures/heap/operations.ts). {top} is smallest or largest, {better} smaller
  // or larger, {lt} < or >, {name} min or max.
  'heap.empty': 'The heap is empty.',
  'heap.order.root': 'Index **0** is the root, {value}.',
  'heap.order.next': 'Index **{index}** is {value}: the next spot, level by level, left to right.',
  'heap.order.done': 'Read level by level, the tree **is** the array. No pointers needed.',
  'heap.no-index': 'There’s no index {index}: the heap has {size} items.',
  'heap.family.children':
    'Index {index} holds {value}. Its children are at 2×{index}+1 = {left} and 2×{index}+2 = {right}: {children}.',
  'heap.family.child':
    'Index {index} holds {value}. Its one child is at 2×{index}+1 = {left}: {children}.',
  'heap.family.leaf':
    'Index {index} holds {value}. 2×{index}+1 = {left} is past the end, so it’s a leaf.',
  'heap.family.root': 'Index 0 is the root: it has no parent.',
  'heap.family.parent':
    'Its parent is at (i − 1) ÷ 2, rounded down: ({index} − 1) ÷ 2 = {parent}, holding {value}.',
  'heap.full': 'The heap holds {limit} items, the most that fits, so **{value}** isn’t added.',
  'heap.insert.first': 'The heap was empty: **{value}** goes in at index 0, the root.',
  'heap.insert.append':
    'Add **{value}** at the end, index {index}: the next free spot in the tree.',
  'heap.up.compare': '{value} {lt} {parent}: it belongs above its parent, so they **swap**.',
  'heap.up.swap': 'Swap: **{value}** moves up to index {index}.',
  'heap.up.stop': '{parent}, its parent, already belongs above **{value}**: the heap is in order.',
  'heap.up.root': '**{value}** reached the root: it’s the new {top} value.',
  'heap.down.compare':
    'Of its children, **{child}** is {better}. {child} {lt} {value}, so they **swap**.',
  'heap.down.compare.one': 'Its only child is **{child}**. {child} {lt} {value}, so they **swap**.',
  'heap.down.swap': 'Swap: **{value}** moves down to index {index}.',
  'heap.down.stop':
    'Its {better} child, {child}, doesn’t belong above **{value}**: the heap is in order.',
  'heap.down.leaf': '**{value}** has no children below it now: the heap is in order.',
  'heap.extract.empty': 'The heap is empty, so there’s no {name} to extract.',
  'heap.extract.root': 'The root, **{value}**, is the {top}. Take it out.',
  'heap.extract.only': '**{value}** was the only item: the heap is empty now.',
  'heap.extract.move':
    '{value} is out. Move the last item, **{last}**, into the root’s place: the tree stays complete.',
  'heap.peek': 'The {top} is always at the root: **{value}**. One step, **O(1)**.',
  'heap.peek.empty': 'The heap is empty, so there’s nothing to peek at.',
  'heap.build.small': 'One item or none is already a heap.',
  'heap.build.start':
    'The numbers as given: a complete tree, but not a heap. From index {first} on are leaves, already heaps.',
  'heap.build.node':
    'Sift down from index {index}, **{value}**: each parent in turn, the last one first.',
  'heap.build.done': 'Done: a {name}-heap, with **{value}** on top. Built bottom up in **O(n)**.',

  // Graph edits (engine/structures/graph/operations.ts). {arrow} is – or →.
  'graph.node.added': 'Added node **{label}**.',
  'graph.full': 'A graph here has at most {limit} nodes, so there’s no room for another.',
  'graph.crowded': 'That’s too close to **{near}**: nodes need room around them.',
  'graph.missing': 'There’s no node **{label}**.',
  'graph.edge.added': 'Added the edge **{from}{arrow}{to}**.',
  'graph.edge.added.weighted': 'Added the edge **{from}{arrow}{to}**, with weight {weight}.',
  'graph.edge.self': 'An edge joins two different nodes, so **{from}** can’t join itself.',
  'graph.edge.exists': '**{from}{arrow}{to}** is already an edge.',
  'graph.edge.missing': 'There’s no edge **{from}{arrow}{to}**.',
  'graph.node.removed': 'Removed node **{label}**.',
  'graph.node.removed.edge': 'Removed node **{label}** and the edge that touched it.',
  'graph.node.removed.edges': 'Removed node **{label}** and the {edges} edges that touched it.',
  'graph.edge.removed': 'Removed the edge **{from}{arrow}{to}**.',
  'graph.node.moved': 'Moved node **{label}**. Its edges move with it.',
  'graph.weight.set': '**{from}{arrow}{to}** now has weight **{weight}**.',
  'graph.weight.bad': 'A weight is a whole number from {min} to {max}, so {weight} won’t do.',
  'graph.directed.on':
    'Now **directed**: each edge goes one way, from its first node to its second.',
  'graph.directed.off': 'Now **undirected**: every edge goes both ways.',
  'graph.directed.off.merged':
    'Now **undirected**: every edge goes both ways, so opposite pairs merged ({merged} merged).',
  'graph.weighted.on': 'Now **weighted**: each edge has a number, such as a distance or a cost.',
  'graph.weighted.off': 'Now **unweighted**: every edge counts the same.',

  // Graph basics (engine/structures/graph/basics.ts)
  'graph.empty': 'The graph is empty: there’s nothing to look at yet.',
  'graph.parts.vertices':
    '{count} **vertices**, also called nodes: {labels}. Each stands for a thing, such as a place.',
  'graph.parts.edge':
    '1 **edge** joins two vertices. Vertices joined by an edge are **neighbours**.',
  'graph.parts.edges':
    '{count} **edges**, each joining two vertices. Vertices joined by an edge are **neighbours**.',
  'graph.neighbours': '**{label}**’s **neighbours** are {list}: each one edge away.',
  'graph.neighbours.directed':
    '**{label}**’s edges lead out to {list}. Edges coming in go the other way, so they don’t count.',
  'graph.neighbours.none': '**{label}** has no edges out, so it has no neighbours.',
  'graph.degree': '**{label}** has {degree} edges: its **degree** is {degree}.',
  'graph.degree.one': '**{label}** has 1 edge: its **degree** is 1.',
  'graph.degree.directed':
    '**{label}** has {into} edges in and {out} out, shown as in/out: its **in-degree** and **out-degree**.',
  'graph.degree.done':
    'The degrees add up to {total}: twice the {edges} edges, as every edge has two ends.',
  'graph.degree.done.directed':
    'Ins and outs each add up to {edges}, the number of edges: each leaves one vertex and enters one.',
  'graph.list.start':
    'An **adjacency list**: a list for each vertex of the vertices it links to. All empty so far.',
  'graph.list.add': 'Edge **{from}–{to}**: add {to} to {from}’s list, and {from} to {to}’s.',
  'graph.list.add.directed':
    'Edge **{from}→{to}**: add {to} to {from}’s list. The edge goes one way only.',
  'graph.list.done':
    '{entries} entries for {edges} edges: **O(V + E)** space, and each vertex’s neighbours are together.',
  'graph.list.done.weighted':
    '{entries} entries for {edges} edges, each also holding its weight: **O(V + E)** space.',
  'graph.matrix.start':
    'An **adjacency matrix**: a {n} × {n} grid. Row A, column B says if there’s an edge from A to B.',
  'graph.matrix.set':
    'Edge **{from}–{to}**: put {value} at row {from}, column {to}, and at row {to}, column {from}.',
  'graph.matrix.set.directed':
    'Edge **{from}→{to}**: put {value} at row {from}, column {to}. Row {to}, column {from} stays 0.',
  'graph.matrix.done':
    '{cells} cells for {edges} edges: **O(V²)** space, mostly 0s. But any pair is checked in **O(1)**.',
  'graph.walk.short': 'A walk needs at least two vertices.',
  'graph.walk.missing': 'There’s no edge **{from}{arrow}{to}**, so the walk can’t go that way.',
  'graph.walk.start': 'Start at **{label}**.',
  'graph.walk.step': 'Follow the edge **{from}{arrow}{to}**.',
  'graph.walk.cycle':
    'Back at **{label}** after {count} edges, with no edge used twice: that’s a **cycle**.',
  'graph.walk.path':
    'A **path** from {from} to {to}, with no vertex twice. It has {count} edges: its **length** is {count}.',
  'graph.walk.path.one': 'A **path** from {from} to {to} of just 1 edge: they’re neighbours.',
  'graph.walk.path.weighted':
    'A **path** from {from} to {to}: {count} edges, with weights adding up to **{total}**.',
  'graph.walk.repeats':
    'That walk visits a vertex twice, so it’s neither a simple path nor a cycle.',

  // Breadth-first search (engine/structures/graph/search.ts)
  'graph.bfs.start':
    'Start at **{label}**, distance 0. Mark it **seen** and put it in the **queue**.',
  'graph.bfs.dequeue':
    'Take **{label}** from the front of the queue and visit it (distance {distance}). Check its neighbours.',
  'graph.bfs.dequeue.none':
    'Take **{label}** from the front of the queue and visit it. It has no edges out.',
  'graph.bfs.found': '**{label}** is the target: found it, so stop searching.',
  'graph.bfs.skip': '**{label}** is already seen, so skip it.',
  'graph.bfs.discover':
    '**{label}** is new: mark it seen, at distance {distance}, and add it to the back of the queue.',
  'graph.bfs.done':
    'The queue is empty: done. Visit order: {order}. Each vertex and edge once: **O(V + E)**.',
  'graph.bfs.done.unreached':
    'The queue is empty: done. No path leads from {label} to {missed}, so BFS never saw them.',
  'graph.path.same': '**{label}** is already the target: the path is just {label}, with 0 edges.',
  'graph.path.none':
    'The queue ran out without reaching **{to}**: there’s no path from {from} to {to}.',
  'graph.path.back': '**{label}** was found from **{parent}**: step back to it.',
  'graph.path.done':
    'Shortest path: **{path}**, {count} edges. BFS reaches each vertex by the fewest edges.',
  'graph.path.done.one': 'Shortest path: **{path}**, a single edge.',
  'graph.levels.start': 'Level 0 is the start, **{label}**, 0 edges away.',
  'graph.levels.one': 'Level 1: {list}, the neighbours of {label}. Each is 1 edge away.',
  'graph.levels.next':
    'Level {level}: {list}, one edge past the level before, so {level} edges from {label}.',
  'graph.levels.done': '**Breadth-first**: every vertex in one level comes before any in the next.',
  'graph.levels.unreached': 'No level holds {missed}: no path leads there from {label}.',
  'graph.tree.edges':
    'The {count} edges BFS found new vertices through form the **BFS tree**, rooted at {label}.',
  'graph.tree.others':
    'The other {count} edges led to vertices already seen. Each tree path from {label} is a shortest path.',
  'graph.tree.others.one':
    'The other edge led to a vertex already seen. Each tree path from {label} is a shortest path.',
  'graph.tree.others.none':
    'No edges are left over: the graph is a tree. Each path from {label} is a shortest path.',

  // Depth-first search (engine/structures/graph/search.ts)
  'graph.dfs.start':
    'Start at **{label}**: visit it and mark it **visited**. Its call goes on the **call stack**.',
  'graph.dfs.visit':
    'Visit **{label}** and mark it visited. Its call goes on top of the call stack.',
  'graph.dfs.skip': '**{label}** is already visited: skip it.',
  'graph.dfs.deeper': '**{label}** isn’t visited yet: go **deeper**, calling dfs on {label}.',
  'graph.dfs.back':
    'Nothing new from **{label}**: its call returns, and we **backtrack** to {back}.',
  'graph.dfs.finish':
    'Nothing new from **{label}** either: the first call returns, and the call stack is empty.',
  'graph.dfs.done': 'Done. Visit order: {order}. Each vertex and edge once: **O(V + E)**.',
  'graph.dfs.done.unreached':
    'Done. No path leads from {label} to {missed}, so the search never reached them.',
  'graph.iter.start': 'Push **{label}** onto a **stack** of our own. It does the call stack’s job.',
  'graph.iter.skip': 'Pop **{label}**: it was visited since it was pushed, so skip it.',
  'graph.iter.visit': 'Pop **{label}** off the top and visit it.',
  'graph.iter.visit.none':
    'Pop **{label}** off the top and visit it. Its neighbours are all visited: nothing to push.',
  'graph.iter.push':
    'Push its unvisited neighbours, {list}, last first, so **{first}** comes off next.',
  'graph.iter.push.one': 'Push its unvisited neighbour, **{first}**.',
  'graph.iter.done': 'The stack is empty: done. Visit order: {order}, the same as with recursion.',
  'graph.cycle.visit': 'Visit **{label}**. The **path** so far: {path}.',
  'graph.cycle.parent':
    '**{label}** is where we just came from. Going back along that edge isn’t a cycle.',
  'graph.cycle.found':
    '**{label}** is already on the path, so this edge closes a **cycle**: {cycle}.',
  'graph.cycle.finished':
    '**{label}** was finished earlier and isn’t on the path: no cycle through it.',
  'graph.cycle.deeper': '**{label}** isn’t visited yet: go deeper.',
  'graph.cycle.back': 'Nothing new from **{label}**: take it off the path.',
  'graph.cycle.start': '**{label}** isn’t visited yet: start a new search from it.',
  'graph.cycle.none': 'Every vertex visited, and no edge led back onto the path: **no cycle**.',
  'graph.cycle.none.directed':
    'No edge led back onto the path: **no cycle**. A directed graph like this is a **DAG**.',
  'graph.comp.directed': 'Components here are for undirected graphs. Make the edges two-way first.',
  'graph.comp.start':
    '**{label}** isn’t in a component yet: start component **{count}** there, and find all it reaches.',
  'graph.comp.visit': '**{label}** is reachable, so it’s in component {count} too.',
  'graph.comp.done': '**{count} connected components**: no edge joins one to another.',
  'graph.comp.done.one':
    'One component: every vertex reaches every other. The graph is **connected**.',

  // Topological sort (engine/structures/graph/topo.ts)
  'topo.undirected':
    'A topological order needs one-way edges: a two-way edge has no before and after.',
  'topo.indegree.zero':
    '**{label}** has no edges coming in: its **in-degree** is 0. Nothing has to come first.',
  'topo.indegree.one': '**{label}** has 1 edge coming in: its **in-degree** is 1.',
  'topo.indegree': '**{label}** has {count} edges coming in: its **in-degree** is {count}.',
  'topo.indegree.none':
    'Every vertex has an edge coming in, so none can go first: there must be a **cycle**.',
  'topo.indegree.done': '{list} can go first: nothing has to come before them.',
  'topo.start.count': 'Count each vertex’s **in-degree**: how many edges come into it.',
  'topo.start.none': 'No vertex has in-degree 0: each one waits for another. Nothing can start.',
  'topo.start.one': '**{list}** has in-degree 0: nothing comes before it. It joins the **queue**.',
  'topo.start': '**{list}** have in-degree 0: nothing comes before them. They join the **queue**.',
  'topo.take': 'Take **{label}** from the queue: it’s next in the order. Now remove its edges.',
  'topo.ready':
    'Remove {from}→{to}: {to}’s in-degree drops to 0. All it needs is done, so it joins the queue.',
  'topo.drop.one': 'Remove {from}→{to}: {to}’s in-degree drops to 1. It still waits for one more.',
  'topo.drop':
    'Remove {from}→{to}: {to}’s in-degree drops to {count}. It still waits for {count} more.',
  'topo.cycle':
    'The queue is empty, but {list} still wait: they’re on or behind a **cycle**. No order exists.',
  'topo.done':
    'Order: **{order}**. Every edge points forward along it. Each vertex and edge once: **O(V + E)**.',

  // Dijkstra's algorithm (engine/structures/graph/dijkstra.ts)
  'dij.table':
    'The **distance table**: {label} is 0 from itself; every other vertex is ∞ until a path is found.',
  'dij.start':
    'Start at **{label}**, distance 0. The rest are ∞ for now. {label} goes in the **priority queue**.',
  'dij.pop.start': 'Take **{label}** (0), the closest. It’s **settled**: its distance is final.',
  'dij.pop':
    'Take **{label}** ({distance}), the closest unsettled vertex. No way round can be cheaper: it’s **settled**.',
  'dij.stale':
    'Take {label} ({distance}): an old entry. {label} was settled at {best}, so skip it.',
  'dij.found': '**{label}** is settled at {distance}: that’s the target, so stop.',
  'dij.settled': '**{to}** is settled already: skip it.',
  'dij.settled.late':
    '{from}{arrow}{to}: {distance} + {weight} = {offer} beats {best}, but **{to}** is settled. Dijkstra never looks back.',
  'dij.keep':
    '{from}{arrow}{to}: {distance} + {weight} = {offer}, no better than {best}. Keep {best}.',
  'dij.relax.first':
    '{from}{arrow}{to}: {distance} + {weight} = {offer}, better than ∞. **{to}** gets {offer}, via {from}.',
  'dij.relax':
    '{from}{arrow}{to}: {distance} + {weight} = {offer}, better than {best}. **{to}** drops to {offer}, via {from}.',
  'dij.done':
    'Every vertex is settled: the table holds the cheapest distance from {label} to each.',
  'dij.done.unreached': 'The queue is empty. {list} can’t be reached: their distance stays ∞.',
  'dij.done.wrong':
    'Done, but **wrong** for {list}: a negative edge found a cheaper way after settling. Dijkstra can’t fix it.',
  'dij.path.none': '**{to}** was never reached: there’s no path from {from} to {to}.',
  'dij.path.read':
    'After Dijkstra, **{label}**’s distance is {distance}. Its via column says where it came from.',
  'dij.path.back': '**{label}** came via **{via}**: step back to it.',
  'dij.path.done': 'Cheapest path: **{path}**, total **{total}**.',

  // Circular linked list (engine/structures/linked-list/circular.ts)
  'circ.first':
    'The list was empty: **{value}** is the only node, so its next points back at **itself**.',
  'circ.link': 'Point its **next** at the head, {head}.',
  'circ.close.head': 'Point the tail, {tail}, at the new node: the circle now closes through it.',
  'circ.close.tail': 'Point the old tail, {tail}, at the new node, so the circle runs through it.',
  'circ.head.moved': 'Move **head** to the new node. The tail pointer made this **O(1)**.',
  'circ.tail.moved': 'Move **tail** to the new node. No walking: both ends are **O(1)**.',
  'circ.search.missing':
    'Back at the head, {head}, without finding **{value}**: it isn’t in the list.',
  'circ.delete.head':
    '**{value}** is the head: move **head** on to {next}, and point the tail, {prev}, at it.',
  'circ.delete.tail':
    '**{value}** is the tail: point {prev} back at the head, {next}, and move **tail** to {prev}.',
  'circ.delete.middle': 'Point {prev}’s **next** past **{value}**, straight to {next}.',
  'circ.traverse.back':
    '**cur** is back at the head, {value}. There’s no null to stop at, so stop here: all visited.',
  'circ.rotate.empty': 'The list is empty: nobody is waiting for a turn.',
  'circ.serve': 'It’s **{value}**’s turn: serve the head.',
  'circ.rotated':
    'Move on: **head** = {next}, **tail** = {value}. {value} waits at the back for another turn.',

  // Deque (engine/structures/queue/deque.ts)
  'deque.full': 'All {capacity} slots are taken, so **{value}** can’t join at either end.',
  'deque.pushed.first':
    'The deque was empty: **{value}** goes in slot {slot}, both front and back.',
  'deque.pushed.front':
    '**{value}** joins at the **front**, in slot {slot}: the front index steps back.',
  'deque.pushed.front.wrap':
    'Slot 0 was the front, so step back round to slot {slot}: **{value}** is the new **front**.',
  'deque.pushed.back': '**{value}** joins at the **back**, in slot {slot}.',
  'deque.pushed.back.wrap': '**{value}** joins at the **back**, wrapping round to slot {slot}.',
  'deque.pop.empty': 'The deque is empty, so there’s nothing to pop from the {end}.',
  'deque.peek.empty': 'The deque is empty, so there’s nothing at the {end}.',
  'deque.pop.read.front': 'The **front** item is **{value}**.',
  'deque.pop.read.back': 'The **back** item is **{value}**.',
  'deque.popped.front': '**{value}** leaves from the front. The next item is the new **front**.',
  'deque.popped.back': '**{value}** leaves from the back. The one before it is the new **back**.',
  'deque.peek.front': 'Front shows **{value}** without removing it.',
  'deque.peek.back': 'Back shows **{value}** without removing it.',

  // Queue (engine/structures/queue/operations.ts)
  'queue.enqueue.check': 'Enqueue **{value}**. First, check there’s a free slot.',
  'queue.enqueued': '**{value}** joins at the **rear**.',
  'queue.enqueued.wrap':
    '**{value}** goes in slot {slot}: the **rear** wrapped round to the start.',
  'queue.full':
    'All {capacity} slots are taken, so **{value}** can’t join. That’s an **overflow**.',
  'queue.full.wasted':
    'The rear has hit the last slot, so **{value}** can’t join, though {free} slots at the start are free.',
  'queue.dequeue.check': 'Dequeue. First, check the queue isn’t empty.',
  'queue.dequeue.read': 'The **front** item is **{value}**.',
  'queue.dequeued': '**{value}** leaves from the front. The next item is the new **front**.',
  'queue.underflow': 'The queue is empty, so there’s nothing to dequeue. That’s an **underflow**.',
  'queue.front': 'Front shows **{value}**, the next to leave, without removing it.',
  'queue.empty': 'The queue is empty, so there’s no front to show.',
  'queue.clear.start': 'Clear removes all {count} items at once.',
  'queue.cleared': 'The queue is empty again.',
  'queue.already-empty': 'The queue is already empty.',

  // Bracket checker (engine/structures/stack/brackets.ts)
  'brackets.start': 'Read **{expression}** left to right. Opening brackets wait on the stack.',
  'brackets.open': '**{bracket}** opens a group, so push it.',
  'brackets.match': '**{bracket}** closes the **{open}** on top. They match.',
  'brackets.popped': 'Pop **{open}**: that pair is done.',
  'brackets.unmatched': '**{bracket}** has nothing to close: the stack is empty. **Unbalanced**.',
  'brackets.mismatch': '**{bracket}** can’t close the **{open}** on top. **Unbalanced**.',
  'brackets.unclosed':
    'The end, but the stack isn’t empty: an opening bracket never closed. **Unbalanced**.',
  'brackets.balanced':
    'The end, and the stack is empty: every bracket found its partner. **Balanced**.',

  // Lessons (engine/lesson/compile.ts)
  'lesson.predict': 'What happens next?',

  // Engine (engine/core)
  'engine.step-limit': 'This run is too long to show step by step. Try a smaller input.',
  'engine.too-many-items': 'That’s {count} items. The most that fits is {limit}.',
  'engine.value-out-of-range': '{value} is outside the range {min}–{max}.',
  'engine.not-a-whole-number': '{value} isn’t a whole number.',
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
