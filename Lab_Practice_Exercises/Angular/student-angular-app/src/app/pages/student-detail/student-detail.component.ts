import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

/** Dynamic route /students/:id — reads the id with ActivatedRoute. */
@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="container">
      <a routerLink="/students">&larr; Back to students</a>
      @if (loading) { <p>Loading...</p> }
      @if (error) { <p class="error">{{ error }}</p> }
      @if (student) {
        <div class="card">
          <h1>{{ student.name | uppercase }}</h1>
          <p>ID: {{ student.id }} | Email: {{ student.email | lowercase }}</p>
          <p>Age {{ student.age }} · {{ student.department }} · {{ student.course }}</p>
          <p>Marks: {{ student.marks | number: '1.2-2' }} | Fees: {{ student.fees | currency: 'INR' }}</p>
          <p>Enrolled: {{ student.enrollmentDate | date: 'longDate' }}</p>
        </div>
      }
    </section>
  `
})
export class StudentDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private studentService = inject(StudentService);
  student?: Student;
  loading = false;
  error = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    this.studentService.getStudentByIdHttp(id).subscribe({
      next: (data) => { this.student = data; this.loading = false; },
      error: () => {
        this.error = 'Backend not reachable — showing in-memory student.';
        this.studentService.getStudentById(id).subscribe((data) => {
          this.student = data; this.loading = false;
          if (!data) this.error = `Student ${id} not found.`;
        });
      }
    });
  }
}
