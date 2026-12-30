package com.lab.student.exception;
import org.springframework.http.*;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime; import java.util.*;
/** @ControllerAdvice: one place converts exceptions into clean JSON error responses. */
@RestControllerAdvice
public class GlobalExceptionHandler {
 private ResponseEntity<Map<String,Object>> body(HttpStatus s,String msg){
   Map<String,Object> m=new LinkedHashMap<>(); m.put("timestamp",LocalDateTime.now().toString());
   m.put("status",s.value()); m.put("error",s.getReasonPhrase()); m.put("message",msg);
   return ResponseEntity.status(s).body(m); }
 @ExceptionHandler(StudentNotFoundException.class)
 public ResponseEntity<Map<String,Object>> notFound(StudentNotFoundException e){return body(HttpStatus.NOT_FOUND,e.getMessage());}
 @ExceptionHandler(DuplicateStudentException.class)
 public ResponseEntity<Map<String,Object>> duplicate(DuplicateStudentException e){return body(HttpStatus.CONFLICT,e.getMessage());}
 @ExceptionHandler(InvalidMarksException.class)
 public ResponseEntity<Map<String,Object>> invalidMarks(InvalidMarksException e){return body(HttpStatus.BAD_REQUEST,e.getMessage());}
 @ExceptionHandler(MethodArgumentNotValidException.class)
 public ResponseEntity<Map<String,Object>> validation(MethodArgumentNotValidException e){
   Map<String,String> errors=new LinkedHashMap<>();
   for(FieldError f:e.getBindingResult().getFieldErrors()) errors.put(f.getField(),f.getDefaultMessage());
   Map<String,Object> m=new LinkedHashMap<>(); m.put("timestamp",LocalDateTime.now().toString());
   m.put("status",400); m.put("error","Validation Failed"); m.put("fieldErrors",errors);
   return ResponseEntity.badRequest().body(m); }
 @ExceptionHandler(Exception.class)
 public ResponseEntity<Map<String,Object>> generic(Exception e){return body(HttpStatus.INTERNAL_SERVER_ERROR,e.getMessage());}
}
