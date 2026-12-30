package com.lab.marks.exception;
import org.springframework.http.*; import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*; import java.util.*;
@RestControllerAdvice
public class GlobalExceptionHandler{
 @ExceptionHandler(NoSuchElementException.class)
 ResponseEntity<Map<String,Object>> nf(NoSuchElementException e){return ResponseEntity.status(404).body(Map.of("status",404,"message",e.getMessage()));}
 @ExceptionHandler(MethodArgumentNotValidException.class)
 ResponseEntity<Map<String,Object>> val(MethodArgumentNotValidException e){
  Map<String,String> f=new LinkedHashMap<>(); e.getBindingResult().getFieldErrors().forEach(x->f.put(x.getField(),x.getDefaultMessage()));
  return ResponseEntity.badRequest().body(Map.of("status",400,"fieldErrors",f));}
}
