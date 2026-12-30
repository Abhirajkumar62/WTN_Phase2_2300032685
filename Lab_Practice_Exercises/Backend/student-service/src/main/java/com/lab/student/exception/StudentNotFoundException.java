package com.lab.student.exception;
/** Custom exception: student id problem. Handled centrally by GlobalExceptionHandler. */
public class StudentNotFoundException extends RuntimeException { public StudentNotFoundException(String m){super(m);} }
