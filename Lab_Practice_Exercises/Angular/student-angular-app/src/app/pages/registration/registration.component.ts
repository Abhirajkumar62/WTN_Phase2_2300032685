import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

/** Template-driven registration form (ngForm / ngModel) with validation messages. */
@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="container">
      <h1>Student Registration (Template-Driven Form)</h1>
      <form #regForm="ngForm" (ngSubmit)="onSubmit(regForm)" class="card" novalidate>
        <label>Name</label>
        <input name="name" [(ngModel)]="model.name" required minlength="3" pattern="[A-Za-z ]+" #name="ngModel">
        @if (name.touched && name.invalid) {
          <p class="error">
            @if (name.errors?.['required']) { Name is required. }
            @if (name.errors?.['minlength']) { At least 3 characters. }
            @if (name.errors?.['pattern']) { Letters and spaces only. }
          </p>
        }
        <label>Email</label>
        <input name="email" type="email" [(ngModel)]="model.email" required email #email="ngModel">
        @if (email.touched && email.invalid) { <p class="error">Enter a valid email.</p> }
        <label>Age</label>
        <input name="age" type="number" [(ngModel)]="model.age" required min="17" max="60" #age="ngModel">
        @if (age.touched && age.invalid) { <p class="error">Age must be 17–60.</p> }
        <label>Department</label>
        <select name="department" [(ngModel)]="model.department" required #dept="ngModel">
          <option value="">Select department</option>
          <option>CSE</option><option>ECE</option><option>IT</option><option>MECH</option>
        </select>
        @if (dept.touched && dept.invalid) { <p class="error">Department is required.</p> }
        <label>Course</label>
        <input name="course" [(ngModel)]="model.course" required minlength="2" #course="ngModel">
        @if (course.touched && course.invalid) { <p class="error">Course is required.</p> }
        <label>Marks</label>
        <input name="marks" type="number" [(ngModel)]="model.marks" required min="0" max="100" #marks="ngModel">
        @if (marks.touched && marks.invalid) { <p class="error">Marks must be 0–100.</p> }
        <label>Fees</label>
        <input name="fees" type="number" [(ngModel)]="model.fees" required min="0" #fees="ngModel">
        @if (fees.touched && fees.invalid) { <p class="error">Fees cannot be negative.</p> }
        <label>Enrollment date</label>
        <input name="enrollmentDate" type="date" [(ngModel)]="model.enrollmentDate" required #enroll="ngModel">
        @if (enroll.touched && enroll.invalid) { <p class="error">Enrollment date is required.</p> }

        <p style="margin-top:16px"><button type="submit" [disabled]="regForm.invalid">Register</button></p>
        @if (message) { <p class="success">{{ message }}</p> }
        @if (error) { <p class="error">{{ error }}</p> }
      </form>
      <p>Live model (two-way binding): {{ model | json }}</p>
    </section>
  `
})
export class RegistrationComponent {
  private studentService = inject(StudentService);
  model: Omit<Student, 'id'> = {
    name: '', email: '', age: 20, department: '', course: '',
    marks: 0, fees: 0, enrollmentDate: new Date().toISOString().slice(0, 10)
  };
  message = '';
  error = '';

  onSubmit(form: NgForm): void {
    if (form.invalid) { form.control.markAllAsTouched(); return; }
    this.studentService.addStudentHttp({ ...this.model }).subscribe({
      next: (created) => { this.message = `Registered ${created.name} via API (id ${created.id}).`; form.resetForm(); },
      error: () => this.studentService.addStudent({ ...this.model }).subscribe((created) => {
        this.error = 'Backend not reachable — registered in-memory instead.';
        this.message = `Registered ${created.name} (id ${created.id}).`;
      })
    });
  }
}
