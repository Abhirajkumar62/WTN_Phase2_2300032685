import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="container">
      <!-- 1. Interpolation -->
      <h1>{{ heading }}</h1>
      <p>{{ description }}</p>

      <!-- 2. Property binding: [src], [alt], [disabled] -->
      <img [src]="logoUrl" [alt]="heading" width="72" height="72">
      <p><button type="button" [disabled]="isDisabled">Disabled by property binding</button></p>

      <!-- 3. Event binding: (click) -->
      <p>Button clicked {{ clickCount }} time(s).
        <button type="button" (click)="onButtonClick()">Click me</button>
        <button type="button" (click)="toggleDisabled()">Toggle disabled</button>
      </p>

      <!-- 4. Two-way binding: [(ngModel)] -->
      <label for="search">Search (two-way binding)</label>
      <input id="search" name="searchText" [(ngModel)]="searchText" placeholder="Type something...">
      <p>You typed: <strong>{{ searchText }}</strong></p>

      <!-- New control flow: @if / @for / @switch -->
      @if (searchText) { <p class="success">Searching for "{{ searchText }}"</p> } @else { <p>Start typing to search.</p> }
      <h2>Departments (@for)</h2>
      <ul>@for (dept of departments; track dept) { <li>{{ dept }}</li> }</ul>
      <h2>Course level (@switch)</h2>
      @switch (level) {
        @case ('beginner') { <p>Beginner track</p> }
        @case ('advanced') { <p>Advanced track</p> }
        @default { <p>Intermediate track</p> }
      }

      <!-- Pipes -->
      <h2>Pipe examples</h2>
      <p>UpperCase: {{ heading | uppercase }} | LowerCase: {{ heading | lowercase }}</p>
      <p>Date: {{ today | date: 'dd MMM yyyy' }} | Currency: {{ sampleFees | currency: 'INR' }} | Decimal: {{ sampleMarks | number: '1.2-2' }}</p>

      <p><a routerLink="/students">View students</a> · <a routerLink="/dashboard">Open Material dashboard</a></p>
    </section>
  `
})
export class HomeComponent {
  heading = 'Welcome to Student Management System';
  description = 'Angular lab: components, data binding, directives, pipes, services, routing, forms and Material.';
  logoUrl = 'https://angular.io/assets/images/logos/angular/angular.svg';
  isDisabled = true;
  clickCount = 0;
  searchText = '';
  departments = ['CSE', 'ECE', 'IT', 'MECH'];
  level: 'beginner' | 'intermediate' | 'advanced' = 'intermediate';
  today = new Date();
  sampleFees = 45000;
  sampleMarks = 92.456;
  onButtonClick(): void { this.clickCount++; }
  toggleDisabled(): void { this.isDisabled = !this.isDisabled; }
}
