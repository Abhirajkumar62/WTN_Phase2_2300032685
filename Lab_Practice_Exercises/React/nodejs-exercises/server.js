// Node.js HTTP server returning student JSON
// Run: node server.js   then open http://localhost:3001/students
const http = require('http');
const { students, averageMarks } = require('./students');

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  if (req.url === '/students') {
    res.end(JSON.stringify({ success: true, data: students, averageMarks: averageMarks() }));
  } else if (req.url === '/') {
    res.end(JSON.stringify({ message: 'Student Node.js server running', endpoints: ['/students'] }));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ success: false, message: 'Route not found' }));
  }
});
server.listen(3001, () => console.log('Student server running at http://localhost:3001/students'));
