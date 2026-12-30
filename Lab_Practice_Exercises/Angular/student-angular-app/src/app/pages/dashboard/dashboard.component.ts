import { AfterViewInit, Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';
import { StudentDialogComponent, StudentDialogData } from '../student-dialog/student-dialog.component';

/**
 * Angular Material dashboard: MatToolbar / MatSidenav / MatTable /
 * MatPaginator / MatSort / MatFormField / MatInput / MatButton / MatDialog.
 * CRUD goes to the Spring Boot API, falling back to in-memory data.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterLink, MatToolbarModule, MatSidenavModule, MatTableModule,
    MatPaginatorModule, MatSortModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatDialogModule, MatIconModule, MatListModule
  ],
  template: `
    <mat-sidenav-container style="min-height:70vh">
      <mat-sidenav mode="side" opened style="width:220px;padding:16px">
        <h3>Dashboard</h3>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard">Students Table</a>
          <a mat-list-item routerLink="/students">Student List</a>
          <a mat-list-item routerLink="/add-student">Add Student</a>
          <a mat-list-item routerLink="/registration">Registration</a>
          <a mat-list-item routerLink="/home">Home</a>
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content>
        <mat-toolbar color="primary">
          <span>Student Dashboard</span>
          <span style="flex:1"></span>
          <button mat-raised-button color="accent" (click)="openDialog()">+ Add Student</button>
        </mat-toolbar>

        <div style="padding:16px">
          @if (loading) { <p>Loading...</p> }
          @if (error) { <p class="error">{{ error }}</p> }

          <mat-form-field appearance="outline" style="width:100%">
            <mat-label>Filter students</mat-label>
            <input matInput (keyup)="applyFilter($event)" placeholder="Search name, department, course...">
          </mat-form-field>

          <table mat-table [dataSource]="dataSource" matSort class="mat-elevation-z2">
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th>
              <td mat-cell *matCellDef="let s">{{ s.id }}</td>
            </ng-container>
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
              <td mat-cell *matCellDef="let s">{{ s.name | uppercase }}</td>
            </ng-container>
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
              <td mat-cell *matCellDef="let s">{{ s.email | lowercase }}</td>
            </ng-container>
            <ng-container matColumnDef="department">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th>
              <td mat-cell *matCellDef="let s">{{ s.department }}</td>
            </ng-container>
            <ng-container matColumnDef="course">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Course</th>
              <td mat-cell *matCellDef="let s">{{ s.course }}</td>
            </ng-container>
            <ng-container matColumnDef="marks">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Marks</th>
              <td mat-cell *matCellDef="let s">{{ s.marks | number: '1.1-1' }}</td>
            </ng-container>
            <ng-container matColumnDef="fees">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Fees</th>
              <td mat-cell *matCellDef="let s">{{ s.fees | currency: 'INR' }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let s">
                <button mat-button color="primary" (click)="openDialog(s)">Edit</button>
                <button mat-button color="warn" (click)="deleteStudent(s.id)">Delete</button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
          </table>
          <mat-paginator [pageSizeOptions]="[5, 10, 25]" [pageSize]="5" showFirstLastButtons></mat-paginator>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `
})
export class DashboardComponent implements OnInit, AfterViewInit {
  private studentService = inject(StudentService);
  private dialog = inject(MatDialog);

  displayedColumns = ['id', 'name', 'email', 'department', 'course', 'marks', 'fees', 'actions'];
  dataSource = new MatTableDataSource<Student>([]);
  loading = false;
  error = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void { this.loadStudents(); }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadStudents(): void {
    this.loading = true; this.error = '';
    this.studentService.getStudentsHttp().subscribe({
      next: (data) => { this.setData(data); this.loading = false; },
      error: () => {
        this.error = 'Backend not reachable at http://localhost:8081/students — showing in-memory students.';
        this.studentService.getStudents().subscribe((data) => { this.setData(data); this.loading = false; });
      }
    });
  }

  private setData(data: Student[]): void {
    this.dataSource.data = data;
    // Re-attach paginator/sort in case data arrived before/after view init.
    if (this.paginator) this.dataSource.paginator = this.paginator;
    if (this.sort) this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  openDialog(student?: Student): void {
    const ref = this.dialog.open<StudentDialogComponent, StudentDialogData, (Omit<Student, 'id'> & { id?: number }) | undefined>(
      StudentDialogComponent, { width: '480px', data: { student } }
    );
    ref.afterClosed().subscribe((result) => {
      if (!result) return;
      if (result.id) {
        const updated = result as Student;
        this.studentService.updateStudentHttp(updated).subscribe({
          next: () => this.loadStudents(),
          error: () => this.studentService.updateStudent(updated).subscribe(() => this.loadStudents())
        });
      } else {
        const { id: _ignored, ...payload } = result;
        this.studentService.addStudentHttp(payload).subscribe({
          next: () => this.loadStudents(),
          error: () => this.studentService.addStudent(payload).subscribe(() => this.loadStudents())
        });
      }
    });
  }

  deleteStudent(id: number): void {
    this.studentService.deleteStudentHttp(id).subscribe({
      next: () => this.loadStudents(),
      error: () => this.studentService.deleteStudent(id).subscribe(() => this.loadStudents())
    });
  }
}
