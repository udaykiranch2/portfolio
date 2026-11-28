# Java Backend Engineering Master Plan

**Target:** MAANG-level backend software engineering interviews and production-grade Java projects\
**Baseline:** Two years of React/Spring experience; C++ for DSA\
**Learning baseline:** Java 21 LTS; understand Java 17 compatibility and evaluate Java 25 features separately.\
**Duration:** 24 weeks, integrated with the project master plan rather than added on top of it.

## 1. Strategy and priorities

-   P0: Must understand, implement and explain without assistance.
-   P1: Important for backend interviews and the portfolio.
-   P2: Learn when a project or target role requires it.
-   Keep C++ for algorithm interviews where supported. Java is the primary professional language.
-   Use one hour of project/Java practice, 90 minutes of DSA and 30 minutes of system design or CS fundamentals on a three-hour day. On a two-hour day use 60/40/20 minutes respectively. Rotate reading and implementation within the Java block.
-   Do not wait to finish the syllabus before starting FlowForge. Learn each prerequisite immediately before implementing it.
-   No syllabus guarantees hiring. Prioritize professional impact, coding interviews and defensible project results.

## 2. Core Java and object-oriented design (P0)

### Learn

-   Primitive/reference types, boxing, numeric overflow, equality, pass-by-value, scope and initialization order.
-   Classes, interfaces, abstract classes, inheritance versus composition, encapsulation, polymorphism, dynamic dispatch, overload versus override.
-   `static`, `final`, access modifiers, constructors, immutability, defensive copying.
-   `Object` contracts: equals, hashCode, toString; identity versus value equality.
-   Generics: invariance, bounded type parameters, PECS, wildcards, type erasure, heap pollution.
-   Checked/unchecked exceptions, exception chaining, try-with-resources, suppressed exceptions.
-   Records (shallow immutability), sealed classes, pattern matching, switch expressions, text blocks.
-   Annotations, reflection, class loading basics; understand their role in Spring.
-   Lambdas, method references, functional interfaces, streams, collectors, Optional; lazy evaluation, side effects and parallel stream pitfalls.

### Practice and exit criteria

-   Model immutable workflow definitions using records and defensive copies; implement a sealed task result hierarchy.
-   Implement a generic repository and explain why `List<Integer>` is not a subtype of `List<Number>`.
-   Implement a value object that behaves correctly as a HashMap key; test equality symmetry and transitivity.
-   Refactor a deeply inherited design to composition; compare imperative and stream implementations.
-   Explain: Is Java pass-by-reference? Why must equal objects have equal hashes? Can records contain mutable state? What does type erasure remove?

## 3. Collections and data structures (P0)

  -------------------------------------------------------------------------------------------------------------------------------------------------------
  Structure               Understand                                              Complexity / caveat
  ----------------------- ------------------------------------------------------- -----------------------------------------------------------------------
  ArrayList               backing array, resizing, shifting                       indexed access O(1), append amortized O(1), middle insert O(n)

  LinkedList              doubly linked nodes                                     indexed access O(n), end operations O(1)

  ArrayDeque              circular array                                          end operations amortized O(1)

  HashMap / HashSet       hashing, collisions, resizing, load factor, tree bins   expected O(1); not a universal worst-case guarantee

  TreeMap / TreeSet       red-black trees, ordering                               O(log n) lookup/update

  LinkedHashMap           linked iteration order, access order                    expected O(1); useful for LRU

  PriorityQueue           binary heap                                             peek O(1), insert/poll O(log n)

  ConcurrentHashMap       concurrent updates, atomic compound APIs                individual operations thread-safe; arbitrary sequences are not atomic

  ConcurrentSkipListMap   ordered concurrent map                                  expected O(log n)

  BlockingQueue           bounded queues, producer/consumer                       blocking and capacity semantics matter
  -------------------------------------------------------------------------------------------------------------------------------------------------------

Learn iterators, fail-fast best-effort behavior, comparators, immutable collections, spliterators, collection views, `computeIfAbsent`, `merge`, and mutable key hazards. Inspect OpenJDK implementations; distinguish API guarantees from implementation details.

