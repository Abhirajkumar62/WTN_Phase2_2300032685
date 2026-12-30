import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

/** Routing + HttpClient: GET http://localhost:8081/students with loading/error handling. */
@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="container">
      <h1>Students (HttpClient)</h1>
      <p><a routerLink="/add-student">+ Add student</a></p>
      @if (loading) { <p>Loading students from http://localhost:8081/students ...</p> }
      @if (error) { <p class="error">{{ error }}</p> }
      @if (!loading) {
        <div class="grid">
          @for (student of students; track student.id) {
            <article class="card">
              <h3><a [routerLink]="['/students', student.id]">{{ student.name }}</a></h3>
              <p>{{ student.email }} · {{ student.department }} · {{ student.course }}</p>
              <p>Marks {{ student.marks }} | {{ student.fees | currency: 'INR' }}</p>
              <button type="button" (click)="deleteStudent(student.id)">Delete</button>
            </article>
          } @empty { <p>No students found.</p> }
        </div>
      }
    </section>
  `
})
export class StudentListComponent implements OnInit {
  private studentService = inject(StudentService);
  students: Student[] = [];
  loading = false;
  error = '';

  ngOnInit(): void { this.loadStudents(); }

  loadStudents(): void {
    this.loading = true; this.error = '';
    this.studentService.getStudentsHttp().subscribe({
      next: (data) => { this.students = data; this.loading = false; },
      error: () => {
        this.error = 'Backend not reachable at http://localhost:8081/students — showing in-memory students.';
        this.studentService.getStudents().subscribe((data) => { this.students = data; this.loading = false; });
      }
    });
  }

  deleteStudent(id: number): void {
    this.studentService.deleteStudentHttp(id).subscribe({
      next: () => this.loadStudents(),
      error: () => this.studentService.deleteStudent(id).subscribe(() => {
        this.students = this.students.filter((s) => s.id !== id);
      })
    });
  }
}
