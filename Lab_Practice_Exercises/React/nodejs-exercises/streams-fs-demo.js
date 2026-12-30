// Streams + File System: write a file with a write stream, read it back
// with a read stream (chunk by chunk), plus fs sync/async examples.
const fs = require('fs');
const path = require('path');
const { students } = require('./students');

const file = path.join(__dirname, 'students-output.txt');
const lines = students.map((s) => `${s.roll} | ${s.name} | ${s.department} | ${s.marks}`).join('\n') + '\n';

// Write stream
const writer = fs.createWriteStream(file);
writer.write('Roll | Name | Department | Marks\n');
writer.end(lines);
writer.on('finish', () => {
  console.log('Write stream finished ->', file);
  // Read stream (chunk by chunk)
  const reader = fs.createReadStream(file, { encoding: 'utf8', highWaterMark: 32 });
  reader.on('data', (chunk) => console.log('[chunk]', JSON.stringify(chunk)));
  reader.on('end', () => {
    console.log('Read stream ended.');
    // fs async + sync
    fs.readFile(file, 'utf8', (err, data) => console.log('fs.readFile (async) lines:', data.trim().split('\n').length));
    console.log('fs.existsSync:', fs.existsSync(file));
    console.log('fs.statSync size:', fs.statSync(file).size, 'bytes');
  });
});
