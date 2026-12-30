// Inserts remaining pub.* Somali keys (contact + legal) into the `so` dict.
const fs = require('fs');
const p = 'packages/shared/src/i18n.ts';
const src = fs.readFileSync(p, 'utf8');

const KEYS = {
  'pub.contact_sub': 'Nala soo xiriir arrimo kasta.',
  'pub.contact_email': 'Iimayl',
  'pub.contact_response': 'Waa ka jawaabnaa 24 saac gudihiis.',
  'pub.terms_title': 'Shuruudaha adeegga',
  'pub.terms_p1': 'Adigoo isticmaalaya Somali Trade House waad aqbashay shuruudahan.',
  'pub.terms_p2': 'Xisaabku waa mid shakhsi — ilaali furitaanka, ha la wadaagin.',
  'pub.terms_p3': 'Nuxurka iyo alaabtu waa teenno.',
  'pub.terms_p4': 'Waanu cusboonaysiin karnaa shuruudahan — isticmaalkaagu wuu xulaa.',
  'pub.privacy_title': 'Siyaasadda asturnaanta',
  'pub.privacy_p1': 'Waxaan ururinnaa macluumaadka loo baahan yahay xisaabkaaga.',
  'pub.privacy_p2': 'Ma iibin doonto macluumaadkaaga.',
  'pub.privacy_p3': 'Waa ku codsan kartaa nuqulka ama tirtirida xogtaada.',
  'pub.privacy_p4': 'Siyaasaddani waa la cusboonaysiin karaa.',
  'pub.refund_title': 'Siyaasadda celinta lacagta',
  'pub.refund_p1': 'Celinta lacagta buuxda waa la codsan karaa 7 maalmood gudahood.',
  'pub.refund_p2': 'Ka dib 30%, celinta waa la eegi karaa.',
  'pub.refund_p3': 'Si aad u codsato celinta, la xiriir order ID-gaaga.',
};

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const block = Object.entries(KEYS)
  .map(([k, v]) => `  '${k}': '${esc(v)}',`)
  .join('\n');

const soStart = src.indexOf('const so: Dict = {');
const soEnd = src.indexOf('\n};', soStart);
if (soStart === -1 || soEnd === -1) throw new Error('so dict not found');
const out = src.slice(0, soEnd) + '\n\n  // Public website — contact & legal (Phase 2)\n' + block + src.slice(soEnd);
fs.writeFileSync(p, out);
console.log(`inserted ${Object.keys(KEYS).length} so keys`);
