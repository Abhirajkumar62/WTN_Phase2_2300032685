// Modules: built-in (os, path, events) + custom module
const os = require('os');
const path = require('path');
const { EventEmitter } = require('events');
const { students, averageMarks } = require('./students');

console.log('Platform:', os.platform(), '| CPU cores:', os.cpus().length);
console.log('File path example:', path.join(__dirname, 'students.js'));
console.log('Students from custom module:', students.map((s) => s.name).join(', '));
console.log('Average marks:', averageMarks().toFixed(2));

const emitter = new EventEmitter();
emitter.on('studentAdded', (s) => console.log('Event received: student added ->', s.name));
emitter.emit('studentAdded', { name: 'New Student' });
