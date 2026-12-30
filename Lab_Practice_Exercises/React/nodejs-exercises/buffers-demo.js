// Buffers: create, write, read, convert, slice, concat
const buf = Buffer.from('Hello, Student!');
console.log('Buffer:', buf);
console.log('As string:', buf.toString());
console.log('Length (bytes):', buf.length);

const allocated = Buffer.alloc(10);
allocated.write('NodeJS');
console.log('Allocated buffer:', allocated.toString());

const json = Buffer.from(JSON.stringify({ name: 'Abhiraj Kumar', roll: '2300032685' }));
console.log('JSON buffer parsed back:', JSON.parse(json.toString()));
console.log('Slice:', buf.slice(7).toString());
console.log('Concat:', Buffer.concat([Buffer.from('React '), Buffer.from('+ Node')]).toString());
