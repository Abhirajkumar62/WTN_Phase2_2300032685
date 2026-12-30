package com.lab.student.exception;
/** Custom exception: marks problem. Handled centrally by GlobalExceptionHandler. */
public class InvalidMarksException extends RuntimeException { public InvalidMarksException(String m){super(m);} }
