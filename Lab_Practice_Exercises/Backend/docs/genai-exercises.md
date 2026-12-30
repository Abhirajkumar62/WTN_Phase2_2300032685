# GenAI-Assisted Exercises (sample outputs, verified against this codebase)

## 1. Sample REST test cases for Student API
| # | Case | Request | Expected |
|---|---|---|---|
| 1 | Create valid student | POST /students {name,email,CSE,92} | 201 + id |
| 2 | Duplicate email | POST same email again | 409 DuplicateStudent |
| 3 | Invalid email | POST email="abc" | 400 fieldErrors.email |
| 4 | Marks > 100 | POST marks=150 | 400 fieldErrors.marks |
| 5 | Empty name | POST studentName="" | 400 fieldErrors.studentName |
| 6 | Get existing | GET /students/1 | 200 |
| 7 | Get missing | GET /students/9999 | 404 StudentNotFound |
| 8 | Update | PUT /students/1 marks=95 | 200 marks=95 |
| 9 | Delete | DELETE /students/1 | 204, then GET -> 404 |
| 10 | Filter | GET /students/department/CSE | only CSE students |
| 11 | Pagination | GET /students/page?page=0&size=2&sortBy=marks&direction=desc | 2 items, highest first |
| 12 | Circuit breaker | stop course-service, GET /students/1/available-courses x3 | fallback response |

## 2. Exception explanation + debugging
`StudentNotFoundException` is a custom RuntimeException thrown by StudentService when
`findById` is empty. `@ControllerAdvice` (GlobalExceptionHandler) catches it and returns
HTTP 404 JSON instead of a stack trace. Debugging steps: check the id exists
(`SELECT * FROM student;`), read the `message` field in the response, check service logs
for the SQL Hibernate printed (`spring.jpa.show-sql=true`), and confirm the request hit
the right service/port (gateway 8080 vs direct 8081).

## 3. Sample SQL queries (verified against schema in database/schema.sql)
```sql
SELECT * FROM student WHERE department='CSE';
SELECT * FROM student WHERE marks > 80 ORDER BY marks DESC;
SELECT department, COUNT(*) AS total, AVG(marks) AS avg_marks FROM student GROUP BY department;
SELECT s.student_name, c.name AS course FROM student s
  JOIN student_course sc ON sc.student_id=s.id JOIN course c ON c.id=sc.course_id;
SELECT * FROM student WHERE email='abhiraj@example.com';
UPDATE student SET marks=95 WHERE id=1;
DELETE FROM student WHERE id=4;
```

## 4. Service code review - improvements applied
- DTO + Bean Validation at the boundary instead of trusting entity input.
- Custom exceptions + one global handler instead of try/catch in every controller.
- Duplicate-email check before save + unique column as the final guard.
- Kafka publish failure is logged, never fails registration (eventual consistency).
- Circuit breaker fallback so a down course-service cannot cascade.
- Constructor injection everywhere (testable with Mockito @InjectMocks).
- Secrets via environment variables (DB_USER/DB_PASSWORD), not hard-coded.