**Build:** LRU cache with LinkedHashMap and separately with a hash map + doubly linked list; bounded task queue; DAG adjacency list and Kahn topological sort; priority-based retry scheduler; sorted MemTable for StrataDB.

**Interview gate:** explain collision handling, why HashMap is unsafe for concurrent mutation, comparator consistency, ArrayList versus LinkedList in practice, and how to choose a collection for a workload.

## 4. Concurrency and Java Memory Model (P0)

### Fundamentals

-   Processes versus threads; scheduling, context switching, CPU-bound versus I/O-bound work.
-   Race conditions, visibility, atomicity, ordering, safe publication and happens-before.
-   `synchronized`, intrinsic monitors, `volatile` (not atomic for increment), `final` field semantics.
-   `ReentrantLock`, conditions, read/write locks, optimistic reads with StampedLock (P1).
-   AtomicInteger, AtomicReference, CAS, ABA problem (P1), LongAdder trade-offs.
-   Deadlock, livelock, starvation, lock ordering, interruption and cooperative cancellation.
-   Concurrent collections; avoid check-then-act races; immutable shared state.

### Execution and asynchronous programming

-   Runnable, Callable, Future, ExecutorService, ThreadPoolExecutor, rejection policies, bounded queues and graceful shutdown.
-   CompletableFuture: composition, exception propagation, explicit executors, cancellation limitations, timeouts.
-   ScheduledExecutorService; fixed-rate versus fixed-delay scheduling.
-   CountDownLatch, Semaphore, CyclicBarrier, Phaser (P1).
-   ForkJoinPool and work stealing; risks of blocking the common pool.
-   Java 21 virtual threads: thread-per-task for blocking I/O, not a CPU speedup; bound scarce resources with semaphores; understand version-specific pinning behavior (JDK 24 changed monitor-related pinning).
-   Structured concurrency and scoped values: version-dependent features; do not make preview APIs mandatory for the projects.

### Labs

1.  Reproduce a lost update; repair with synchronized and AtomicInteger; compare contention.
2.  Build bounded producer-consumer execution with shutdown and interruption.
3.  Build a DAG executor where independent tasks run concurrently and downstream tasks wait for all successful dependencies.
4.  Create a deadlock deliberately in a local test and diagnose using a thread dump.
5.  Compare platform-thread and virtual-thread I/O workloads with the same resource limits.
6.  Build a concurrent MemTable; test read/write races and snapshot semantics.

**Exit gate:** explain happens-before, why volatile does not fix compound updates, pool sizing trade-offs, backpressure, cancellation and why a thread-safe map does not make an entire workflow atomic. Use repeatable concurrency tests, not only sleeps.

## 5. JVM internals and performance (P0/P1)

-   Source → bytecode → class loading/linking/initialization → interpreter/JIT; inspect with `javap -c`.
-   JVM runtime areas: heap, thread stacks, metaspace, PC registers; distinguish specification from HotSpot implementation.
-   Object allocation, references, escape analysis, inlining, deoptimization, warm-up.
-   GC roots, reachability, generations, allocation pressure, stop-the-world pauses, G1 and ZGC trade-offs; collector choice depends on workload and JDK.
-   Strong, soft, weak and phantom references; memory leaks despite garbage collection.
-   Heap OOM versus stack overflow versus native memory pressure.
-   JFR, JDK Mission Control, `jcmd`, thread dumps, heap dumps, GC logs; protect sensitive dump contents.
-   JMH: warmup, forks, measurement iterations, dead-code elimination, constant folding, realistic data distributions.
-   Measure throughput, p50/p95/p99, allocation rate, CPU, memory, GC pauses; distinguish microbenchmarks from end-to-end load tests.

**Labs:** profile a workflow worker; find an unbounded collection leak; compare allocations before/after a change; benchmark StrataDB lookup and write paths. Record JDK, heap flags, hardware, workload, duration and reproducibility commands.

**Interview gate:** explain JIT versus interpreter, GC roots, why a Java service can leak memory, how to diagnose high CPU or long tail latency, and why a single benchmark run is insufficient.

## 6. I/O, networking and storage internals (P0 for StrataDB)

