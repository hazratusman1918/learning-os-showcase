# Python Foundations & Engineering | Visual inventory

Ordered by canonical chapter and lesson. Each entry links to the inspected mechanism map and reports its frame count. The recommendation is the primary teaching treatment, independent of the existing grader or map quality. Only the three linked labs are implemented in this experiment. No lesson warrants mandatory 3D as its primary treatment. The optional nested range experiment uses depth to compare visit order.

## Unit 01 · First programs and core values

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 1 | [Your First Python Program](../content/experiences/py-first-program.json) | 4 | Existing | Keep statement to output highlighting, check syntax against source. |
| 2 | [Numbers and Calculations](../content/experiences/py-numbers-calculations.json) | 4 | Interactive 2D | Toggle parentheses and inspect evaluation order. |
| 3 | [Powers, Division and Remainders](../content/experiences/py-number-operators.json) | 4 | Interactive 2D | Partition groups and leftovers using a draggable divisor. |
| 4 | [Text and Strings](../content/experiences/py-text-strings.json) | 4 | Static | Mark quote delimiters separately from displayed characters. |
| 5 | [Names for Values](../content/experiences/py-variables.json) | 4 | Interactive 2D | Rebind a name and compare earlier uses. |
| 6 | [Ask the User](../content/experiences/py-ask-user.json) | 3 | Execution | Record the actual response and output once sample input works. |
| 7 | [From Text to Numbers](../content/experiences/py-convert-input.json) | 4 | Execution | Contrast accepted text with a conversion exception. |
| 8 | [Build a Small Program](../content/experiences/py-first-mini-program.json) | 4 | No addition | Prioritize building the small program from scratch. |

## Unit 02 · Decisions and repetition

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 9 | [Compare Values](../content/experiences/py-comparisons.json) | 4 | Interactive 2D | Move a value across equality boundaries. |
| 10 | [Combine Yes-or-No Questions](../content/experiences/py-boolean-logic.json) | 4 | Interactive 2D | Mark the operand skipped by short circuiting. |
| 11 | [Choose with if and else](../content/experiences/py-if-else.json) | 5 | Existing | Keep the two branch selection focus. |
| 12 | [Choose Among Several Paths](../content/experiences/py-elif-decisions.json) | 7 | Interactive 2D | Overlap thresholds and locate the first match. |
| 13 | [Repeat with for and range](../content/experiences/py-for-loops.json) | 4 | Execution | Trace each visit, then extend to two axes and encode visit order in 3D. **Lab implemented** |
| 14 | [Repeat with while](../content/experiences/py-while-loops.json) | 5 | Execution | Step the guard and detect missing progress with a bound. |
| 15 | [Mini Program: Decide and Repeat](../content/experiences/py-decisions-and-loops.json) | 7 | Execution | Track which decision applies on each pass. |

## Unit 03 · Collections and data transformations

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 16 | [Lists and Indexing](../content/experiences/py-lists-indexing.json) | 3 | Interactive 2D | Select positive and negative indexes together. |
| 17 | [Update and Traverse Lists](../content/experiences/py-list-traversal.json) | 5 | Execution | Snapshot the source and destination after each append. |
| 18 | [List Slices and Common Methods](../content/experiences/py-list-slices-methods.json) | 5 | Interactive 2D | Move slice endpoints and compare an in-place change. |
| 19 | [Tuples and Unpacking](../content/experiences/py-tuples-unpacking.json) | 4 | Static | Align targets with positions and flag arity mismatch. |
| 20 | [Dictionaries and Key Lookup](../content/experiences/py-dictionaries-keys.json) | 4 | Interactive 2D | Probe missing keys and compare get with indexing. |
| 21 | [Visit Dictionary Keys and Values](../content/experiences/py-dictionary-iteration.json) | 5 | Execution | Display the sequence actually yielded by each view. |
| 22 | [Sets and Membership](../content/experiences/py-sets-membership.json) | 4 | Interactive 2D | Toggle duplicates and inspect distinct membership. |
| 23 | [Compare Sets with Set Operations](../content/experiences/py-set-operations.json) | 5 | Interactive 2D | Select intersection and differences on two sets. |
| 24 | [Copying and List Aliases](../content/experiences/py-copying-aliases.json) | 8 | Execution | Compare live object identity before and after mutation and copying. **Lab implemented** |
| 25 | [Comprehensions and Transformations](../content/experiences/py-comprehensions.json) | 3 | Execution | Trace predicate before transformation. |
| 26 | [Mini Program: Transform a Score List](../content/experiences/py-collections-capstone.json) | 6 | No addition | Let independent score processing expose reasoning. |

