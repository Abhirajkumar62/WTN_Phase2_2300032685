import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Student } from '../../models/student.model';

/** Child component: @Input receives student info, @Output sends the selected student up. */
@Component({
  selector: 'app-child',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card">
      <h4>Child received: {{ student.name }}</h4>
      <p>{{ student.department }} — {{ student.course }} ({{ student.marks }} marks)</p>
      <button type="button" (click)="notifyParent()">Send selected student to parent</button>
    </div>
  `
})
export class ChildComponent {
  @Input({ required: true }) student!: Student;
  @Output() selected = new EventEmitter<Student>();
  notifyParent(): void { this.selected.emit(this.student); }
}