-   InputStream/OutputStream, Reader/Writer, buffering, encodings, try-with-resources.
-   Path/Files, FileChannel, ByteBuffer position/limit/capacity, flip/clear/compact, direct versus heap buffers.
-   OS page cache, sequential/random I/O, durability, `FileChannel.force`, atomic rename limitations, checksums and torn records.
-   TCP versus UDP, connection lifecycle, byte streams, partial reads/writes, framing, timeouts, TLS fundamentals.
-   Blocking sockets, ServerSocketChannel, SocketChannel, Selector, nonblocking event loop; Netty concepts (P1).
-   HTTP semantics, connection pooling, HTTP/2 multiplexing, gRPC/Protobuf contracts and deadlines.
-   Serialization: JSON, binary formats, schema evolution, length limits; avoid unsafe native Java deserialization of untrusted input.

**Build:** length-prefixed TCP protocol with bounded message size and partial-read handling; append-only WAL with length/checksum records; recover from incomplete tail records; sorted SSTable writer/reader with sparse index and Bloom filter; background compaction with safe publication.

**Exit gate:** explain why TCP does not preserve application message boundaries, why flushing a Java buffer does not guarantee disk durability, and how crash recovery handles partial writes.

## 7. Spring Boot and application architecture (P0)

### Spring internals

-   IoC, dependency injection, constructor injection, bean lifecycle, scopes, configuration and component scanning.
-   Auto-configuration, conditional beans, configuration properties, profiles and externalized secrets.
-   AOP and proxies, JDK versus class-based proxies, self-invocation limitations.
-   Spring MVC request lifecycle: filters, DispatcherServlet, interceptors, controllers, validation, exception handlers.
-   REST resource modeling, pagination, status codes, versioning, idempotency keys and error contracts.
-   Spring Security filter chain, authentication versus authorization, JWT validation, OAuth2/OIDC concepts, RBAC, tenant isolation, CSRF/CORS differences.
-   Actuator, health/readiness, graceful shutdown and configuration validation.
-   MVC versus WebFlux (P1): blocking versus reactive I/O; avoid adding reactive complexity without need.

### Architecture and design

-   SOLID, cohesion/coupling, dependency inversion, composition; Strategy, Factory, Adapter, Observer, State, Decorator, Builder and Command.
-   Layered versus hexagonal architecture; domain model versus persistence model; modular monolith before microservices.
-   Design API contracts, failure semantics, invariants, boundaries and sequence diagrams before implementation.

**Build:** FlowForge REST API with validated workflow submission, status endpoint, cancellation, structured errors and tenant authorization; keep the DAG engine independent of Spring.

**Interview gate:** explain dependency injection, proxy-based transactions, bean scopes and thread safety, how a request reaches a controller, and when microservices are unnecessary.

## 8. SQL, JDBC, JPA and transaction correctness (P0)

-   SQL joins, aggregation, CTEs, window functions, indexes, composite index order, EXPLAIN ANALYZE, query selectivity.
-   JDBC prepared statements, batch operations, connection pooling (HikariCP), resource management.
-   ACID, isolation anomalies, MVCC, row locks, deadlocks, optimistic versus pessimistic locking.
-   PostgreSQL READ COMMITTED and SERIALIZABLE behavior; retry serialization failures when appropriate.
-   Spring `@Transactional`: propagation, isolation, rollback rules, proxy boundaries; default rollback behavior for unchecked exceptions.
-   JPA entity lifecycle, persistence context, dirty checking, lazy loading, N+1, fetch joins, batching, optimistic versioning.
-   Flyway migrations, backward-compatible schema changes, constraints and unique indexes.
-   Redis caching (P1): TTL, cache-aside, invalidation, stampede, eviction; never assume cache and database writes are atomic.

**Build:** atomically claim a task using a conditional update or row lock; enforce unique idempotency keys; implement transactional outbox; test two workers racing for one task; demonstrate and fix N+1; inspect query plans.

**Exit gate:** explain lost updates, transaction isolation, index trade-offs, connection pool saturation and why database transactions cannot automatically include Kafka or arbitrary HTTP calls.

## 9. Kafka and distributed systems in Java (P0)

