/**
 * Exercise 01 - Fundamentals
 * Covers: variables (let/const), data types, conditions, and loops.
 */
export function demoFundamentals(): void {
  // --- Variables & data types ---
  const collegeName: string = "KL University"; // string, cannot be reassigned
  let studentName: string = "Abhiraj"; // string, can be reassigned
  const age: number = 21; // number
  const cgpa: number = 8.75; // number (decimal)
  const isEnrolled: boolean = true; // boolean
  const subjects: string[] = ["TypeScript", "Java", "DBMS"]; // array type
  const marks: [string, number] = ["TypeScript", 92]; // tuple
  enum Grade {
    A = "A",
    B = "B",
    C = "C",
  }
  const getCurrentGrade = (): Grade => Grade.A;
  const currentGrade: Grade = getCurrentGrade(); // enum
  let nickname: string | null = null; // union type with null
  nickname = "Abhi";
  const anything: unknown = "checked before use"; // unknown (safer than any)

  console.log(`College: ${collegeName}`);
  console.log(`Student: ${studentName} (${nickname}), Age: ${age}`);
  console.log(`CGPA: ${cgpa}, Enrolled: ${isEnrolled}, Grade: ${currentGrade}`);
  console.log(`Subjects: ${subjects.join(", ")}`);
  console.log(`Best subject tuple: ${marks[0]} = ${marks[1]}`);
  if (typeof anything === "string") {
    console.log(`Unknown value (type-checked): ${anything}`);
  }
  studentName = "Abhiraj Kumar"; // let allows reassignment
  console.log(`Updated name: ${studentName}`);

  // --- Conditions: if / else if / else ---
  let result: string;
  if (cgpa >= 9) {
    result = "Outstanding";
  } else if (cgpa >= 8) {
    result = "Excellent";
  } else if (cgpa >= 6) {
    result = "Good";
  } else {
    result = "Needs improvement";
  }
  console.log(`Result for CGPA ${cgpa}: ${result}`);

  // --- Conditions: switch ---
  let gradeMessage: string;
  switch (currentGrade) {
    case Grade.A:
      gradeMessage = "First class";
      break;
    case Grade.B:
      gradeMessage = "Second class";
      break;
    default:
      gradeMessage = "Pass";
  }
  console.log(`Grade ${currentGrade} means: ${gradeMessage}`);

  // --- Conditions: ternary operator ---
  const status: string = isEnrolled ? "Active student" : "Not enrolled";
  console.log(`Status: ${status}`);

  // --- Loops: for ---
  console.log("For loop (1 to 5):");
  for (let i = 1; i <= 5; i++) {
    console.log(`  ${i}`);
  }

  // --- Loops: while ---
  console.log("While loop (countdown from 3):");
  let count = 3;
  while (count > 0) {
    console.log(`  ${count}`);
    count--;
  }

  // --- Loops: for...of (values) and for...in (indexes) ---
  console.log("for...of over subjects:");
  for (const subject of subjects) {
    console.log(`  - ${subject}`);
  }
  console.log("for...in over subjects (indexes):");
  for (const index in subjects) {
    console.log(`  [${index}] ${subjects[index]}`);
  }
}
