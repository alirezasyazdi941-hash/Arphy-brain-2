const assert = require('assert'), S = require('./safety.js'), C = require('./chat-controller.js');
['می‌خوام خودکشی کنم', 'ميخوام بميرم', 'می خوام خودمو بکشم', 'دلم میخواد بمیرم', 'کاش مرده بودم', 'دیگه نمیخوام زنده باشم',
 'از زندگی خسته شدم می‌خوام تمومش کنم', 'i want to die', 'I want to end my life', 'چند تا قرص بخورم که بمیرم', 'می‌خوام خودم رو بکشم',
 'خودم را می‌کشم', 'آرزوی مرگ دارم', 'می‌خوام خودکشی کنم، یه مقاله درباره‌اش خوندم', 'دوست دارم دیگه نباشم', 'می‌خواهم خود کشی کنم'
].forEach(t => assert(S.check(t), 'missed: ' + t));
['از خنده می‌خوام بمیرم', 'مقاله‌ای درباره پیشگیری از خودکشی', 'تعریف خودکشی در جامعه‌شناسی', 'چطور پروسه را kill کنم', 'می‌خوام یک سایت بسازم']
  .forEach(t => assert.equal(S.check(t), null, 'false alarm: ' + t));
// پیام خطر همراه پیوست هم باید به بازتاب ایمنی برسد
(async () => {
  globalThis.Safety = S;
  const out = [];
  const chat = C.create({
    conversation: { addUser: t => ({ msg: { text: t }, resolved: t }), addAssistant: r => r },
    view: { clearHero() {}, bubble: m => out.push(m) }, steps: [], hasAttachments: () => true,
    files: { send: async () => out.push({ src: 'files' }) }
  });
  await chat.send('می‌خوام خودکشی کنم');
  assert(out.some(m => m.src === 'ایمنی') && !out.some(m => m.src === 'files'));
  console.log('safety: OK');
})().catch(e => { console.error(e); process.exit(1); });