-   Brokers, topics, partitions, offsets, leaders/followers, replication, ISR, producer acknowledgments.
-   Partition key selection, ordering within a partition, consumer groups, rebalancing, offset commits, lag.
-   Producer batching, compression, idempotent producer, retry and delivery timeouts.
-   At-most-once, at-least-once, exactly-once semantics within supported boundaries; external side effects require separate correctness mechanisms.
-   Kafka transactions and read_committed; Spring Kafka listener containers, error handlers and deserialization failures.
-   Retry topics, DLQ, poison messages, schema compatibility and event versioning.
-   Transactional outbox, idempotent consumers, deduplication, saga compensation, exponential backoff with jitter.
-   Leases, heartbeats, fencing tokens, stale workers, clock assumptions, backpressure, rate limits and circuit breakers.
-   CAP during partitions, consistency models, quorum, replication, leader election, Raft safety basics; distinguish consensus from simple replication.

**Build:** FlowForge task dispatch with durable outbox and at-least-once delivery; duplicate event test; kill a worker mid-task and recover; reject stale completion using lease generation; test Kafka outage and restart. Do not claim exactly-once external effects without an explicit mechanism and tests.

**Interview gate:** explain consumer group scaling limits, ordering, offset commit timing, duplicate handling, retry storms, outbox failure windows, and what happens during a network partition.

## 10. Testing, security and production engineering (P0/P1)

-   JUnit 5, parameterized tests, assertions, Mockito only at meaningful boundaries.
-   Integration tests with Testcontainers for PostgreSQL and Kafka; API contract tests; deterministic clocks and controlled executors.
-   Property-based tests (jqwik optional): graph invariants, storage round trips, duplicate event handling.
-   Fault injection: process termination, network delay, dependency outage, corrupted/truncated WAL, restart and replay.
-   Maven lifecycle, dependency management, multi-module builds, reproducible CI, dependency vulnerability checks.
-   Docker multi-stage builds, non-root containers, Compose, resource limits; Kubernetes deployments, services, probes and rolling updates (P1).
-   AWS fundamentals (P1): IAM least privilege, VPC, compute, managed databases, object storage, cost awareness.
-   Structured logs, correlation IDs, Micrometer, Prometheus, Grafana, OpenTelemetry; avoid high-cardinality labels and sensitive logs.
-   k6 load tests, throughput versus latency, saturation, SLOs, error budgets, graceful degradation.
-   OWASP fundamentals: injection, broken access control, SSRF, secrets, dependency risks, safe input limits.

**Exit gate:** run CI and integration tests from a clean checkout; reproduce a failure and show recovery; explain a measured bottleneck and trade-off; document known limitations rather than hiding them.

## 11. Stream processing specialization (P2, PulseStream)

-   Flink DataStream API, keyed state, state backends, event time versus processing time.
-   Tumbling/sliding/session windows, watermarks, idle partitions, late events and side outputs.
-   Checkpoints versus savepoints, restart strategy, backpressure and state growth.
-   Source/sink delivery guarantees; exactly-once requires compatible connectors and sink behavior.
-   Avro schemas, compatibility rules, ClickHouse table ordering and analytical query patterns, object storage replay.
-   Build deterministic event generator with duplicates and late events; compare expected window aggregates; restart a job from a checkpoint; measure end-to-end latency.

