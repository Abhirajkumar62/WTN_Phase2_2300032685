/**
 * Exercise 06 - Array of Student Objects
 * Covers: creating an array of Student (and GraduateStudent) objects,
 * displaying them, and processing them with loops and array methods.
 */
import { Student } from "./03-student-class";
import { GraduateStudent } from "./04-inheritance";

export function demoStudentArray(): void {
  // Array of Student objects (GraduateStudent works too, via inheritance)
  const students: Student[] = [
    new Student("Abhiraj", 101, "B.Tech CSE", [85, 92, 88, 95]),
    new Student("Ananya", 102, "B.Tech CSE", [91, 89, 94, 90]),
    new Student("Rahul Verma", 103, "B.Tech ECE", [72, 68, 75, 70]),
    new GraduateStudent(
      "Sneha Reddy",
      201,
      "M.Tech CSE",
      [91, 94, 89, 96],
      "Machine Learning for Healthcare",
      "Dr. Sharma"
    ),
  ];

  console.log(`Total students: ${students.length}`);
  console.log("All students:");
  for (const student of students) {
    console.log(`  ${student.display()}`);
  }

  // Find the topper (highest average)
  const topper = students.reduce((best, s) =>
    s.getAverage() > best.getAverage() ? s : best
  );
  console.log(`Topper: ${topper.name} with average ${topper.getAverage().toFixed(2)}`);

  // Filter students with grade A or B
  const highAchievers = students.filter(
    (s) => s.getGrade() === "A" || s.getGrade() === "B"
  );
  console.log(
    `High achievers (grade A/B): ${highAchievers.map((s) => s.name).join(", ")}`
  );

  // Class average using map + reduce
  const classAverage =
    students.map((s) => s.getAverage()).reduce((acc, avg) => acc + avg, 0) /
    students.length;
  console.log(`Class average: ${classAverage.toFixed(2)}`);
}
