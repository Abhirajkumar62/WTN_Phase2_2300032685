/**
 * Exercise 05 - Interfaces
 * Covers: Person and StudentRecord interfaces, optional/readonly
 * properties, interface extension, and a class implementing an interface.
 */

// Basic interface
export interface Person {
  readonly id: number; // cannot be changed after creation
  name: string;
  age: number;
  email?: string; // optional property
  introduce(): string; // method signature
}

// Interface extending another interface
export interface StudentRecord extends Person {
  rollNo: number;
  course: string;
  marks: number[];
  getAverage(): number;
}

// Object literal that satisfies StudentRecord
export const sampleRecord: StudentRecord = {
  id: 1,
  name: "Rahul Verma",
  age: 20,
  email: "rahul@example.com",
  rollNo: 102,
  course: "B.Tech CSE",
  marks: [78, 84, 90],
  introduce(): string {
    return `Hi, I am ${this.name}, age ${this.age}.`;
  },
  getAverage(): number {
    return this.marks.reduce((acc, m) => acc + m, 0) / this.marks.length;
  },
};

// Class implementing the Person interface
export class Teacher implements Person {
  public readonly id: number;
  public name: string;
  public age: number;
  public subject: string;

  constructor(id: number, name: string, age: number, subject: string) {
    this.id = id;
    this.name = name;
    this.age = age;
    this.subject = subject;
  }

  public introduce(): string {
    return `Hi, I am ${this.name}, age ${this.age}, and I teach ${this.subject}.`;
  }
}

// Function accepting any Person (works for records and classes alike)
export function printPerson(person: Person): void {
  console.log(person.introduce());
  console.log(`  ID: ${person.id}, Email: ${person.email ?? "not provided"}`);
}

export function demoInterfaces(): void {
  console.log("StudentRecord object:");
  printPerson(sampleRecord);
  console.log(
    `  Roll: ${sampleRecord.rollNo}, Course: ${sampleRecord.course}, ` +
      `Average: ${sampleRecord.getAverage().toFixed(2)}`
  );

  console.log("Teacher class implementing Person:");
  const teacher = new Teacher(10, "Dr. Sharma", 45, "TypeScript");
  printPerson(teacher);
}
