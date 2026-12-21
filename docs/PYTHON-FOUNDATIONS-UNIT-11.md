# Python Foundations & Engineering — Unit 11

Unit 11, **Concurrency and performance**, has four playable lessons. Learners measure before optimizing, classify the workload, then compare threads, processes and asynchronous I/O using the job each model fits.

| Order | Lesson | Core ideas |
| --- | --- | --- |
| 01 | Measure and Profile Before Optimizing | Representative workloads, elapsed timing and call profiles |
| 02 | Choose Threads or Processes for the Workload | I/O waits, CPU work, the GIL and coordination costs |
| 03 | Pause and Resume Coroutines with `await` | Coroutine objects, tasks, event loops and cooperative scheduling |
| 04 | Capstone: Select a Concurrency Strategy | Evidence, workload constraints and measured choice |

The lessons avoid treating concurrency as an automatic speedup. Threads can overlap I/O waits; processes may run CPU-heavy work in parallel with extra communication/startup costs; `asyncio` coordinates awaitable I/O on an event loop. Runtime and extension details affect these trade-offs.

## Authoring

Unit 11 is authored in `scripts/python-foundations-units-07-12.mjs`. Regenerate with the commands in [Unit 07 authoring](PYTHON-FOUNDATIONS-UNIT-07.md#authoring).

## References

- [Python `threading`](https://docs.python.org/3.14/library/threading.html)
- [Python `multiprocessing`](https://docs.python.org/3/library/multiprocessing.html)
- [Python `asyncio`](https://docs.python.org/3/library/asyncio.html)
- [Python free-threading HOWTO](https://docs.python.org/3.14/howto/free-threading-python.html)
