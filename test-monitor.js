const assert = require('assert'), M = require('./monitor.js'), R = require('./reader.js');
const w = (text, confidence) => ({ text, confidence });
const r = M.clean('دبیران ریاضی و i دانشجویان GT را یاری می‌دهد', [w('i', 20), w('GT', 31)]);
assert(!/i|GT/.test(r.text) && r.removed === 2);
const keep = 'برای ماشین M داریم x < 1 و رشته ws';
assert.strictEqual(M.clean(keep, [w('ws', 93), w('x', 40)]).text, keep);
assert.strictEqual(M.clean('this is al fine', []).text, 'this is al fine');
assert(M.noisy('جدول با ENE AEE BN EN se Ss INE نشان دهید'));
const toc = 'تمرینات تکمیلی۴۵۲\nفصل ۹ توابع ۵۵۰\nمقدماتی ۴۵۶\nمجموعیابی ۴۸۰\nخلاصه و مروری ۵۰۷\nروابط بازگشتی ۵۸۱';
assert(M.isToc(toc) && !M.isToc('یک متن عادی درباره‌ی گراف.\nسطر دوم\nسطر سوم\nسطر چهارم\nسطر پنجم\nسطر ششم'));
const d = R.parse([{ n: 1, text: toc }, { n: 2, text: 'درخت گرافی همبند است که هیچ دوری در آن وجود ندارد.' }]);
assert(d.sents.length === 1 && d.sents[0].page === 2);
console.log('monitor: OK');
// نقشه: هیچ برچسب تعریف‌نشده و هیچ هم‌پوشانی
const A = require('./anatomy.js'), svg = require('./brain-map.js').svg('cinema');
assert(!svg.includes('undefined'));
for (const a of A.ORGANS) for (const b of A.ORGANS) assert(a === b || Math.hypot(a.x - b.x, a.y - b.y) >= 90, a.id + ' ' + b.id);
console.log('map: OK');
