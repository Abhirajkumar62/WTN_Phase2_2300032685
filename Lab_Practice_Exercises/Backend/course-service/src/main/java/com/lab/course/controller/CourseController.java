package com.lab.course.controller;
import com.lab.course.entity.Course; import com.lab.course.service.CourseService;
import io.swagger.v3.oas.annotations.*; import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/courses") @Tag(name="Course API",description="Course catalogue CRUD")
public class CourseController{
 private final CourseService service; public CourseController(CourseService s){service=s;}
 @Operation(summary="Get all courses") @GetMapping public List<Course> all(){return service.getAll();}
 @Operation(summary="Get course by id") @GetMapping("/{id}") public Course byId(@PathVariable Long id){return service.getById(id);}
 @Operation(summary="Create course") @PostMapping public ResponseEntity<Course> create(@Valid @RequestBody Course c){return ResponseEntity.status(201).body(service.create(c));}
 @Operation(summary="Update course") @PutMapping("/{id}") public Course update(@PathVariable Long id,@Valid @RequestBody Course c){return service.update(id,c);}
 @Operation(summary="Delete course") @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id){service.delete(id);return ResponseEntity.noContent().build();}
 @Operation(summary="Courses by department") @GetMapping("/department/{department}") public List<Course> byDept(@PathVariable String department){return service.byDepartment(department);}
}
