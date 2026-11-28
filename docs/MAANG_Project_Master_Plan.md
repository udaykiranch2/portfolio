# Backend Engineering Portfolio — Master Implementation Plan

**Goal:** Build a credible Java backend and distributed systems portfolio for MAANG-level software engineering roles. Primary projects: FlowForge and StrataDB. PulseStream is optional for data engineering roles. Use C++ for DSA, not project implementation.

## 1. Portfolio strategy

| Project | Engineering focus | Estimated duration |
|---|---|---|
| FlowForge | Durable execution, concurrency, distributed reliability | 8 weeks |
| StrataDB | Storage internals, networking, consistency | 8–10 weeks |
| PulseStream | Streaming, analytics, event-time semantics | 4–6 weeks |

Estimates are ambitious at 2–3 hours of daily study including DSA. Prioritize correctness over feature count. No project guarantees placement. All performance targets below are proposed, not measured achievements.

## 2. FlowForge — Distributed durable workflow engine

### Objective and scope
Build a lightweight Temporal/Step Functions-inspired engine that executes dependency-based workflows, survives process failures and supports horizontally scalable workers. Start with a static DAG and registered task handlers; arbitrary user code execution and deterministic workflow replay are out of scope.

### Architecture

```mermaid
flowchart TD
 UI[React dashboard] --> API[Spring Boot REST API]
 API --> DB[(PostgreSQL)]
 API --> OR[Workflow orchestrator]
 OR --> DB
 DB --> OB[Outbox relay]
 OB --> K[Kafka task topic]
 K --> W1[Worker 1]
 K --> W2[Worker 2]
 W1 --> R[Completion API]
 W2 --> R
 R --> DB
 S[Retry and lease scheduler] --> DB
 OR --> M[Metrics and traces]
 W1 --> M
 W2 --> M
```

PostgreSQL is the source of truth. State changes and outbox inserts share a transaction. Kafka is a transport, not the authoritative workflow state. Workers acquire a durable lease before execution; completion uses a fencing token to reject stale attempts. A relay may publish duplicates, so consumers must be idempotent.

### Stack
Java 21, Spring Boot, Maven, PostgreSQL, Flyway, Kafka, REST; optional gRPC, Spring Security, React/TypeScript, ExecutorService and virtual threads, JUnit 5, Mockito, Testcontainers, k6, OpenTelemetry, Prometheus, Grafana, Docker Compose, GitHub Actions. Kubernetes/AWS optional after local correctness.

### Repository layout

```text
flowforge/
  pom.xml
  workflow-core/          # models, graph, state machine, executor
  workflow-api/           # REST, orchestration, security
  workflow-worker/        # handlers, lease renewal, execution
  workflow-persistence/   # repositories, migrations
  workflow-messaging/     # Kafka and outbox relay
  workflow-dashboard/     # optional React UI
  integration-tests/
  benchmarks/
  infrastructure/
  docs/
  README.md
```

### Domain and API design
- WorkflowDefinition: id, version, tenant, task definitions and dependencies.
- WorkflowRun: id, definition version, status, input, timestamps.
- TaskRun: run id, task id, status, attempt, lease expiry, fencing token, output, next retry time.
- OutboxEvent: event id, aggregate id, payload, creation and publication timestamps.
- Unique constraints on run/task identity and client idempotency keys; index ready tasks and unpublished outbox rows.
- Task states: PENDING → READY → RUNNING → SUCCEEDED; RUNNING → RETRY_WAIT → READY; terminal FAILED/CANCELLED. Define legal transitions and dependency-failure policy explicitly.
- Workflow states: PENDING, RUNNING, SUCCEEDED, FAILED, CANCELLED; optionally COMPENSATING and COMPENSATED.
- REST: POST /workflows, POST /workflows/{id}/runs, GET /runs/{id}, GET /runs/{id}/tasks, POST /runs/{id}/cancel; internal claim, heartbeat and completion endpoints.
- Kafka event envelope: eventId, schemaVersion, tenantId, runId, taskId, attempt, correlationId, timestamp. Partition by runId where ordering matters; do not assume global ordering.

