const fs = require('fs');
const p = 'H:/Downloads/Somali-House-Trade/infra/prodstack-task.xml';
let b = fs.readFileSync(p);
// strip leading BOM bytes (file body is UTF-8 after earlier sed pass)
while (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) b = b.subarray(2);
let s = b.toString('utf8');
const hits = (s.match(/NazirSolo/g) || []).length;
s = s.replace(/NazirSolo\\Administrator/g, 'S-1-5-21-1415320474-4118646140-3873582091-500');
fs.writeFileSync(p, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(s, 'utf16le')]));
console.log('NazirSolo occurrences:', hits);
