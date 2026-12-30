import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer>
      <p>&copy; {{ today | date: 'yyyy' }} {{ appName | uppercase }} — Angular Lab Practice</p>
      <p>Today: {{ today | date: 'fullDate' }}</p>
    </footer>
  `,
  styles: [`footer { text-align:center; padding:20px; background:#111827; color:#e5e7eb; margin-top:32px; }`]
})
export class FooterComponent {
  appName = 'Student Management System';
  today = new Date();
}