### First example

```json
{"name":"order-processing","tasks":[{"id":"validate-order","dependsOn":[]},{"id":"process-payment","dependsOn":["validate-order"]},{"id":"reserve-inventory","dependsOn":["validate-order"]},{"id":"ship-order","dependsOn":["process-payment","reserve-inventory"]}]}
```

```mermaid
flowchart TD
 A[Validate order] --> B[Process payment]
 A --> C[Reserve inventory]
 B --> D[Ship order]
 C --> D
```

### Implementation milestones
| Week | Work | Acceptance criteria |
|---|---|---|
| 1 | Models, adjacency lists, Kahn topological sort, cycle detection, local executor | Reject duplicate IDs, missing dependencies and cycles; independent branches execute concurrently |
| 2 | State machine, task registry, persistence, REST | Restart retains run state; invalid transitions rejected |
| 3 | Kafka dispatch, outbox relay, worker process | Multiple workers process ready tasks; duplicate messages do not create duplicate task runs |
| 4 | Durable claims, heartbeats, leases, fencing | Kill worker; expired task reassigned; stale completion rejected |
| 5 | Retry with exponential backoff and jitter, DLQ, idempotency | Transient failure retries; permanent failure terminates; repeated completion safe |
| 6 | Timeouts, cancellation, backpressure, optional Saga compensation | Bounded concurrency; dependent tasks never start prematurely; compensation failures visible |
| 7 | Tenant authorization, integration tests, tracing, metrics, minimal UI | Cross-tenant access denied; end-to-end tests run in CI |
| 8 | Load tests, failure injection, documentation, release | Reproducible benchmark and one-command local startup |

### Week 1 daily plan
1. Create repository and Maven core module; define Workflow and Task records.
2. Build adjacency lists and indegree counts; validate references.
3. Implement Kahn's algorithm in O(V+E); reject cycles.
4. Define state machine and test invalid transitions.
5. Implement sequential execution with registered task handlers.
6. Implement bounded parallel execution; release successors only after all prerequisites succeed.
7. Test empty graphs, diamonds, disconnected tasks, failures and cycles; document and tag v0.1.

### Reliability and trade-offs
Use conditional updates or row locks for claims; compare optimistic and pessimistic locking. Lease expiry does not stop an old worker, so fencing and external idempotency keys matter. At-least-once delivery is the realistic baseline; exactly-once external effects require cooperation from the destination. Retry only eligible failures, bound attempts, and distinguish business failures from infrastructure failures. Use bounded queues and per-tenant quotas. Avoid adding Redis or microservices without a measured need.

### Tests and benchmarks
Unit: graph validation, transitions, retry calculations. Integration: PostgreSQL/Kafka with Testcontainers, outbox relay crash before/after publish, duplicate delivery, concurrent claims, worker death, broker outage, cancellation races. Measure tasks/sec, p50/p95/p99 latency, queue lag, recovery time, duplicate effects and CPU/memory. Aspirational targets: 1,000 lightweight tasks/sec, 100,000 workflow runs, reassignment under 10 seconds with appropriate lease settings, zero duplicate effects in controlled idempotency tests. Record hardware, task duration, concurrency, dataset and limitations.

### Interview preparation
Explain DAG scheduling, Kafka partitions and consumer groups, offset commits, outbox, idempotency, fencing, transaction isolation, backpressure, thread pools, virtual threads, Saga compensation and horizontal scaling. Be ready to draw a failure timeline.

### References
- https://github.com/temporalio/temporal
- https://kafka.apache.org/documentation/
- https://aws.amazon.com/builders-library/

## 3. StrataDB — Persistent distributed key-value database

### Objective and scope
Implement a storage engine from scratch in Core Java. Do not use Redis, RocksDB or Spring Boot as the underlying engine. Start with a correct single-node store; Raft replication is a stretch milestone. No SQL, distributed transactions or sharding in the MVP.

### Architecture

