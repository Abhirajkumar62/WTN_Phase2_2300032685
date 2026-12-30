# Lab Practice Exercises — Backend (WTN JAVA FS Phase 2)

Spring Boot 3.3.5 · Java 17 · Spring Cloud 2023.0.3 · MySQL 8 · Maven multi-module.
Every hands-on lab topic is implemented as real, runnable code (not just notes).

## Architecture
```mermaid
flowchart LR
    Client --> GW[API Gateway :8080]
    GW --> SS[student-service :8081]
    GW --> CS[course-service :8082]
    GW --> MS[marks-service :8083]
    SS -->|Feign + LoadBalancer| CS
    SS -->|Kafka student-events| MS
    SS --> DB1[(studentdb)]; CS --> DB2[(coursedb)]; MS --> DB3[(marksdb)]
    SS -.-> EU[Eureka :8761]; CS -.-> EU; MS -.-> EU; GW -.-> EU
```

## Exercise map — where each topic is implemented
| Lab topic | Where |
|---|---|
| Spring REST Student CRUD | `student-service/.../controller/StudentController.java` (GET/POST/PUT/DELETE `/students`, `/students/{id}`) |
| Spring Data JPA + MySQL | `entity/Student.java`, `repository/StudentRepository.java` (JpaRepository), studentdb in `application.properties` |
| Derived queries | `findByDepartment`, `findByStudentName`, `findByMarksGreaterThan` (+ search containing-ignore-case) |
| Pagination + sorting | `GET /students/page?page&size&sortBy=studentName\|marks\|department&direction` |
| Relationships | Student–Address `@OneToOne`, Department–Students `@OneToMany`, Student–Course `@ManyToMany` (entities package) |
| Custom JPQL | `findTopStudents`, `departmentStats` (GROUP BY), `averageMarksByDepartment`, native query |
| Custom exceptions + @ControllerAdvice | `exception/` StudentNotFound / DuplicateStudent / InvalidMarks + GlobalExceptionHandler |
| Validation | `dto/StudentRequest.java` (@Valid, @NotBlank name, @Email, marks 0–100) |
| JUnit + Mockito | `student-service/src/test/.../StudentServiceTest.java` (@Mock/@InjectMocks/when/verify) |
| MockMvc tests | `StudentControllerTest.java` (@WebMvcTest, status + JSON assertions) |
| Springdoc OpenAPI / Swagger | @Operation/@ApiResponse on controllers; UI at `/swagger-ui.html` per service |
| Monolith vs microservices | `docs/monolith-vs-microservices.md` (table + mermaid + dependencies) |
| Microservices + separate DBs | student 8081/studentdb, course 8082/coursedb, marks 8083/marksdb |
| Eureka discovery | `eureka-server` :8761, all services register |
| OpenFeign + LoadBalancer | `client/CourseClient.java`, used by `GET /students/{id}/available-courses` |
| Spring Cloud Gateway | `api-gateway` :8080 routes `/api/students/**` `/api/courses/**` `/api/marks/**` via `lb://` |
| Resilience4J circuit breaker | `@CircuitBreaker` + fallback; config + states in `docs/circuit-breaker-and-kafka.md` |
| Kafka producer/consumer | topic `student-events`: producer in student-service, `@KafkaListener` consumer in marks-service |
| GenAI exercises | `docs/genai-exercises.md` (REST test cases, debugging, SQL, code review) |
| Mini-project (integrated) | This whole multi-module build + Postman collection + `database/schema.sql` |

## Run order
Prerequisites: JDK 17, Maven, MySQL 8 running. Set your MySQL password:
```powershell
$env:DB_USER="root"; $env:DB_PASSWORD="your_mysql_password"
```
Databases (`studentdb`, `coursedb`, `marksdb`) are created automatically; sample data is
seeded on first start. Optional SQL script: `database/schema.sql`.

```powershell
mvn -DskipTests package
java -jar eureka-server/target/eureka-server-1.0.0.jar
java -jar student-service/target/student-service-1.0.0.jar
java -jar course-service/target/course-service-1.0.0.jar
java -jar marks-service/target/marks-service-1.0.0.jar
java -jar api-gateway/target/api-gateway-1.0.0.jar
```
(Each `java -jar` in its own terminal. Kafka optional: `docker run -p 9092:9092 apache/kafka:3.8.0`,
or set `lab.kafka.enabled=false`.)

## URLs
- Eureka dashboard: http://localhost:8761
- Gateway: http://localhost:8080/api/students · /api/courses · /api/marks
- Direct: http://localhost:8081/students · http://localhost:8082/courses · http://localhost:8083/marks
- Swagger UI: http://localhost:8081/swagger-ui.html (also 8082, 8083)
- OpenAPI JSON: http://localhost:8081/v3/api-docs
- Circuit breaker health: http://localhost:8081/actuator/health
- Kafka events received: http://localhost:8083/marks/events

## Test
```powershell
mvn test -pl student-service
```
Mockito service tests + MockMvc tests run without MySQL/Eureka/Kafka.
Postman: import `postman/WTN-Lab-Backend.postman_collection.json`.
