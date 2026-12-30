// Scan pub.* values in a file for suspicious corruption tokens.
const fs = require('fs');
const file = process.argv[2];
const src = fs.readFileSync(file, 'utf8');
const re = /'pub\.[^']+':\s*'((?:[^'\\]|\\.)*)',/g;
const BAD = /[…_]|loader|Load|Manager|Become|Iweb|msg|effortless|processor|listener|realistic|refund|coin|Vidette|nội|가격|Keenidda|harva|properr|iface|Banthis|ombanha|placeholder|todo|fixme|xxx|RA —|Wala|sql|SELECT|function|return|const |import |export /i;
let m;
let bad = 0;
while ((m = re.exec(src))) {
  if (BAD.test(m[1])) {
    bad++;
    console.log(m[0].slice(0, 120));
  }
}
console.log(`--- ${bad} suspicious values ---`);