## Unit 04 · Functions and reusable reasoning

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 27 | [Define and Call a Function](../content/experiences/py-function-definition-call.json) | 4 | Interactive 2.5D | Separate definition from the lifetime of a call. |
| 28 | [Parameters and Arguments](../content/experiences/py-function-parameters.json) | 4 | Interactive 2D | Match arguments to parameter slots. |
| 29 | [Optional Arguments and Defaults](../content/experiences/py-default-arguments.json) | 4 | Interactive 2D | Omit or override an argument and show its source. |
| 30 | [Return Values, Not Just Output](../content/experiences/py-return-values.json) | 5 | Execution | Compare console output with the value delivered to the caller. |
| 31 | [Local Names and Scope](../content/experiences/py-function-scope.json) | 7 | Execution | Inspect simultaneous bindings at entry and return. **Lab implemented** |
| 32 | [Useful Built-in Functions](../content/experiences/py-function-builtins.json) | 6 | Existing | Keep the compact collection to result comparison. |
| 33 | [Break a Task into Small Functions](../content/experiences/py-function-decomposition.json) | 7 | Interactive 2.5D | Stack active calls above their callers. |
| 34 | [Small Functions with lambda](../content/experiences/py-lambdas-key.json) | 4 | Interactive 2D | Reorder rows by an inspected key and retain ties. |
| 35 | [Mini Program: Reusable Order Summary](../content/experiences/py-functions-capstone.json) | 9 | No addition | Use unaided order cases for transfer. |

## Unit 05 · Files, errors and resource handling

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 36 | [Paths and the Working Directory](../content/experiences/py-paths-pathlib.json) | 7 | Interactive 2D | Walk a directory tree with relative paths. |
| 37 | [Text Files and Managed Resources](../content/experiences/py-text-files.json) | 11 | Execution | Check open and closed states including exceptional exit. |
| 38 | [Read and Write CSV Rows](../content/experiences/py-csv-files.json) | 15 | Interactive 2D | Select a header to follow the field through rows. |
| 39 | [Store Structured Data with JSON](../content/experiences/py-json-files.json) | 14 | Static | Pair JSON syntax with decoded types. |
| 40 | [Read Tracebacks and Recognize Exceptions](../content/experiences/py-exceptions-tracebacks.json) | 7 | Interactive 2.5D | Reveal traceback layers from the failure to its callers. |
| 41 | [Handle Expected Errors and Validate Data](../content/experiences/py-exception-handling.json) | 11 | Execution | Run valid and invalid cases through different handlers. |
| 42 | [Find Patterns in Text with Regular Expressions](../content/experiences/py-regular-expressions.json) | 7 | Interactive 2D | Highlight spans and captured groups in editable text. |
| 43 | [Mini Program: Validate and Summarize a File](../content/experiences/py-files-capstone.json) | 30 | Execution | Compare rejection counts with actual saved records. |

