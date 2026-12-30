import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { StudentComponent } from './components/student/student.component';
import { ParentComponent } from './components/parent/parent.component';
import { StudentProfileComponent } from './pages/student-profile/student-profile.component';
import { StudentListComponent } from './pages/student-list/student-list.component';
import { StudentDetailComponent } from './pages/student-detail/student-detail.component';
import { AddStudentComponent } from './pages/add-student/add-student.component';
import { RegistrationComponent } from './pages/registration/registration.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { LifecyclePageComponent } from './pages/lifecycle-page/lifecycle-page.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'students', component: StudentListComponent },
  { path: 'students/:id', component: StudentDetailComponent }, // dynamic route
  { path: 'add-student', component: AddStudentComponent },
  { path: 'profile', component: StudentProfileComponent },
  { path: 'directives', component: StudentComponent },
  { path: 'parent-child', component: ParentComponent },
  { path: 'lifecycle', component: LifecyclePageComponent },
  { path: 'registration', component: RegistrationComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: '**', redirectTo: 'home' }
];