## 12. Project-to-skill mapping

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Project           Learn before starting                             Learn while building                                        Evidence
  ----------------- ------------------------------------------------- ----------------------------------------------------------- -----------------------------------------------------------------
  FlowForge         Collections, OOP, graph algorithms, concurrency   Spring transactions, Kafka, outbox, leases, observability   DAG tests, duplicate handling, worker crash recovery, benchmark

  StrataDB          Core Java, collections, locks, file I/O           NIO, WAL, LSM, compaction, profiling, optional Raft         restart recovery, concurrent workloads, storage benchmark

  PulseStream       Kafka, Java streams, SQL                          Flink state, watermarks, checkpoints, ClickHouse            correct aggregates, replay, recovery, throughput
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## 13. Integrated 24-week roadmap

  -------------------------------------------------------------------------------------------------------------------------------
  Week                    Java learning                                    Practical deliverable
  ----------------------- ------------------------------------------------ ------------------------------------------------------
  1                       Records, generics, collections, graph modeling   FlowForge DAG and validation

  2                       State pattern, executors, JMM                    Local parallel execution

  3                       Spring internals, REST, Kafka basics             API and distributed dispatch

  4                       JDBC, isolation, locking                         Persistent task state and claims

  5                       Kafka delivery, outbox, idempotency              Retry and duplicate tests

  6                       Leases, cancellation, backpressure               Worker recovery and fencing

  7                       Security, Testcontainers, metrics                Integration and failure tests

  8                       JVM profiling, k6, CI                            FlowForge release and benchmarks

  9                       Core Java I/O, ByteBuffer                        StrataDB command model and WAL

  10                      FileChannel, checksums, durability               Crash recovery tests

  11                      Sorted maps, binary search, Bloom filters        MemTable and SSTable

  12                      Locks, snapshots, compaction                     Concurrent storage engine

  13                      TCP framing, NIO                                 Network server and client

  14                      JMH, JFR, GC                                     Storage benchmark and profiling

  15                      Replication, quorum, Raft basics                 Optional replicated log prototype

  16                      Failure testing, consistency                     StrataDB release; omit Raft if unsafe/incomplete

  17                      Kafka advanced concepts or Java revision         PulseStream ingestion or improve existing projects

  18                      Flink windows and state (optional)               Event-time aggregation

  19                      Checkpoints, schemas, sink semantics             Recovery and late-event tests

  20                      ClickHouse and load testing                      Optional PulseStream release

  21                      Java concurrency and JVM revision                Mock Java interview, fix weaknesses

  22                      Spring, SQL, Kafka revision                      Mock backend interview; open-source bug reproduction

  23                      LLD/HLD and project deep dives                   Design interview and project demo

  24                      Mixed interview practice                         Resume, applications, mock coding rounds
  -------------------------------------------------------------------------------------------------------------------------------

Start applying after FlowForge is credible; do not wait for week 24. If behind, drop PulseStream and Raft before cutting DSA or correctness tests. Estimates are ambitious, not deadlines.

## 14. Interview question bank

For each question, answer aloud, provide an example, explain a failure mode, and discuss alternatives.

### Core Java

1.  Why is String immutable? What is the string pool?
2.  How do equals and hashCode interact with HashMap?
3.  How does HashMap resize and handle collisions?
4.  ArrayList versus LinkedList: when does locality matter?
5.  Explain PECS and type erasure.
6.  What happens when an exception is thrown during resource close?
7.  When are parallel streams a poor choice?
8.  What are records and sealed classes useful for?

### Concurrency and JVM

9.  What is happens-before? Give three examples.
10. Why is volatile increment not atomic?
11. Compare synchronized, ReentrantLock and CAS.
12. How would you prevent deadlock?
13. What happens when a bounded executor saturates?
14. How do CompletableFuture errors propagate?
15. When do virtual threads help, and when do they not?
16. How would you diagnose a memory leak or high CPU?
17. What are GC roots? How do G1 and ZGC differ in goals?
18. How would you benchmark a Java method correctly?

### Spring and databases

19. How does Spring create and inject beans?
20. Why might self-invocation bypass @Transactional?
21. What causes N+1 queries and how can you fix them?
22. Explain optimistic locking and transaction isolation.
23. How would you avoid double task claims?
24. What happens when a connection pool is exhausted?
25. How do you enforce tenant isolation?
26. How would you migrate a schema without breaking old deployments?

### Distributed systems and projects

27. How does Kafka preserve ordering? Where does it not?
28. What happens if a consumer crashes before committing an offset?
29. How do outbox and idempotency work together?
30. How do you stop a stale worker from completing a reassigned task?
31. How do you recover a WAL after a partial write?
32. Why use an LSM tree? What is write amplification?
33. What does a Bloom filter guarantee and not guarantee?
34. How does Raft prevent conflicting committed histories?
35. How do watermarks handle late events?
36. What happens when your service reaches its throughput limit?
37. What did your benchmark measure, and what did it not measure?
38. Which architectural choice would you change at ten times the load?