```mermaid
flowchart TD
 C[CLI / Java SDK] --> N[TCP server / Java NIO]
 N --> E[Command processor]
 E --> S[Storage engine]
 S --> W[Write-ahead log]
 S --> M[MemTable]
 S --> L[Optional LRU block cache]
 M --> F[Immutable SSTables]
 F --> I[Sparse index and Bloom filter]
 F --> P[Background compaction]
```

```mermaid
flowchart LR
 C[Client] --> A[Raft leader]
 A --> B[Follower 1]
 A --> D[Follower 2]
 A --> X[Local storage engine]
 B --> Y[Local storage engine]
 D --> Z[Local storage engine]
```

### Stack
Core Java 21, Java NIO, TCP, FileChannel, ByteBuffer, concurrent collections, locks, custom binary protocol, Maven, JUnit 5, JMH, Java Flight Recorder/JDK Mission Control, Docker Compose, GitHub Actions. Optional Raft implementation for three nodes.

### Repository layout

```text
stratadb/
  storage-core/       # WAL, MemTable, SSTable, manifest, compaction
  protocol/           # framing and codecs
  server/             # NIO server and request dispatch
  client/             # SDK and CLI
  consensus/          # optional Raft
  integration-tests/
  benchmarks/
  docs/
  pom.xml
```

### Storage and protocol design
- Commands: PUT key value, GET key, DELETE key, optional TTL. Use length-prefixed binary frames with request IDs, operation code, bounded lengths and status codes.
- WAL record: length, sequence number, operation, key/value, optional expiry and checksum. Recover complete valid records; handle truncated tails explicitly. Define durability modes and acknowledge durable writes only after the chosen fsync boundary.
- MemTable: sorted concurrent map; use sequence numbers and tombstones. Rotate when memory threshold is reached.
- SSTable: immutable sorted records, sparse index, Bloom filter, footer/checksum. Read newest visible version first; Bloom filters may return false positives, never false negatives for correctly indexed keys.
- Manifest: tracks live SSTables and sequence metadata. Publish flushed files atomically using a documented filesystem durability protocol before retiring WAL segments.
- Compaction: start with simple size-tiered merging; preserve tombstones until older values cannot reappear. Coordinate readers with file deletion.
- Optional LRU cache: cache immutable blocks; bound memory and measure hit rate. TTL must not resurrect older values.
- Raft: persist currentTerm, votedFor and log; implement RequestVote and AppendEntries, randomized elections, majority commit and ordered state-machine application. Initially use leader reads with a validated quorum/read barrier for linearizability; do not claim follower reads are strongly consistent.

### Implementation milestones
| Week | Work | Acceptance criteria |
|---|---|---|
| 1 | In-memory GET/PUT/DELETE and CLI | Reference-map randomized tests pass |
| 2 | TCP framing, concurrent connections, limits | Partial frames and malformed requests handled safely |
| 3 | WAL, checksums, fsync, restart recovery | Acknowledged durable writes survive process termination |
| 4 | MemTable rotation, SSTables, manifest | Flush/restart preserves latest values and deletes |
| 5 | Sparse index, Bloom filters, compaction | Compaction preserves observable state; no tombstone resurrection |
| 6 | Concurrent workloads, profiling, single-node release | Reproducible benchmarks and recovery tests |
| 7 | Optional Raft elections and persistent metadata | At most one elected leader per term in test scenarios |
| 8 | Replicated log, majority commit, apply | Committed writes survive leader failure |
| 9 | Partition/rejoin tests, optional snapshots | Minority cannot commit; followers catch up |
| 10 | Benchmark, documentation and release | Publish guarantees and known limitations |

### Testing and benchmarking
Test partial writes, corrupt records, restart during flush/compaction, duplicate keys, deletes, TTL, concurrent readers/writers and disk errors. For Raft test split votes, stale terms, conflicting logs, partitions, duplicate RPCs and restart. Use deterministic simulation where practical; passing tests is not a formal proof of consensus correctness. Benchmark read-heavy, write-heavy and mixed workloads; report ops/sec, latency percentiles, memory, disk amplification, compaction stalls and recovery time. Compare with a simple baseline, not unsupported claims of outperforming production databases.

