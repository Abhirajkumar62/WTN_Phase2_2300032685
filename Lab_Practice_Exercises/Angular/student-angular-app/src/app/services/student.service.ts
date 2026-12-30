import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Student } from '../models/student.model';

/**
 * StudentService — Dependency Injection demo.
 * Two flavours of every CRUD operation:
 *  1) In-memory (getStudents, getStudentById, addStudent, updateStudent, deleteStudent)
 *     so the app works with no backend running.
 *  2) HttpClient REST (…Http) against the Spring Boot API at http://localhost:8081/students
 *     Pages call the Http version first and fall back to in-memory on error.
 */
@Injectable({ providedIn: 'root' })
export class StudentService {
  private http = inject(HttpClient);
  readonly apiUrl = 'http://localhost:8081/students';

  private students: Student[] = [
    { id: 1, name: 'Aarav Sharma', email: 'aarav@example.com', age: 20, department: 'CSE', course: 'Angular', marks: 92, fees: 45000, enrollmentDate: '2024-06-15' },
    { id: 2, name: 'Priya Nair', email: 'priya@example.com', age: 21, department: 'ECE', course: 'Spring Boot', marks: 88, fees: 42000, enrollmentDate: '2024-06-18' },
    { id: 3, name: 'Rahul Verma', email: 'rahul@example.com', age: 19, department: 'CSE', course: 'React', marks: 76, fees: 40000, enrollmentDate: '2024-07-01' },
    { id: 4, name: 'Sneha Reddy', email: 'sneha@example.com', age: 22, department: 'IT', course: 'Angular', marks: 95, fees: 46000, enrollmentDate: '2024-07-05' },
    { id: 5, name: 'Kiran Patel', email: 'kiran@example.com', age: 20, department: 'MECH', course: 'Java', marks: 64, fees: 38000, enrollmentDate: '2024-07-10' },
    { id: 6, name: 'Meera Iyer', email: 'meera@example.com', age: 21, department: 'IT', course: 'Spring Boot', marks: 81, fees: 43000, enrollmentDate: '2024-07-12' }
  ];

  // ---------- In-memory CRUD ----------
  getStudents(): Observable<Student[]> { return of([...this.students]); }

  getStudentById(id: number): Observable<Student | undefined> {
    return of(this.students.find((s) => s.id === id));
  }

  addStudent(student: Omit<Student, 'id'>): Observable<Student> {
    const created: Student = { ...student, id: Math.max(0, ...this.students.map((s) => s.id)) + 1 };
    this.students = [...this.students, created];
    return of(created);
  }

  updateStudent(student: Student): Observable<Student> {
    this.students = this.students.map((s) => (s.id === student.id ? student : s));
    return of(student);
  }

  deleteStudent(id: number): Observable<void> {
    this.students = this.students.filter((s) => s.id !== id);
    return of(undefined);
  }

  // ---------- HttpClient REST CRUD (Spring Boot: http://localhost:8081/students) ----------
  getStudentsHttp(): Observable<Student[]> { return this.http.get<Student[]>(this.apiUrl); }
  getStudentByIdHttp(id: number): Observable<Student> { return this.http.get<Student>(`${this.apiUrl}/${id}`); }
  addStudentHttp(student: Omit<Student, 'id'>): Observable<Student> { return this.http.post<Student>(this.apiUrl, student); }
  updateStudentHttp(student: Student): Observable<Student> { return this.http.put<Student>(`${this.apiUrl}/${student.id}`, student); }
  deleteStudentHttp(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
