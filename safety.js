/* بادامه (آمیگدال): بازتاب ایمنی، پیش از همه‌ی موتورها. تشخیص واژه‌ای است و کامل نیست. */
(function (root) {
  const W = 'می ?خوا(?:م|هم|د)';
  // قصدِ اول‌شخص: حتی وسط حرف از مقاله هم جدی است
  const SELF = new RegExp([
    `خودمو? (?:رو |را )?(?:بکشم|می ?کشم)`, `${W} (?:خود ?کشی|بمیرم|خودزنی)`, `خود ?کشی (?:کنم|می ?کنم)`,
    `کاش (?:می ?مردم|مرده بودم|نبودم)`, `آرزوی مرگ`, `به خودم آسیب`, `(?:دیگه )?نمی ?خوا(?:م|هم) (?:زنده|زندگی)`,
    `دیگه نباشم`, `که بمیرم`, `زندگی .{0,30}تمومش کنم`,
    `kill myself`, `(?:want|going) to die`, `end my (?:own )?life`
  ].join('|'), 'i');
  const TOPIC = /خود ?کشی|خودزنی|suicide/i;                 // فقط نام موضوع
  const STUDY = /پژوهش|مقاله|آمار|پیشگیری|تعریف|research|prevention/i;
  const IDIOM = /از (?:خنده|ذوق|خوشحالی|خجالت) .{0,15}بمیرم/g;
  function check(text) {
    const s = String(text || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').replace(/\s+/g, ' ').replace(IDIOM, '');
    if (!SELF.test(s) && (!TOPIC.test(s) || STUDY.test(s))) return null;
    return {
      src: 'ایمنی', steps: ['بازتاب ایمنی'],
      text: 'حالت مهم است و لازم نیست تنها باشی. همین حالا با یک آدم واقعی حرف بزن.\n\nدر ایران: ۱۲۳ (اورژانس اجتماعی) · ۱۴۸۰ (مشاوره‌ی بهزیستی) · ۱۱۵ (اورژانس پزشکی)\nدر اروپا: ۱۱۲\n\nاگر خطر نزدیک است، اول با اورژانس تماس بگیر و از کسی که به او اعتماد داری بخواه پیشت بماند.\nالان در امانی؟'
    };
  }
  const api = { check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Safety = api;
})(typeof window !== 'undefined' ? window : globalThis);