### Interview preparation
Explain LSM vs B-tree, WAL vs replication log, fsync, page cache, sparse indexes, Bloom filter sizing, compaction, tombstones, Java NIO, ByteBuffer, locks, Java memory model, CAP, quorum and Raft safety. Be clear about what was implemented versus studied.

### References
- https://github.com/google/leveldb
- https://github.com/apache/cassandra
- https://raft.github.io/
- https://pdos.csail.mit.edu/6.824/
- https://15445.courses.cs.cmu.edu/

## 4. PulseStream — Real-time event analytics platform (optional)

### Objective and scope
Build a streaming pipeline for synthetic application telemetry. Support ingestion, event-time aggregation, anomaly alerts, historical replay and an analytics dashboard. Use a deterministic event generator; avoid claiming real production traffic.

### Architecture

```mermaid
flowchart TD
 G[Event generator / applications] --> A[Spring Boot ingestion API]
 A --> K[Kafka raw events]
 K --> F[Apache Flink]
 F --> C[(ClickHouse aggregates)]
 F --> L[Kafka alerts]
 F --> Q[Late / invalid event topics]
 K --> O[S3-compatible raw archive]
 C --> API[Query API]
 API --> UI[React dashboard]
 L --> AL[Alert consumer]
```

### Stack
Java 21 for services (verify Flink runtime compatibility and use its supported JDK if needed), Spring Boot, Kafka, Apache Flink, ClickHouse, Avro and compatible schema registry, S3/MinIO, React/TypeScript, Docker Compose, Prometheus/Grafana, JUnit, Testcontainers, GitHub Actions. Airflow and Kubernetes optional.

### Repository layout

```text
pulsestream/
  event-schema/
  event-generator/
  ingestion-api/
  stream-jobs/
  archive-consumer/
  analytics-api/
  alert-consumer/
  dashboard/
  integration-tests/
  benchmarks/
  infrastructure/
  docs/
  pom.xml
```

### Data and API design
Event fields: eventId, tenantId, sourceId, eventType, eventTime, ingestTime, schemaVersion, numeric metrics and attributes. Validate schema, size and timestamps; partition by tenant/source where appropriate. Use raw event, late event, invalid event and alert topics. API: POST /events (batch optional), GET /metrics?from=&to=&source=, GET /alerts. Return accepted only after the defined Kafka acknowledgement boundary.

ClickHouse aggregate rows: tenant, source, metric, window start/end, count, sum, error count, revision or deterministic result ID. Define deduplication/upsert query semantics explicitly; ClickHouse background merges alone do not guarantee immediate uniqueness. Archive raw events in partitioned object storage with replay manifests.

### Processing semantics
- Event time versus processing time; configurable watermarks and idle partitions.
- Tumbling/sliding windows; optional session windows. Route excessively late events to a side output or implement documented corrections.
- Keyed state and bounded event-ID deduplication with a documented TTL horizon.
- Checkpointing and restart recovery; use durable checkpoint storage. End-to-end exactly-once depends on source, sink and transaction semantics; use idempotent result handling rather than assuming Flink checkpoints guarantee ClickHouse exactly-once.
- Anomaly detection: threshold or rolling baseline, minimum sample count, cooldown and deterministic alert ID.
- Replay/backfill: separate consumer group or job, isolated output or versioned results, no duplicate live alerts.
- Schema evolution: backward-compatible additions with defaults; reject incompatible changes.

### Implementation milestones
| Week | Work | Acceptance criteria |
|---|---|---|
| 1 | Generator, schema, ingestion, Kafka | Valid events accepted; invalid events rejected; reproducible dataset |
| 2 | Flink keyed aggregation, watermarks, windows | Out-of-order fixtures produce expected window results |
| 3 | ClickHouse, query API, dashboard | Aggregates match offline reference calculation |
| 4 | Checkpoints, recovery, deduplication, alerts | Restart and duplicate tests pass; late-event policy verified |
| 5 | Archive, replay, schema evolution | Backfill produces correct results without duplicate alerts |
| 6 | Load tests, observability, documentation | Reproducible benchmark and deployment instructions |

