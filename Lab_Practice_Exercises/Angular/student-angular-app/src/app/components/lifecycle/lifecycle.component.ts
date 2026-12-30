import {
  AfterContentChecked, AfterContentInit, AfterViewChecked, AfterViewInit,
  Component, DoCheck, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, interval } from 'rxjs';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

/** Demonstrates every lifecycle hook. Watch the browser console. */
@Component({
  selector: 'app-lifecycle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card">
      <h2>Lifecycle component</h2>
      <p>Input studentName: <strong>{{ studentName }}</strong></p>
      <p>Students loaded in ngOnInit: {{ students.length }}</p>
      <ul>@for (s of students; track s.id) { <li>{{ s.name }} ({{ s.department }})</li> }</ul>
      <p>Seconds alive (interval, cleaned up in ngOnDestroy): {{ secondsAlive }}</p>
      <ng-content></ng-content>
    </div>
  `
})
export class LifecycleComponent implements OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked, AfterViewInit, AfterViewChecked, OnDestroy {
  @Input() studentName = '';
  students: Student[] = [];
  secondsAlive = 0;
  private studentService = inject(StudentService);
  private timerSub?: Subscription;
  private studentsSub?: Subscription;

  constructor() { console.log('Lifecycle: constructor'); }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('Lifecycle: ngOnChanges', changes);
    if (changes['studentName']) {
      console.log(`studentName changed: ${changes['studentName'].previousValue} -> ${changes['studentName'].currentValue}`);
    }
  }

  ngOnInit(): void {
    console.log('Lifecycle: ngOnInit — loading students');
    this.studentsSub = this.studentService.getStudents().subscribe((s) => (this.students = s));
    this.timerSub = interval(1000).subscribe(() => this.secondsAlive++);
  }

  ngDoCheck(): void { console.log('Lifecycle: ngDoCheck'); }
  ngAfterContentInit(): void { console.log('Lifecycle: ngAfterContentInit'); }
  ngAfterContentChecked(): void { console.log('Lifecycle: ngAfterContentChecked'); }
  ngAfterViewInit(): void { console.log('Lifecycle: ngAfterViewInit'); }
  ngAfterViewChecked(): void { console.log('Lifecycle: ngAfterViewChecked'); }

  ngOnDestroy(): void {
    console.log('Lifecycle: ngOnDestroy — cleanup (unsubscribe)');
    this.timerSub?.unsubscribe();
    this.studentsSub?.unsubscribe();
  }
}
