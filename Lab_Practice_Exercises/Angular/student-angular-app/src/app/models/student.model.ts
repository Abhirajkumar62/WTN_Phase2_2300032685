export interface Student {
  id: number;
  name: string;
  email: string;
  age: number;
  department: string;
  course: string;
  marks: number;
  fees: number;
  enrollmentDate: string; // ISO date string, e.g. '2024-06-15' (used with DatePipe)
}
