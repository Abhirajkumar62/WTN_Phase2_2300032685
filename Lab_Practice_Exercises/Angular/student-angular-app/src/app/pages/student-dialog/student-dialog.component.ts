import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { Student } from '../../models/student.model';

export interface StudentDialogData { student?: Student; }

/** Material dialog used by the dashboard for Add / Edit (CRUD). */
@Component({
  selector: 'app-student-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.student ? 'Edit' : 'Add' }} Student</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name">
          <mat-error *ngIf="form.controls.name.touched && form.controls.name.invalid">Name is required (min 3 chars).</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" type="email">
          <mat-error *ngIf="form.controls.email.touched && form.controls.email.invalid">Enter a valid email.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Age</mat-label>
          <input matInput formControlName="age" type="number">
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Department</mat-label>
          <mat-select formControlName="department">
            <mat-option value="CSE">CSE</mat-option>
            <mat-option value="ECE">ECE</mat-option>
            <mat-option value="IT">IT</mat-option>
            <mat-option value="MECH">MECH</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Course</mat-label>
          <input matInput formControlName="course">
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Marks</mat-label>
          <input matInput formControlName="marks" type="number">
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Fees</mat-label>
          <input matInput formControlName="fees" type="number">
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%">
          <mat-label>Enrollment date</mat-label>
          <input matInput formControlName="enrollmentDate" type="date">
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="cancel()">Cancel</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </mat-dialog-actions>
    </form>
  `
})
export class StudentDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<StudentDialogComponent>);
  data = inject<StudentDialogData>(MAT_DIALOG_DATA);

  form = this.fb.group({
    name: [this.data.student?.name ?? '', [Validators.required, Validators.minLength(3)]],
    email: [this.data.student?.email ?? '', [Validators.required, Validators.email]],
    age: [this.data.student?.age ?? 20, [Validators.required, Validators.min(17), Validators.max(60)]],
    department: [this.data.student?.department ?? 'CSE', Validators.required],
    course: [this.data.student?.course ?? '', Validators.required],
    marks: [this.data.student?.marks ?? 0, [Validators.required, Validators.min(0), Validators.max(100)]],
    fees: [this.data.student?.fees ?? 0, [Validators.required, Validators.min(0)]],
    enrollmentDate: [this.data.student?.enrollmentDate ?? new Date().toISOString().slice(0, 10), Validators.required]
  });

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const result: Omit<Student, 'id'> & { id?: number } = {
      id: this.data.student?.id,
      name: v.name!, email: v.email!, age: Number(v.age), department: v.department!,
      course: v.course!, marks: Number(v.marks), fees: Number(v.fees), enrollmentDate: v.enrollmentDate!
    };
    this.dialogRef.close(result);
  }

  cancel(): void { this.dialogRef.close(undefined); }
}
