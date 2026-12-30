/**
 * Exercise 02 - Arrays & Functions
 * Covers: typed arrays, array methods, and functions
 * (named, arrow, optional/default parameters, rest parameters).
 */

// Named function with typed parameters and return type
export function add(a: number, b: number): number {
  return a + b;
}

// Arrow function
export const multiply = (a: number, b: number): number => a * b;

// Default parameter
export function greet(name: string, greeting: string = "Hello"): string {
  return `${greeting}, ${name}!`;
}

// Optional parameter
export function formatStudent(name: string, rollNo?: number): string {
  return rollNo !== undefined ? `${name} (Roll: ${rollNo})` : name;
}

// Rest parameters
export function sumAll(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

export function calculateAverage(marks: number[]): number {
  if (marks.length === 0) return 0;
  return sumAll(...marks) / marks.length;
}

export function demoArraysAndFunctions(): void {
  // --- Arrays ---
  const marks: number[] = [85, 92, 78, 95, 88];
  const names: Array<string> = ["Ananya", "Rahul", "Sneha", "Vikram"];

  console.log(`Marks: [${marks.join(", ")}]`);
  console.log(`Names: [${names.join(", ")}]`);

  marks.push(90); // add at end
  console.log(`After push(90): [${marks.join(", ")}]`);
  const removed: number | undefined = marks.pop(); // remove from end
  console.log(`Popped: ${removed}, marks now: [${marks.join(", ")}]`);

  // Array methods: map, filter, reduce, find, includes
  const doubled: number[] = marks.map((m) => m * 2);
  console.log(`Doubled (map): [${doubled.join(", ")}]`);

  const above85: number[] = marks.filter((m) => m > 85);
  console.log(`Above 85 (filter): [${above85.join(", ")}]`);

  const total: number = marks.reduce((acc, m) => acc + m, 0);
  console.log(`Total (reduce): ${total}`);

  const firstAbove90: number | undefined = marks.find((m) => m > 90);
  console.log(`First mark above 90 (find): ${firstAbove90}`);
  console.log(`Includes 92? ${marks.includes(92)}`);
  console.log(`Sorted marks: [${[...marks].sort((a, b) => a - b).join(", ")}]`);

  // --- Functions ---
  console.log(`add(10, 20) = ${add(10, 20)}`);
  console.log(`multiply(6, 7) = ${multiply(6, 7)}`);
  console.log(greet("Abhiraj"));
  console.log(greet("Abhiraj", "Welcome"));
  console.log(formatStudent("Ananya", 101));
  console.log(formatStudent("Rahul"));
  console.log(`sumAll(1, 2, 3, 4) = ${sumAll(1, 2, 3, 4)}`);
  console.log(`Average of marks = ${calculateAverage(marks).toFixed(2)}`);
}
