// Modules exercise: custom module exporting student data + helper functions
const students = [
  { id: 1, name: 'Abhiraj Kumar', roll: '2300032685', department: 'CSE', marks: 92 },
  { id: 2, name: 'Priya Sharma', roll: '2300032686', department: 'CSE', marks: 88 },
  { id: 3, name: 'Sneha Reddy', roll: '2300032688', department: 'IT', marks: 95 },
];
const averageMarks = () => students.reduce((a, s) => a + s.marks, 0) / students.length;
module.exports = { students, averageMarks };
