import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

/**
 * Directives + pipes lab.
 * New control flow (@if/@for/@switch) AND classic structural directives
 * (*ngIf/*ngFor/*ngSwitch), attribute directives ngClass/ngStyle,
 * pipes UpperCase/LowerCase/Date/Currency/Decimal, department filtering.
 */
@Component({
  selector: 'app-student',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="container">
      <h1>Students — Directives &amp; Pipes</h1>

      <label for="dept">Filter by department (two-way binding)</label>
      <select id="dept" name="selectedDepartment" [(ngModel)]="selectedDepartment">
        <option value="ALL">All Departments</option>
        @for (dept of departments; track dept) { <option [value]="dept">{{ dept }}</option> }
      </select>
      <button type="button" (click)="showList = !showList">{{ showList ? 'Hide' : 'Show' }} list</button>

      <!-- NEW control flow -->
      <h2>New control flow (&#64;if / &#64;for / &#64;switch)</h2>
      @if (showList && filteredStudents.length) {
        <div class="grid">
          @for (student of filteredStudents; track student.id) {
            <article class="card"
              [ngClass]="{ high: student.marks >= 80, low: student.marks < 70 }"
              [ngStyle]="{ 'font-weight': student.marks >= 90 ? 'bold' : 'normal' }">
              <h3>{{ student.name | uppercase }}</h3>
              <p>{{ student.email | lowercase }}</p>
              <p>{{ student.department }} · {{ student.course }} · Age {{ student.age }}</p>
              <p>Marks: {{ student.marks | number: '1.2-2' }} | Fees: {{ student.fees | currency: 'INR' }}</p>
              <p>Enrolled: {{ student.enrollmentDate | date: 'longDate' }}</p>
              @switch (student.department) {
                @case ('CSE') { <span>Computer Science</span> }
                @case ('ECE') { <span>Electronics</span> }
                @case ('IT') { <span>Information Technology</span> }
                @default { <span>Other department</span> }
              }
            </article>
          } @empty { <p>No students in this department.</p> }
        </div>
      } @else { <p>List hidden or empty.</p> }

      <!-- CLASSIC structural directives -->
      <h2>Classic directives (*ngIf / *ngFor / *ngSwitch)</h2>
      <div *ngIf="showList; else hiddenTpl">
        <ul>
          <li *ngFor="let student of filteredStudents; let i = index"
              [ngClass]="{ high: student.marks >= 80 }"
              [ngStyle]="{ color: student.marks < 70 ? '#b91c1c' : '#111827' }">
            {{ i + 1 }}. {{ student.name | uppercase }} ({{ student.email | lowercase }}) —
            {{ student.marks | number: '1.1-1' }} marks, {{ student.fees | currency: 'INR' }},
            joined {{ student.enrollmentDate | date: 'dd/MM/yyyy' }}
            <span [ngSwitch]="student.department">
              <span *ngSwitchCase="'CSE'">[CSE]</span>
              <span *ngSwitchCase="'ECE'">[ECE]</span>
              <span *ngSwitchCase="'IT'">[IT]</span>
              <span *ngSwitchDefault>[{{ student.department }}]</span>
            </span>
          </li>
        </ul>
        <p *ngIf="!filteredStudents.length">No students match the filter.</p>
      </div>
      <ng-template #hiddenTpl><p>List is hidden (ng-template / else branch).</p></ng-template>
    </section>
  `
})
export class StudentComponent implements OnInit {
  private studentService = inject(StudentService);
  students: Student[] = [];
  departments = ['CSE', 'ECE', 'IT', 'MECH'];
  selectedDepartment = 'ALL';
  showList = true;

  ngOnInit(): void { this.studentService.getStudents().subscribe((s) => (this.students = s)); }

  get filteredStudents(): Student[] {
    return this.selectedDepartment === 'ALL'
      ? this.students
      : this.students.filter((s) => s.department === this.selectedDepartment);
  }
}
