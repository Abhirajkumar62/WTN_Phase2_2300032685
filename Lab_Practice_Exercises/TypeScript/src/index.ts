/**
 * Main entry point - runs all TypeScript lab exercise demos.
 */
import { demoFundamentals } from "./01-fundamentals";
import { demoArraysAndFunctions } from "./02-arrays-functions";
import { demoStudentClass } from "./03-student-class";
import { demoInheritance } from "./04-inheritance";
import { demoInterfaces } from "./05-interfaces";
import { demoStudentArray } from "./06-student-array";

function heading(title: string): void {
  console.log("\n========================================");
  console.log(title);
  console.log("========================================");
}

heading("Exercise 01: Fundamentals (variables, data types, conditions, loops)");
demoFundamentals();

heading("Exercise 02: Arrays & Functions");
demoArraysAndFunctions();

heading("Exercise 03: Student Class");
demoStudentClass();

heading("Exercise 04: Inheritance (GraduateStudent extends Student)");
demoInheritance();

heading("Exercise 05: Interfaces (Person / StudentRecord)");
demoInterfaces();

heading("Exercise 06: Array of Student Objects");
demoStudentArray();

console.log("\nAll TypeScript lab exercises completed successfully.");
