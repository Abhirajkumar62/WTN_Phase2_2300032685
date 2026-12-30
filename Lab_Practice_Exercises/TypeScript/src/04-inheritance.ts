/**
 * Exercise 04 - Inheritance
 * Covers: GraduateStudent extends Student, super(), and method overriding.
 */
import { Student } from "./03-student-class";

export class GraduateStudent extends Student {
  public researchTopic: string;
  public supervisor: string;

  constructor(
    name: string,
    rollNo: number,
    course: string,
    marks: number[],
    researchTopic: string,
    supervisor: string
  ) {
    super(name, rollNo, course, marks); // call the parent (Student) constructor
    this.researchTopic = researchTopic;
    this.supervisor = supervisor;
  }

  // Override the parent display() method
  public override display(): string {
    return (
      `${super.display()} | Research: ${this.researchTopic} | Supervisor: ${this.supervisor}`
    );
  }

  // New method only available on GraduateStudent
  public thesisStatus(): string {
    return `${this.name} is researching "${this.researchTopic}" under ${this.supervisor}.`;
  }
}

export function demoInheritance(): void {
  const grad = new GraduateStudent(
    "Sneha Reddy",
    201,
    "M.Tech CSE",
    [91, 94, 89],
    "Machine Learning for Healthcare",
    "Dr. Sharma"
  );

  console.log(grad.display()); // overridden method
  console.log(grad.thesisStatus()); // child-only method
  console.log(`Average (inherited method): ${grad.getAverage().toFixed(2)}`);
  console.log(`Is GraduateStudent a Student? ${grad instanceof Student}`);
}
