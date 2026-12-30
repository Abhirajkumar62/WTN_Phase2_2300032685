package com.lab.marks.controller;
import com.lab.marks.entity.*; import com.lab.marks.repository.StudentEventLogRepository;
import com.lab.marks.service.MarksService;
import io.swagger.v3.oas.annotations.*; import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/marks") @Tag(name="Marks API",description="Marks CRUD and per-student summary")
public class MarksController{
 private final MarksService service; private final StudentEventLogRepository events;
 public MarksController(MarksService s,StudentEventLogRepository e){service=s;events=e;}
 @Operation(summary="Get all marks records") @GetMapping public List<MarksRecord> all(){return service.getAll();}
 @Operation(summary="Get marks record by id") @GetMapping("/{id}") public MarksRecord byId(@PathVariable Long id){return service.getById(id);}
 @Operation(summary="Create marks record") @PostMapping public ResponseEntity<MarksRecord> create(@Valid @RequestBody MarksRecord m){return ResponseEntity.status(201).body(service.create(m));}
 @Operation(summary="Update marks record") @PutMapping("/{id}") public MarksRecord update(@PathVariable Long id,@Valid @RequestBody MarksRecord m){return service.update(id,m);}
 @Operation(summary="Delete marks record") @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id){service.delete(id);return ResponseEntity.noContent().build();}
 @Operation(summary="Marks of one student") @GetMapping("/student/{studentId}") public List<MarksRecord> byStudent(@PathVariable Long studentId){return service.byStudent(studentId);}
 @Operation(summary="Average marks summary of one student") @GetMapping("/student/{studentId}/summary") public Map<String,Object> summary(@PathVariable Long studentId){return service.summary(studentId);}
 @Operation(summary="Kafka student-events received by this service") @GetMapping("/events") public List<StudentEventLog> events(){return events.findAll();}
}
