# Angular Lab Practice Exercises

Standalone-components Angular 17 app (`student-angular-app/`) covering components,
data binding, directives, pipes, nested components, lifecycle hooks, services/DI,
routing, HttpClient, template-driven + reactive forms, and an Angular Material
dashboard with CRUD.

## Run

```bash
cd student-angular-app
npm install
ng serve            # or: npx ng serve
# open http://localhost:4200
```

> **Backend note:** HttpClient calls go to the Spring Boot API at
> `http://localhost:8081/students` (GET/POST/PUT/DELETE). Start that backend for
> live REST CRUD. If it is not running, every page shows a "backend not reachable"
> message and falls back to the in-memory students in `StudentService`, so the
> app still works standalone.
>
> **Material note:** `@angular/material` + `@angular/cdk` are already in
> `package.json` (installed by `npm install`); the prebuilt `indigo-pink` theme
> is wired in `angular.json`, and `provideAnimations()` is in `app.config.ts`.
> No separate `ng add @angular/material` step is needed.

## Exercise → File Mapping

| Exercise | Files |
|---|---|
| App bootstrap (standalone) | `student-angular-app/src/main.ts`, `src/app/app.component.ts`, `src/app/app.config.ts` (`provideRouter` / `provideHttpClient` / `provideAnimations`) |
| Components: Header / Footer / Home / Student | `src/app/components/header/header.component.ts`, `components/footer/footer.component.ts`, `components/home/home.component.ts`, `components/student/student.component.ts` |
| Student Profile page | `src/app/pages/student-profile/student-profile.component.ts` (route `/profile`) |
| Data binding: interpolation, property `[ ]`, event `( )`, two-way `[(ngModel)]` | `components/home/home.component.ts` (all four, labelled), also `components/header/header.component.ts` |
| Directives: `@if`/`@for`/`@switch` **and** `*ngIf`/`*ngFor`/`*ngSwitch`, `ngClass`/`ngStyle` | `components/student/student.component.ts` (both styles side by side), `components/home/home.component.ts` |
| Pipes: UpperCase, LowerCase, Date, Currency, Decimal (`number`) | `components/student/student.component.ts`, `components/home/home.component.ts`, `components/footer/footer.component.ts`, `pages/student-profile/`, `pages/dashboard/` |
| Student list with department filtering | `components/student/student.component.ts` (route `/directives`, department `<select>` + `filteredStudents`) |
| Nested components: Parent / Child, `@Input`, `@Output` + `EventEmitter` | `components/parent/parent.component.ts`, `components/child/child.component.ts` (route `/parent-child`) |
| Reusable StudentCard, 5 cards | `components/student-card/student-card.component.ts`, used ×5 in `components/parent/parent.component.ts` |
| Lifecycle hooks (all, `console.log`; `ngOnInit` loads students, `ngOnChanges`, `ngOnDestroy` cleanup) | `components/lifecycle/lifecycle.component.ts`, host page `pages/lifecycle-page/lifecycle-page.component.ts` (route `/lifecycle`) |
| StudentService + DI: `getStudents` / `getStudentById` / `addStudent` / `updateStudent` / `deleteStudent` (in-memory + HttpClient `…Http` REST versions) | `src/app/services/student.service.ts`, model `src/app/models/student.model.ts` |
| Routing: `/home`, `/students`, `/students/:id` (dynamic), `/add-student`, `RouterLink` / `RouterOutlet` | `src/app/app.routes.ts`, `src/app/app.component.ts`, nav in `components/header/header.component.ts` |
| HttpClient → Spring Boot `http://localhost:8081/students`, loading/error handling | `pages/student-list/student-list.component.ts`, `pages/student-detail/student-detail.component.ts`, `services/student.service.ts` |
| Template-driven registration form | `pages/registration/registration.component.ts` (route `/registration`, `ngForm`/`ngModel`) |
| Reactive form: Required / MinLength / Email / Pattern / Min / Max + validation messages, submit to API | `pages/add-student/add-student.component.ts` (route `/add-student`) |
| Angular Material dashboard: `MatToolbar`, `MatSidenav`, `MatTable`, `MatPaginator`, `MatSort`, `MatFormField`, `MatInput`, `MatButton`, `MatDialog`, CRUD | `pages/dashboard/dashboard.component.ts` (route `/dashboard`), `pages/student-dialog/student-dialog.component.ts` (Add/Edit dialog) |

## Routes

| Route | Component |
|---|---|
| `/` → `/home` | `HomeComponent` |
| `/students` | `StudentListComponent` (HttpClient list) |
| `/students/:id` | `StudentDetailComponent` (dynamic route) |
| `/add-student` | `AddStudentComponent` (reactive form) |
| `/profile` | `StudentProfileComponent` |
| `/directives` | `StudentComponent` (directives/pipes/filter) |
| `/parent-child` | `ParentComponent` |
| `/lifecycle` | `LifecyclePageComponent` |
| `/registration` | `RegistrationComponent` (template-driven) |
| `/dashboard` | `DashboardComponent` (Material) |

## Project structure

```
student-angular-app/
├── package.json            Angular 17.3 + @angular/material + @angular/cdk
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
└── src/
    ├── main.ts             bootstrapApplication
    ├── index.html
    ├── styles.css
    └── app/
        ├── app.component.ts / app.config.ts / app.routes.ts
        ├── models/student.model.ts        Student { id, name, email, age, department, course, marks, fees, enrollmentDate }
        ├── services/student.service.ts    in-memory + HttpClient CRUD
        ├── components/  header, footer, home, student, student-card, parent, child, lifecycle
        └── pages/       student-profile, student-list, student-detail, add-student,
                         registration, dashboard, student-dialog, lifecycle-page
```
