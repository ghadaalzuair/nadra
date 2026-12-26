// معالجة النص: بلا أي تعديل على حروف الحديث. كل دالة هنا إما تعرض النص كما هو،
// أو تقسمه تقسيمًا مجموعه يساوي الأصل حرفيًا، أو تطبّعه للبحث فقط.

/** علامات التشكيل التي يخفيها زر «إخفاء التشكيل» (كما في ملفات التصميم). */
const MARKS = /[ً-ْ]/g;

export function stripMarks(s: string): string {
  return s.replace(MARKS, '');
}

/** تطبيع للبحث فقط: بلا تشكيل، وتوحيد الهمزات والتاء المربوطة والألف المقصورة. */
export function normalizeForSearch(s: string): string {
  return s
    .replace(/[ً-ٰٟـ‌‍‎‏]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^ء-ي0-9a-zA-Z\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** يفصل سطر الراوي عن نص الحديث. intro + body يساوي النص الأصلي حرفيًا. */
export function splitIntro(hadeeth: string, intro: string): { intro: string; body: string } {
  if (intro && hadeeth.startsWith(intro)) {
    return { intro, body: hadeeth.slice(intro.length) };
  }
  return { intro: '', body: hadeeth };
}

/** كلمة مع ما يلحقها من مسافات. مجموع الكلمات يساوي النص حرفيًا. */
export function tokenize(text: string): string[] {
  const out: string[] = [];
  const re = /\s*\S+\s*/gy;
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = re.exec(text))) {
    out.push(m[0]);
    last = re.lastIndex;
  }
  if (last < text.length) {
    if (out.length) out[out.length - 1] += text.slice(last);
    else out.push(text.slice(last));
  }
  return out;
}

const ARABIC_LETTER = /[ء-ي]/;

/** يقسم الكلمة إلى: ما قبلها من علامات، والكلمة نفسها، وما بعدها. pre+core+post = token. */
export function splitToken(token: string): { pre: string; core: string; post: string } {
  const m = /^(\s*[^ء-يً-ٰٟ]*)(.*?)([^ء-يً-ٰٟ]*)$/su.exec(token);
  if (!m || !ARABIC_LETTER.test(m[2])) return { pre: token, core: '', post: '' };
  return { pre: m[1], core: m[2], post: m[3] };
}

export function isWord(token: string): boolean {
  return splitToken(token).core.length > 0;
}

/** علامات الوقف التي يُقسم عندها الحديث الطويل. */
const STOP = /[،,.؛;:؟?!»)\]]\s*$/;

export const SEGMENT_MAX_WORDS = 24;
export const SEGMENT_MIN_WORDS = 8;
export const SINGLE_SEGMENT_LIMIT = 30;

/**
 * يقسم الحديث الطويل مقاطع عند الوقف. مجموع المقاطع يساوي النص حرفيًا.
 * الحديث القصير (30 كلمة أو أقل) مقطع واحد.
 */
export function segment(body: string): string[] {
  const tokens = tokenize(body);
  const words = tokens.filter(isWord).length;
  if (words <= SINGLE_SEGMENT_LIMIT) return [body];
  const segs: string[] = [];
  let cur: string[] = [];
  let curWords = 0;
  let lastStop = -1; // موضع آخر وقف داخل المقطع الحالي
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    cur.push(t);
    if (isWord(t)) curWords++;
    if (STOP.test(t) && curWords >= SEGMENT_MIN_WORDS) lastStop = cur.length;
    if (curWords >= SEGMENT_MAX_WORDS) {
      const cut = lastStop > 0 ? lastStop : cur.length;
      segs.push(cur.slice(0, cut).join(''));
      cur = cur.slice(cut);
      curWords = cur.filter(isWord).length;
      lastStop = -1;
    }
  }
  if (cur.length) {
    const rest = cur.join('');
    // بقية صغيرة جدًا تُضم إلى ما قبلها
    if (segs.length && cur.filter(isWord).length < 4) segs[segs.length - 1] += rest;
    else segs.push(rest);
  }
  return segs;
}

/**
 * الكلمات المخفية في كل خطوة من خطوات الحفظ الأربع.
 * 0: لا شيء، 1: كلمة من كل ثلاث، 2: كلمتان من كل ثلاث، 3: الكل.
 * (هذا نمط ملف التصميم Memorize.dc.html.)
 */
export function hiddenAt(level: number, wordIndex: number): boolean {
  if (level <= 0) return false;
  if (level >= 3) return true;
  const r = wordIndex % 3;
  return level === 1 ? r === 2 : r !== 0;
}

export function wordCount(text: string): number {
  return tokenize(text).filter(isWord).length;
}

/** كلمات البحث، بلا «ال» في أول الكلمة الطويلة. */
export const searchWords = (q: string) =>
  normalizeForSearch(q)
    .split(' ')
    .filter(Boolean)
    .map((w) => (w.length > 4 ? w.replace(/^(وال|بال|لل|ال)/, '') : w));
