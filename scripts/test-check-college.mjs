// Name matching (Check My College) and scoring (Campus Insider). Run: node scripts/test-check-college.mjs
import assert from 'node:assert';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const load = (file, name) => {
  const src = read(file), a = src.indexOf(`const ${name}={`), b = src.indexOf("if(typeof document!=='undefined')", a);
  return new Function(src.slice(a, b) + `return ${name}`)();
};
const Check = load('tools/check-my-college.html', 'Check'), Compare = load('tools/campus-insider.html', 'Compare');

const page = read('tools/check-my-college.html');
const fakes = [...page.match(/<table id="fakes">.*?<\/table>/s)[0].matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map(m => m[2].replace(/&amp;/g, '&'));
assert.equal(fakes.length, 32);

// every listed name is caught when typed as written, and in lower case
for (const n of fakes) assert.ok(Check.fake(n, fakes).exact.includes(n), n);
assert.equal(Check.fake('commercial university ltd', fakes).exact.length, 1);
assert.equal(Check.fake('Magic and Art University', fakes).exact.length, 1);
assert.equal(Check.fake('Vocational University', fakes).exact.length, 1); // listed as "Vocational University, Delhi"
// a genuine name that shares a word is shown as similar, never as listed
const christ = Check.fake('Christ University', fakes);
assert.equal(christ.exact.length, 0);
assert.deepEqual(christ.similar, ['Christ New Testament Deemed University']);
for (const n of ['IIM Ahmedabad', 'Lovely Professional University', 'University of Delhi', 'Indian Institute of Technology Delhi', 'University'])
  assert.deepEqual(Check.fake(n, fakes), { exact: [], similar: [] }, n);

// government list search
assert.ok(Check.hit('IIM Ahmedabad', 'INDIAN INSTITUTE OF MANAGEMENT AHMEDABAD Ahmadabad'));
assert.ok(Check.hit('shri ram commerce', 'Shri Ram College of Commerce North Delhi'));
assert.ok(!Check.hit('vit', 'K. D. Gavit Nursing College Nandurbar'));
assert.ok(!Check.hit('constructor', 'Some College Pune'));

// scoring, worked by hand: (8*3+6*2+7+5)/7 = 6.857; (6*3+8*2+6+8)/7 = 6.857
assert.equal(Compare.total([8, 6, 7, 5], [3, 2, 1, 1]), 6.9);
assert.equal(Compare.total([6, 8, 6, 8], [3, 2, 1, 1]), 6.9);
assert.equal(Compare.total([9, 9, 9, 9], [1, 2, 3, 1]), 9);
assert.equal(Compare.total([10, '', 4, ''].map(Number), [3, 2, 1, 1]), 8.5); // blanks left out: (30+4)/4
assert.equal(Compare.total([0, 0, 0, 0], [2, 2, 2, 2]), null);
assert.equal(Compare.years(8, 5), 1.6);
assert.equal(Compare.years(4, 0), null);
// pay or wait
const Pay=load('tools/check-my-college.html','Pay');
assert.equal(Pay.proofs.length,7); // Campus Insider prints "of 7"
assert.equal(Pay.result([],false).level,'wait');
assert.equal(Pay.result([],false).need.length,5);
assert.equal(Pay.result([1,1,1,1,1],false).level,'ok');
assert.equal(Pay.result([1,1,1,1,1],true).level,'stop');
assert.equal(Pay.result([1,1,2,1,1],false).level,'stop');
assert.equal(Pay.result([1,1,1,1,1,0,2],false).level,'wait');
assert.equal(Pay.result([1,1,1,1,1,1,1],false).seen,7);
// refund, worked by hand for Rs 2,00,000 and last date 31 August 2027
const back=(d,fee=200000)=>Pay.refund(fee,'2027-08-31',d).back;
assert.equal(back('2027-08-10'),195000);assert.equal(back('2027-08-16'),195000); // 15 days before
assert.equal(back('2027-08-17'),180000);assert.equal(back('2027-08-31'),180000);
assert.equal(back('2027-09-01'),160000);assert.equal(back('2027-09-15'),160000);
assert.equal(back('2027-09-16'),100000);assert.equal(back('2027-09-30'),100000);
assert.equal(back('2027-10-01'),0);
assert.equal(back('2027-07-01',60000),57000); // 5% is below the Rs 5,000 cap
assert.equal(Pay.refund(0,'2027-08-31','2027-08-01'),null);assert.equal(Pay.refund(1000,'','2027-08-01'),null);
assert.deepEqual(Pay.steps('2027-08-31').map(x=>x.by),['2027-08-16','2027-08-31','2027-09-15','2027-09-30']);
console.log('check-college tests passed');