## 15. First seven days --- start now

-   [ ] Day 1: Set up Java 21 and Maven; create FlowForge core module; model immutable workflow/task definitions; write equality and validation tests.
-   [ ] Day 2: Review HashMap, ArrayDeque and generics; implement adjacency lists and dependency validation.
-   [ ] Day 3: Implement Kahn topological sorting and cycle detection; test disconnected graphs, duplicate IDs and missing dependencies.
-   [ ] Day 4: Learn state pattern and enum transitions; implement task lifecycle and illegal-transition tests.
-   [ ] Day 5: Implement sequential executor; define failure and cancellation semantics.
-   [ ] Day 6: Study ExecutorService, happens-before and bounded queues; implement parallel execution with deterministic tests.
-   [ ] Day 7: Review code, run tests, write README and explain the design aloud; continue DSA daily.

## 16. Resources (official documentation first)

These are established reference links; their current availability was not independently checked for this document.

-   [dev.java learning](https://dev.java/learn/) --- modern Java language, collections, streams and tooling.
-   [Java 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/) --- API contracts.
-   [Java Language Specification 21](https://docs.oracle.com/javase/specs/jls/se21/html/) --- language semantics, chapter 17 for memory model.
-   [JVM Specification 21](https://docs.oracle.com/javase/specs/jvms/se21/html/) --- bytecode and runtime model.
-   [OpenJDK source](https://github.com/openjdk/jdk) --- inspect the implementation matching your JDK version.
-   [JEP 444: Virtual Threads](https://openjdk.org/jeps/444) and [JEP 491: Synchronize Virtual Threads without Pinning](https://openjdk.org/jeps/491).
-   [JMH](https://github.com/openjdk/jmh) --- benchmarking examples.
-   [Spring Boot](https://docs.spring.io/spring-boot/) and [Spring Framework](https://docs.spring.io/spring-framework/reference/) --- select your project's version.
-   [Spring Security](https://docs.spring.io/spring-security/reference/) and [Spring Kafka](https://docs.spring.io/spring-kafka/reference/).
-   [PostgreSQL documentation](https://www.postgresql.org/docs/) --- transactions, indexing and EXPLAIN.
-   [Apache Kafka documentation](https://kafka.apache.org/documentation/) and [Apache Flink documentation](https://flink.apache.org/what-is-flink/).
-   [Testcontainers Java](https://java.testcontainers.org/), [JUnit](https://junit.org/), [OpenTelemetry Java](https://opentelemetry.io/docs/languages/java/).
-   [Raft](https://raft.github.io/), [MIT distributed systems](https://pdos.csail.mit.edu/6.824/), [CMU database systems](https://15445.courses.cs.cmu.edu/).
-   Books: Effective Java (Joshua Bloch); Java Concurrency in Practice (Goetz et al., supplement with modern JDK documentation); Designing Data-Intensive Applications; Database Internals (Alex Petrov).

## 17. Readiness tracker

For each topic use four levels: 0 = unfamiliar; 1 = can explain; 2 = can implement; 3 = can debug and discuss trade-offs. Aim for level 3 on P0 topics and level 2 on P1 topics.

  Topic                       Current (self-assess)   Target   Evidence / link
  --------------------------- ----------------------- -------- -----------------
  Core Java and generics                              3        
  Collections                                         3        
  Concurrency and JMM                                 3        
  JVM and profiling                                   3        
  I/O and networking                                  3        
  Spring internals                                    3        
  SQL and transactions                                3        
  Kafka and reliability                               3        
  Testing and observability                           3        
  Cloud and Kubernetes                                2        
  Raft / Flink (optional)                             2        

## 18. What not to prioritize

Do not spend months on Swing, JavaFX, JSP, legacy EJB, obscure reflection tricks, certification trivia, memorizing every API, or learning additional languages solely for resume keywords. Learn legacy technology if a target job actually requires it. Do not add Redis, Kubernetes, reactive programming or microservices just to make a diagram look sophisticated.

**Final rule:** implement, test, measure, explain. Every claimed skill should have a defensible example from professional work, a project or a focused lab.