## Unit 06 · Modules, environments and packages

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 44 | [Import Modules and Names](../content/experiences/py-imports-basics.json) | 8 | Static | Annotate the names bound by different import styles. |
| 45 | [Choose a Standard Library Tool](../content/experiences/py-standard-library.json) | 8 | Existing | Keep the tool and result example. |
| 46 | [Create and Import Your Own Module](../content/experiences/py-own-modules.json) | 13 | Interactive 2D | Follow module resolution through a small file tree. |
| 47 | [Organize Related Modules into a Package](../content/experiences/py-packages.json) | 14 | Interactive 2D | Expand package paths and select import targets. |
| 48 | [Separate Importing from Running a Script](../content/experiences/py-main-guard.json) | 8 | Execution | Compare direct and imported execution. |
| 49 | [Isolate a Project with a Virtual Environment](../content/experiences/py-virtual-environments.json) | 7 | Interactive 2.5D | Layer project, interpreter and package visibility. |
| 50 | [Install Third-Party Packages with pip](../content/experiences/py-pip-pypi.json) | 7 | Static | Separate terminal, distribution and import names. |
| 51 | [Describe a Project with pyproject.toml](../content/experiences/py-pyproject-toml.json) | 8 | Static | Annotate ownership of configuration sections. |
| 52 | [Choose a Project and Environment Tool](../content/experiences/py-tooling-choices.json) | 8 | No addition | Justify a tool choice in writing. |
| 53 | [Capstone: Build a Small Study Report Package](../content/experiences/py-package-capstone.json) | 20 | Interactive 2D | Trace dependencies between the report files. |

## Unit 07 · Objects and Python protocols

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 54 | [Create Objects from a Class](../content/experiences/py-classes-objects.json) | 10 | Interactive 2.5D | Separate class attributes from instance state. |
| 55 | [Compose Objects to Model Relationships](../content/experiences/py-object-composition.json) | 15 | Interactive 2D | Inspect shared component references. |
| 56 | [Model Is-A Relationships with Inheritance](../content/experiences/py-inheritance-basics.json) | 12 | Static | Label inheritance and inherited behavior. |
| 57 | [Override Methods and Extend Parent Behavior](../content/experiences/py-method-overriding.json) | 10 | Execution | Follow dispatch and delegation through super. |
| 58 | [Represent Records with Dataclasses](../content/experiences/py-dataclasses.json) | 10 | Existing | Keep the annotated record example. |
| 59 | [Connect Objects to Built-In Protocols](../content/experiences/py-special-methods-protocols.json) | 16 | Execution | Trace the method called by each built-in. |

## Unit 08 · Iteration and advanced functions

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 60 | [Consume Iterators One Value at a Time](../content/experiences/py-iterators-next.json) | 8 | Execution | Pull one item at a time through exhaustion. |
| 61 | [Build a Small Custom Iterator](../content/experiences/py-custom-iterators.json) | 13 | Execution | Inspect cursor changes at each protocol call. |
| 62 | [Produce Values with yield](../content/experiences/py-generators-yield.json) | 7 | Interactive 2.5D | Compare suspended locals with the active consumer. |
| 63 | [Filter and Transform Lazily](../content/experiences/py-generator-expressions.json) | 4 | Execution | Show how much input one pull consumes. |
| 64 | [Remember State with a Closure](../content/experiences/py-closures-nonlocal.json) | 10 | Interactive 2.5D | Keep captured cells visible after the outer return. |
| 65 | [Wrap Functions with Decorators](../content/experiences/py-decorators.json) | 11 | Interactive 2.5D | Stack wrapper and wrapped frames during invocation. |
| 66 | [Capstone: Build a Lazy Reading Pipeline](../content/experiences/py-lazy-pipeline-capstone.json) | 7 | Execution | Measure consumption before and after a partial read. |

