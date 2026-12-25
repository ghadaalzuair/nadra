// صياغات عربية للأعداد والأوقات، من بيانات المستخدم الفعلية.

const WORDS = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];

/** «ثلاثة أحاديث تنتظر أن تتذكرها» */
export function waitingTitle(n: number): string {
  if (n === 1) return 'حديث واحد ينتظر أن تتذكره';
  if (n === 2) return 'حديثان ينتظران أن تتذكرهما';
  if (n <= 10) return `${WORDS[n]} أحاديث تنتظر أن تتذكرها`;
  return `${n} حديثًا تنتظر أن تتذكرها`;
}

/** «4 أحاديث»، «حديثان»، «حديث واحد» */
export function hadithCount(n: number): string {
  if (n === 1) return 'حديث واحد';
  if (n === 2) return 'حديثان';
  if (n <= 10) return `${n} أحاديث`;
  return `${n} حديثًا`;
}

export function stableTitle(n: number): string {
  if (n === 0) return 'لم يثبت معك حديث بعد';
  if (n === 1) return 'ثبت معك حديث واحد';
  if (n === 2) return 'ثبت معك حديثان';
  return `ثبت معك ${hadithCount(n)}`;
}

export function reviewButton(n: number): string {
  if (n === 1) return 'راجع الحديث';
  if (n === 2) return 'راجع الحديثين';
  return `راجع ${hadithCount(n)}`;
}

export function minutesLabel(m: number): string {
  if (m <= 1) return 'نحو دقيقة';
  if (m === 2) return 'نحو دقيقتين';
  if (m <= 10) return `نحو ${m} دقائق`;
  return `نحو ${m} دقيقة`;
}

export function paceLabel(p: number): string {
  return p <= 10 ? `${p} دقائق` : `${p} دقيقة`;
}

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const weekday = (d: Date) => DAYS[d.getDay()];

/** «9:00 م» من «21:00» */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`;
}

/** «اليوم»، «أمس»، «قبل يومين»، «قبل 5 أيام» */
export function ago(iso: string, now: Date): string {
  const a = new Date(iso);
  const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const days = Math.round((d0 - d1) / 86_400_000);
  if (days <= 0) return 'اليوم';
  if (days === 1) return 'أمس';
  if (days === 2) return 'قبل يومين';
  if (days <= 10) return `قبل ${days} أيام`;
  return `قبل ${days} يومًا`;
}

/** «غدًا»، «بعد يومين»، «بعد 5 أيام» */
export function whenDue(iso: string, now: Date): string {
  const a = new Date(iso);
  const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const days = Math.round((d1 - d0) / 86_400_000);
  if (days <= 0) return 'اليوم';
  if (days === 1) return 'غدًا';
  if (days === 2) return 'بعد يومين';
  if (days <= 10) return `بعد ${days} أيام`;
  return `بعد ${days} يومًا`;
}
