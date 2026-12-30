/**
 * Exercise 03 - Student Class
 * Covers: class, properties, constructor, methods, and access modifiers.
 */
export class Student {
  // Properties
  public name: string;
  public rollNo: number;
  public course: string;
  private marks: number[];

  // Constructor
  constructor(name: string, rollNo: number, course: string, marks: number[] = []) {
    this.name = name;
    this.rollNo = rollNo;
    this.course = course;
    this.marks = marks;
  }

  // Methods
  public addMark(mark: number): void {
    this.marks.push(mark);
  }

  public getMarks(): number[] {
    return [...this.marks]; // return a copy, keep the original private
  }

  public getAverage(): number {
    if (this.marks.length === 0) return 0;
    const total = this.marks.reduce((acc, m) => acc + m, 0);
    return total / this.marks.length;
  }

  public getGrade(): string {
    const avg = this.getAverage();
    if (avg >= 90) return "A";
    if (avg >= 80) return "B";
    if (avg >= 70) return "C";
    if (avg >= 60) return "D";
    return "F";
  }

  public display(): string {
    return (
      `Roll: ${this.rollNo} | Name: ${this.name} | Course: ${this.course} | ` +
      `Marks: [${this.marks.join(", ")}] | Average: ${this.getAverage().toFixed(2)} | Grade: ${this.getGrade()}`
    );
  }
}

export function demoStudentClass(): void {
  const student = new Student("Abhiraj", 101, "B.Tech CSE", [85, 92, 88]);
  console.log(student.display());

  student.addMark(95);
  console.log("After addMark(95):");
  console.log(student.display());
  console.log(`Average: ${student.getAverage().toFixed(2)}, Grade: ${student.getGrade()}`);
}
