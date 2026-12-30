import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="container">
      <h1>Student Profile</h1>
      @if (student) {
        <div class="card" [ngClass]="{ high: student.marks >= 80 }">
          <h2>{{ student.name | uppercase }}</h2>
          <p>Email: {{ student.email | lowercase }}</p>
          <p>Age: {{ student.age }} | Department: {{ student.department }} | Course: {{ student.course }}</p>
          <p>Marks: {{ student.marks | number: '1.2-2' }} | Fees: {{ student.fees | currency: 'INR' }}</p>
          <p>Enrolled: {{ student.enrollmentDate | date: 'fullDate' }}</p>
          <a [routerLink]="['/students', student.id]">Open full detail</a>
        </div>
      } @else { <p>Loading profile...</p> }
    </section>
  `
})
export class StudentProfileComponent implements OnInit {
  private studentService = inject(StudentService);
  student?: Student;
  ngOnInit(): void { this.studentService.getStudentById(1).subscribe((s) => (this.student = s)); }
}
