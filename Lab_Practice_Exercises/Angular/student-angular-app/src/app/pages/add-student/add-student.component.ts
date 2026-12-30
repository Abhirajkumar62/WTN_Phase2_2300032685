import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { StudentService } from '../../services/student.service';

/** Reactive form: Required / MinLength / Email / Pattern / Min / Max + messages. Submits to API. */
@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="container">
      <h1>Add Student (Reactive Form)</h1>
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="card" novalidate>
        <label>Name</label>
        <input formControlName="name" placeholder="Min 3 characters">
        @if (f.name.touched && f.name.invalid) {
          <p class="error">
            @if (f.name.errors?.['required']) { Name is required. }
            @if (f.name.errors?.['minlength']) { Name must be at least 3 characters. }
            @if (f.name.errors?.['pattern']) { Name may contain letters and spaces only. }
          </p>
        }
        <label>Email</label>
        <input formControlName="email" type="email">
        @if (f.email.touched && f.email.invalid) {
          <p class="error">
            @if (f.email.errors?.['required']) { Email is required. }
            @if (f.email.errors?.['email']) { Enter a valid email address. }
          </p>
        }
        <label>Age (17–60)</label>
        <input formControlName="age" type="number">
        @if (f.age.touched && f.age.invalid) {
          <p class="error">
            @if (f.age.errors?.['required']) { Age is required. }
            @if (f.age.errors?.['min']) { Age must be at least 17. }
            @if (f.age.errors?.['max']) { Age must be at most 60. }
          </p>
        }
        <label>Department</label>
        <select formControlName="department">
          <option value="">Select department</option>
          <option>CSE</option><option>ECE</option><option>IT</option><option>MECH</option>
        </select>
        @if (f.department.touched && f.department.invalid) { <p class="error">Department is required.</p> }
        <label>Course</label>
        <input formControlName="course">
        @if (f.course.touched && f.course.invalid) { <p class="error">Course is required (min 2 characters).</p> }
        <label>Marks (0–100)</label>
        <input formControlName="marks" type="number">
        @if (f.marks.touched && f.marks.invalid) { <p class="error">Marks must be between 0 and 100.</p> }
        <label>Fees (min 0)</label>
        <input formControlName="fees" type="number">
        @if (f.fees.touched && f.fees.invalid) { <p class="error">Fees are required and cannot be negative.</p> }
        <label>Enrollment date</label>
        <input formControlName="enrollmentDate" type="date">
        @if (f.enrollmentDate.touched && f.enrollmentDate.invalid) { <p class="error">Enrollment date is required.</p> }

        <p style="margin-top:16px">
          <button type="submit" [disabled]="form.invalid || submitting">{{ submitting ? 'Saving...' : 'Add Student' }}</button>
        </p>
        @if (message) { <p class="success">{{ message }}</p> }
        @if (error) { <p class="error">{{ error }}</p> }
      </form>
    </section>
  `
})
export class AddStudentComponent {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private router = inject(Router);
  submitting = false;
  message = '';
  error = '';

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[A-Za-z ]+$/)]],
    email: ['', [Validators.required, Validators.email]],
    age: [20, [Validators.required, Validators.min(17), Validators.max(60)]],
    department: ['', Validators.required],
    course: ['', [Validators.required, Validators.minLength(2)]],
    marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    fees: [0, [Validators.required, Validators.min(0)]],
    enrollmentDate: [new Date().toISOString().slice(0, 10), Validators.required]
  });

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting = true; this.message = ''; this.error = '';
    const value = this.form.getRawValue();
    const payload = {
      name: value.name!, email: value.email!, age: Number(value.age),
      department: value.department!, course: value.course!,
      marks: Number(value.marks), fees: Number(value.fees), enrollmentDate: value.enrollmentDate!
    };
    // Submit to Spring Boot API; fall back to in-memory if backend is down.
    this.studentService.addStudentHttp(payload).subscribe({
      next: () => { this.submitting = false; this.message = 'Student added via API.'; this.router.navigate(['/students']); },
      error: () => this.studentService.addStudent(payload).subscribe(() => {
        this.submitting = false;
        this.error = 'Backend not reachable — student saved in-memory instead.';
        this.router.navigate(['/students']);
      })
    });
  }
}
