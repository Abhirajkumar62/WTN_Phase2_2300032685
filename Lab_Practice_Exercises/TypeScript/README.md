# TypeScript Lab Practice Exercises

Runnable TypeScript exercises covering fundamentals, arrays, functions,
classes, inheritance, and interfaces. Compiled with strict TypeScript
(`tsconfig.json`: `strict: true`, target ES2020, CommonJS modules).

## Exercises → Files

| # | Exercise | File | Topics covered |
|---|----------|------|----------------|
| 01 | Fundamentals | `src/01-fundamentals.ts` | Variables (`let`/`const`), data types (`string`, `number`, `boolean`, arrays, tuple, enum, union, `unknown`), conditions (`if`/`else`, `switch`, ternary), loops (`for`, `while`, `for...of`, `for...in`) |
| 02 | Arrays & Functions | `src/02-arrays-functions.ts` | Typed arrays, `push`/`pop`, `map`/`filter`/`reduce`/`find`/`includes`/`sort`; named & arrow functions, default, optional, and rest parameters |
| 03 | Student Class | `src/03-student-class.ts` | `Student` class: properties, constructor, methods (`addMark`, `getAverage`, `getGrade`, `display`), `public`/`private` access modifiers |
| 04 | Inheritance | `src/04-inheritance.ts` | `GraduateStudent extends Student`, `super()`, overriding `display()`, child-only method `thesisStatus()` |
| 05 | Interfaces | `src/05-interfaces.ts` | `Person` and `StudentRecord` interfaces, `readonly`/optional properties, interface extension, class implementing an interface (`Teacher implements Person`) |
| 06 | Array of Student Objects | `src/06-student-array.ts` | `Student[]` array (including a `GraduateStudent`), displaying all students, topper, filtering high achievers, class average |
| — | Main entry point | `src/index.ts` | Runs all six demos with clear console headings |

## How to Run

From this folder (`Lab_Practice_Exercises/TypeScript/`):

```bash
npm install     # install TypeScript (devDependency)
npm run build   # compile src/*.ts to dist/*.js with tsc
npm start       # run the compiled program: node dist/index.js
```

Expected output: six headed sections (Exercises 01–06) showing variables
and types, array/function results, the `Student` object, the
`GraduateStudent`, interface objects, and the full student list with
topper and class average, ending with
`All TypeScript lab exercises completed successfully.`

## Project Structure

```
TypeScript/
├── package.json      # typescript devDependency, build/start scripts
├── tsconfig.json     # strict, ES2020, CommonJS, outDir: dist
├── README.md
└── src/
    ├── 01-fundamentals.ts
    ├── 02-arrays-functions.ts
    ├── 03-student-class.ts
    ├── 04-inheritance.ts
    ├── 05-interfaces.ts
    ├── 06-student-array.ts
    └── index.ts      # main: runs all demos
```
