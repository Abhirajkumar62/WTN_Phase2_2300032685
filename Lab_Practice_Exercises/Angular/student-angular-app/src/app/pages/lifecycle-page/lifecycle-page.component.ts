import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LifecycleComponent } from '../../components/lifecycle/lifecycle.component';

/** Host page: changing the input fires ngOnChanges; hiding destroys the child (ngOnDestroy). */
@Component({
  selector: 'app-lifecycle-page',
  standalone: true,
  imports: [CommonModule, FormsModule, LifecycleComponent],
  template: `
    <section class="container">
      <h1>Lifecycle Hooks</h1>
      <p>Open the browser console, type a name (ngOnChanges), then hide/show (ngOnDestroy / ngOnInit).</p>
      <label>Student name input</label>
      <input name="studentName" [(ngModel)]="studentName">
      <p><button type="button" (click)="show = !show">{{ show ? 'Destroy' : 'Create' }} lifecycle component</button></p>
      @if (show) {
        <app-lifecycle [studentName]="studentName">
          <p>Projected content (ng-content) — see ngAfterContentInit.</p>
        </app-lifecycle>
      }
    </section>
  `
})
export class LifecyclePageComponent {
  studentName = 'Aarav Sharma';
  show = true;
}
