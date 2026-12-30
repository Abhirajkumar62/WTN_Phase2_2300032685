import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header>
      <!-- Interpolation + property binding [title] + event binding (click) -->
      <a routerLink="/home" [title]="appTitle" class="brand">{{ appTitle }}</a>
      <button type="button" (click)="toggleMenu()">{{ menuOpen ? 'Close' : 'Menu' }}</button>
      @if (menuOpen) {
        <nav>
          <a routerLink="/home" routerLinkActive="active">Home</a>
          <a routerLink="/students" routerLinkActive="active">Students</a>
          <a routerLink="/add-student" routerLinkActive="active">Add Student</a>
          <a routerLink="/profile" routerLinkActive="active">Profile</a>
          <a routerLink="/directives" routerLinkActive="active">Directives &amp; Pipes</a>
          <a routerLink="/parent-child" routerLinkActive="active">Parent-Child</a>
          <a routerLink="/lifecycle" routerLinkActive="active">Lifecycle</a>
          <a routerLink="/registration" routerLinkActive="active">Registration</a>
          <a routerLink="/dashboard" routerLinkActive="active">Material Dashboard</a>
        </nav>
      }
    </header>
  `,
  styles: [`
    header { display:flex; flex-wrap:wrap; gap:12px; align-items:center; background:#1e3a8a; color:#fff; padding:12px 16px; }
    .brand { color:#fff; font-weight:700; font-size:20px; text-decoration:none; margin-right:auto; }
    nav { display:flex; flex-wrap:wrap; gap:12px; width:100%; }
    nav a { color:#dbeafe; text-decoration:none; } nav a.active { color:#fff; text-decoration:underline; }
  `]
})
export class HeaderComponent {
  appTitle = 'Student Management System';
  menuOpen = true;
  toggleMenu(): void { this.menuOpen = !this.menuOpen; }
}
