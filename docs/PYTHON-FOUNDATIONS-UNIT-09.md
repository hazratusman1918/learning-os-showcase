# Python Foundations & Engineering — Unit 09

Unit 09, **Data structures and algorithms**, has eleven playable lessons. The sequence ties each structure to the operations it supports, then treats algorithm growth and ordering assumptions as part of choosing a solution.

| Order | Lesson | Core ideas |
| --- | --- | --- |
| 01 | Estimate Algorithm Growth | Input size, operation counts, constant/linear growth |
| 02 | Use Python Lists as Dynamic Arrays | Indexing, append and shifting costs |
| 03 | Follow Links in a Linked List | Nodes, links, head and traversal |
| 04 | Use Dictionaries as Hash Tables | Hashability, collisions and average-case lookup |
| 05 | Use a List as a Stack | LIFO behavior, push and pop |
| 06 | Process Work with a Queue | FIFO behavior and `collections.deque` |
| 07 | Retrieve Priorities with a Heap | Min-heaps and `heapq` |
| 08 | Traverse a Tree with an Explicit Stack | Root/child relationships and depth-first traversal |
| 09 | Solve Smaller Problems with Recursion | Base cases, shrinking inputs and returned results |
| 10 | Sort Data and Search with Preconditions | Sorting copies, binary-search bounds and progress |
| 11 | Capstone: Triage a Small Ticket Queue | Queue order with dictionary-based counts |

Examples distinguish average-case expectations from guarantees, and the search lesson states that binary search requires sorted input. The capstone uses separate structures for arrival order and category totals.

## Authoring

Unit 09 is authored in `scripts/python-foundations-units-07-12.mjs`. Regenerate with the commands in [Unit 07 authoring](PYTHON-FOUNDATIONS-UNIT-07.md#authoring).

## References

- [Python Tutorial: Data Structures](https://docs.python.org/3/tutorial/datastructures.html)
- [Python `collections`](https://docs.python.org/3/library/collections.html)
