package com.lab.student.controller;
import com.lab.student.client.CourseClient;
import com.lab.student.dto.StudentRequest;
import com.lab.student.entity.Student;
import com.lab.student.service.StudentService;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.media.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
/** REST API for students. Documented with Springdoc OpenAPI -> Swagger UI at /swagger-ui.html */
@RestController @RequestMapping("/students")
@Tag(name="Student API",description="CRUD, search, pagination and reporting for students")
public class StudentController {
 private final StudentService service; private final CourseClient courseClient;
 public StudentController(StudentService s,CourseClient c){service=s;courseClient=c;}

 @Operation(summary="Get all students",description="Returns every student stored in studentdb")
 @ApiResponse(responseCode="200",description="List of students",
   content=@Content(array=@ArraySchema(schema=@Schema(implementation=Student.class))))
 @GetMapping public List<Student> getAll(){return service.getAllStudents();}

 @Operation(summary="Get student by id")
 @ApiResponses({@ApiResponse(responseCode="200",description="Student found"),
                @ApiResponse(responseCode="404",description="Student not found")})
 @GetMapping("/{id}") public Student getById(
   @Parameter(description="Student id",example="1") @PathVariable Long id){return service.getStudentById(id);}

 @Operation(summary="Create a student",description="Validates input, rejects duplicate email, publishes Kafka student-events")
 @ApiResponses({@ApiResponse(responseCode="201",description="Student created"),
                @ApiResponse(responseCode="400",description="Validation failed / invalid marks"),
                @ApiResponse(responseCode="409",description="Duplicate email")})
 @PostMapping public ResponseEntity<Student> create(@Valid @RequestBody StudentRequest req){
   return ResponseEntity.status(HttpStatus.CREATED).body(service.createStudent(req));}

 @Operation(summary="Update a student")
 @PutMapping("/{id}") public Student update(@PathVariable Long id,@Valid @RequestBody StudentRequest req){
   return service.updateStudent(id,req);}

 @Operation(summary="Delete a student")
 @ApiResponses({@ApiResponse(responseCode="204",description="Deleted"),
                @ApiResponse(responseCode="404",description="Student not found")})
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id){
   service.deleteStudent(id); return ResponseEntity.noContent().build();}

 @Operation(summary="Students by department (derived query findByDepartment)")
 @GetMapping("/department/{department}") public List<Student> byDept(@PathVariable String department){
   return service.getByDepartment(department);}

 @Operation(summary="Students by exact name (findByStudentName)")
 @GetMapping("/name/{name}") public List<Student> byName(@PathVariable String name){return service.getByName(name);}

 @Operation(summary="Search students by name keyword (containing, ignore case)")
 @GetMapping("/search") public List<Student> search(@RequestParam String keyword){return service.searchByName(keyword);}

 @Operation(summary="Students with marks greater than given value (findByMarksGreaterThan)")
 @GetMapping("/marks/{marks}") public List<Student> byMarks(@PathVariable int marks){
   return service.getByMarksGreaterThan(marks);}

 @Operation(summary="Top students via custom JPQL (marks >= min, sorted desc)")
 @GetMapping("/top") public List<Student> top(@RequestParam(defaultValue="75") int minMarks){
   return service.getTopStudents(minMarks);}

 @Operation(summary="Paginated + sorted students",description="sortBy: studentName | marks | department; direction: asc | desc")
 @GetMapping("/page") public Page<Student> page(
   @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="5") int size,
   @RequestParam(defaultValue="studentName") String sortBy,@RequestParam(defaultValue="asc") String direction){
   return service.getStudentsPaged(page,size,sortBy,direction);}

 @Operation(summary="Department statistics via JPQL GROUP BY (count + average marks)")
 @GetMapping("/stats/departments") public List<Map<String,Object>> stats(){return service.departmentStats();}

 /** Service-to-service call via OpenFeign + LoadBalancer, protected by Resilience4J.
  *  If course-service is down / slow, circuit opens and fallbackCourses() responds. */
 @Operation(summary="Courses from course-service (Feign + LoadBalancer + Circuit Breaker)")
 @GetMapping("/{id}/available-courses")
 @CircuitBreaker(name="courseService",fallbackMethod="fallbackCourses")
 public Map<String,Object> availableCourses(@PathVariable Long id){
   Student s=service.getStudentById(id);
   return Map.of("student",s.getStudentName(),"source","course-service (live)",
                 "courses",courseClient.getAllCourses()); }
 public Map<String,Object> fallbackCourses(Long id,Throwable t){
   return Map.of("studentId",id,"source","fallback (course-service unavailable)",
     "courses",List.of(Map.of("name","Course catalogue temporarily unavailable, please retry later")),
     "reason",String.valueOf(t.getMessage())); }
}
