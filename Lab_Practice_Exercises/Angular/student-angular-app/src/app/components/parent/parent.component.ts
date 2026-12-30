import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';
import { StudentCardComponent } from '../student-card/student-card.component';
import { ChildComponent } from '../child/child.component';

/** Parent component: passes students down (@Input) and handles @Output events. Shows 5 reusable cards. */
@Component({
  selector: 'app-parent',
  standalone: true,
  imports: [CommonModule, StudentCardComponent, ChildComponent],
  template: `
    <section class="container">
      <h1>Parent–Child Communication</h1>
      <p>Five reusable StudentCards (&#64;Input in, &#64;Output out):</p>
      <div class="grid">
        @for (student of students.slice(0, 5); track student.id) {
          <app-student-card [student]="student" (selectStudent)="onStudentSelected($event)"></app-student-card>
        }
      </div>

      <h2>Single Child component example</h2>
      @if (students.length) {
        <app-child [student]="students[0]" (selected)="onStudentSelected($event)"></app-child>
      }

      @if (selectedStudent) {
        <div class="card" style="margin-top:16px">
          <h2>Selected student (received via &#64;Output)</h2>
          <p>{{ selectedStudent.name }} — {{ selectedStudent.email }} — {{ selectedStudent.department }}/{{ selectedStudent.course }}</p>
        </div>
      } @else { <p>Click Select on a card to see the event reach the parent.</p> }
    </section>
  `
})
export class ParentComponent implements OnInit {
  private studentService = inject(StudentService);
  students: Student[] = [];
  selectedStudent: Student | null = null;
  ngOnInit(): void { this.studentService.getStudents().subscribe((s) => (this.students = s)); }
  onStudentSelected(student: Student): void { this.selectedStudent = student; console.log('Parent received selected student:', student); }
}