## Unit 09 · Data structures and algorithms

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 67 | [Estimate Algorithm Growth](../content/experiences/py-complexity-intuition.json) | 8 | Interactive 2D | Change input size and compare modeled operation counts. |
| 68 | [Use Python Lists as Dynamic Arrays](../content/experiences/py-arrays-dynamic-lists.json) | 5 | Interactive 2D | Contrast length with illustrative spare capacity. |
| 69 | [Follow Links in a Linked List](../content/experiences/py-linked-lists.json) | 9 | Interactive 2D | Rewire a link and inspect reachability. |
| 70 | [Use Dictionaries as Hash Tables](../content/experiences/py-hash-tables.json) | 4 | Interactive 2D | Compare equality under conceptual collisions. |
| 71 | [Use a List as a Stack](../content/experiences/py-stacks.json) | 6 | Interactive 2.5D | Show top depth and last-in-first-out removal. |
| 72 | [Process Work with a Queue](../content/experiences/py-queues-deques.json) | 6 | Interactive 2D | Enqueue and dequeue at opposite ends. |
| 73 | [Retrieve Priorities with a Heap](../content/experiences/py-heaps-priority-queues.json) | 6 | Interactive 2D | Link heap indexes to a partial order tree. |
| 74 | [Traverse a Tree with an Explicit Stack](../content/experiences/py-trees-traversal.json) | 6 | Interactive 2.5D | Place traversal frontier beside a layered tree. |
| 75 | [Solve Smaller Problems with Recursion](../content/experiences/py-recursion.json) | 5 | Execution | Replay actual stack growth and return values. |
| 76 | [Sort Data and Search with Preconditions](../content/experiences/py-search-sort-capstone.json) | 14 | Interactive 2D | Shrink bounds and break the sorting precondition. |
| 77 | [Capstone: Triage a Small Ticket Queue](../content/experiences/py-structures-capstone.json) | 8 | Execution | Compare ticket order with category totals. |

## Unit 10 · Reliable and maintainable Python

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 78 | [Test Behavior with unittest](../content/experiences/py-testing-unittest.json) | 9 | Execution | Execute a failing assertion and locate the mismatch. |
| 79 | [Compare pytest and doctest Workflows](../content/experiences/py-pytest-doctest.json) | 7 | Static | Compare discovery and example formats side by side. |
| 80 | [Separate Type Hints from Validation](../content/experiences/py-typing-validation.json) | 7 | Execution | Contrast annotation alone with explicit rejection. |
| 81 | [Format, Lint and Document a Function](../content/experiences/py-format-lint-docs.json) | 6 | No addition | Practice reviewing a real diff. |
| 82 | [Capstone: Validate and Test a Score Report](../content/experiences/py-quality-capstone.json) | 9 | Execution | Run boundary cases against a defective helper. |

## Unit 11 · Concurrency and performance

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 83 | [Measure and Profile Before Optimizing](../content/experiences/py-profile-performance.json) | 9 | Interactive 2D | Filter measured timings by function. |
| 84 | [Choose Threads or Processes for the Workload](../content/experiences/py-gil-concurrency.json) | 8 | Static | Contrast workload assumptions and sharing constraints. |
| 85 | [Pause and Resume Coroutines with await](../content/experiences/py-async-programming.json) | 10 | Execution | Record suspension and resumption order. |
| 86 | [Capstone: Select a Concurrency Strategy](../content/experiences/py-concurrency-capstone.json) | 9 | No addition | Require a workload-based written justification. |

## Unit 12 · Python for AI/ML engineering

| # | Lesson | Frames | Primary treatment | Rationale or experiment |
|---|---|---:|---|---|
| 87 | [Make a Data Pipeline Reproducible](../content/experiences/py-reproducible-pipelines.json) | 9 | Execution | Change a seed and compare repeat runs. |
| 88 | [Load and Validate Configuration](../content/experiences/py-python-config.json) | 7 | Execution | Trace parsing and rejection of invalid settings. |
| 89 | [Move Numeric Work into NumPy Arrays](../content/experiences/py-numpy-handoff.json) | 7 | Interactive 2D | Map shape and element type to selectable cells. |
| 90 | [Keep Service Boundaries Thin](../content/experiences/py-api-framework-choices.json) | 9 | Static | Mark the service boundary and validation ownership. |
| 91 | [Package a Python Project for Reuse](../content/experiences/py-packaging-release.json) | 10 | Static | Separate source files from distribution contents. |
| 92 | [Capstone: Build a Reproducible Data Summary](../content/experiences/py-python-engineering-capstone.json) | 15 | No addition | Keep the final independent reproducibility investigation. |

