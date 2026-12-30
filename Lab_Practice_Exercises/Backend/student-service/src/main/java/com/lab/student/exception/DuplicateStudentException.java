package com.lab.student.exception;
/** Custom exception: duplicate problem. Handled centrally by GlobalExceptionHandler. */
public class DuplicateStudentException extends RuntimeException { public DuplicateStudentException(String m){super(m);} }
