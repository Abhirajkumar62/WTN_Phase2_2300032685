# Lab Practice Exercises — WTN Java Full Stack Phase 2

**Student:** Abhiraj Kumar · **Roll Number:** 2300032685

Hands-on lab exercises completed as a Student Management System across backend, React, TypeScript, and Angular.

```text
Lab_Practice_Exercises/
├── Backend/      Spring Boot microservices: Student (8081), Course (8082), Marks (8083),
│                 Eureka Server (8761), Spring Cloud Gateway (8080), Resilience4J,
│                 Kafka (student-events), Spring Data JPA + MySQL, OpenAPI/Swagger,
│                 JUnit + Mockito + MockMvc tests, Postman collection, SQL scripts
├── React/        student-react-app (Vite): components, props/state, events/refs/lifecycle,
│                 forms, HOC + render props, Context API, React Router, backend CRUD
│                 + nodejs-exercises (HTTP server, modules, buffers, streams, fs)
├── TypeScript/   Fundamentals, arrays/functions, Student class, inheritance, interfaces
└── Angular/      student-angular-app: components, data binding, directives/pipes,
                  parent-child communication, lifecycle, services/DI, routing,
                  template + reactive forms, Angular Material dashboard
```

## Quick run

| Part | Commands |
|---|---|
| Backend | `cd Backend && mvn -DskipTests package` then start eureka-server, student/course/marks services, api-gateway (see `Backend/README.md`) |
| React | `cd React/student-react-app && npm install && npm run dev` |
| Node.js | `cd React/nodejs-exercises && node server.js` |
| TypeScript | `cd TypeScript && npm install && npm run build && npm start` |
| Angular | `cd Angular/student-angular-app && npm install && npx ng serve` |

Each folder has its own README mapping every exercise to the file/page where it is implemented.
