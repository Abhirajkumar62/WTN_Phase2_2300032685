# Resilience4J Circuit Breaker + Kafka Workflow

## Circuit breaker (student-service -> course-service)
Configured in `student-service/src/main/resources/application.properties`:
sliding window 5 calls, minimum 3 calls, failure-rate threshold 50%,
wait 10s in OPEN state, 2 trial calls in HALF-OPEN.

States:
- **CLOSED** (normal): calls pass through; failures are counted in the sliding window.
- **OPEN**: failure rate crossed 50% -> calls are short-circuited immediately and
  `fallbackCourses()` in StudentController returns a friendly fallback response
  instead of waiting for timeouts.
- **HALF-OPEN**: after 10s, a few trial calls are allowed. If they succeed the breaker
  closes; if they fail it opens again.

Try it: stop course-service, then call `GET /students/1/available-courses` 3+ times.
Responses switch to `"source":"fallback (course-service unavailable)"`.
Health: `GET http://localhost:8081/actuator/health` shows circuit breaker state.

## Kafka workflow (student-events)
1. Student registers: `POST /students` (student-service saves to studentdb).
2. `StudentEventProducer` publishes JSON to topic **student-events** (localhost:9092).
3. `StudentEventConsumer` in marks-service (`@KafkaListener`, group `marks-service-group`)
   receives it, logs it and stores an audit row in `student_event_log`.
4. Verify: `GET http://localhost:8083/marks/events`.

Start Kafka locally (Docker): `docker run -p 9092:9092 apache/kafka:3.8.0`
Without a broker the apps still start; set `lab.kafka.enabled=false` to disable cleanly.
