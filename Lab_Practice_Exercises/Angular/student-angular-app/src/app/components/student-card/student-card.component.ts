import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Student } from '../../models/student.model';

/** Reusable card: receives a student via @Input, emits selection via @Output. */
@Component({
  selector: 'app-student-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="card" [ngClass]="{ high: student.marks >= 80, low: student.marks < 70 }">
      <h3>{{ student.name | uppercase }}</h3>
      <p>{{ student.email | lowercase }}</p>
      <p>{{ student.department }} · {{ student.course }} · Age {{ student.age }}</p>
      <p>Marks: {{ student.marks | number: '1.1-1' }} | Fees: {{ student.fees | currency: 'INR' }}</p>
      <p>Enrolled: {{ student.enrollmentDate | date: 'dd MMM yyyy' }}</p>
      <button type="button" (click)="onSelect()">Select</button>
    </article>
  `
})
export class StudentCardComponent {
  @Input({ required: true }) student!: Student;
  @Output() selectStudent = new EventEmitter<Student>();
  onSelect(): void { this.selectStudent.emit(this.student); }
}