### Tests and benchmarks
Use deterministic fixtures for event order, duplicates, late arrivals, empty windows and schema changes. Kill Flink tasks and restart from checkpoints; simulate sink outage, Kafka lag and replay. Target a 10-million-event synthetic benchmark if hardware permits. Report sustained events/sec, p95/p99 end-to-end latency, consumer lag, checkpoint duration, state size, recovery time, dropped/late events and correctness versus offline results. Document resource constraints.

### Interview preparation
Explain partitions, offsets, event time, watermarks, stateful processing, checkpoint barriers, delivery guarantees, columnar databases, schema evolution, backpressure, replay and batch versus stream trade-offs.

### References
- https://flink.apache.org/
- https://kafka.apache.org/documentation/
- https://clickhouse.com/docs/
- https://avro.apache.org/

## 5. Shared engineering standards

- [ ] Architecture diagram and design document with alternatives and trade-offs
- [ ] Reproducible local setup, pinned dependencies, example configuration and no committed secrets
- [ ] Unit, integration, concurrency and failure-injection tests appropriate to the project
- [ ] CI build and test workflow; dependency/security checks
- [ ] Structured logs, useful metrics and documented failure behavior
- [ ] Benchmark scripts, raw results, hardware and workload description
- [ ] README with quick start, demo, limitations and roadmap
- [ ] Release tag and short demo showing a meaningful failure/recovery scenario
- [ ] Every resume claim supported by code or measured evidence

Use synthetic data only. Run locally with Docker Compose first; avoid unnecessary cloud costs. Introduce Kubernetes only after the system works and you can explain its purpose. Use AI for explanation and review, not unexamined code generation.

## 6. Six-month preparation roadmap

| Month | Project | Parallel interview study |
|---|---|---|
| 1 | FlowForge core and persistence | Arrays, hashing, linked lists, stacks, Java concurrency |
| 2 | FlowForge distributed reliability and release | Trees, heaps, graphs, Kafka, SQL |
| 3 | StrataDB single-node storage | DBMS, OS, networking, recursion and DP |
| 4 | StrataDB replication if ready | LLD/HLD, consensus, timed coding |
| 5 | Open-source contribution or PulseStream | Mock interviews, targeted applications |
| 6 | Polish portfolio and apply | Interview revision and weak areas |

Daily three-hour split: 90 minutes DSA in C++, 60 minutes project development, 30 minutes system design/CS fundamentals. At two hours, use 60/40/20 minutes. Start applications after the first credible release; do not wait for all projects. If behind schedule, drop optional PulseStream or Raft rather than sacrificing correctness or interview practice.

## 7. Resume and interview deliverables

Keep professional experience above projects. List only skills you can defend. Java is the primary engineering language; C++ is for algorithmic coding. Example bullets below are templates, not claims:

**FlowForge**
- Implemented DAG-based workflow scheduling, distributed workers and durable execution using Java, Kafka and PostgreSQL.
- Validated recovery and idempotent task processing through fault-injection tests; measured [actual throughput] and [actual p99 latency].

**StrataDB**
- Built a persistent Java key-value engine with WAL, SSTables, Bloom filters and compaction.
- Measured [actual throughput] and recovery behavior across mixed workloads; add replication only if completed and tested.

**PulseStream**
- Implemented event-time analytics with Kafka, Flink and ClickHouse, handling late events and replay.
- Processed [actual event count] at [actual throughput], validating aggregate correctness against offline results.

Optional open-source targets: Testcontainers, Resilience4j, Spring Boot, Kafka or Flink. Prefer a meaningful reproduced bug, failing test and fix over superficial contributions.

## 8. Start today

Create FlowForge's repository and core Maven module. Write the workflow/task models and graph validation tests before installing Kafka or building a UI. The first milestone is a local executor that correctly handles the diamond-shaped dependency graph above. Then add durability and distribution incrementally.
