// كل ما يُحفظ في نضرة: الأحاديث الأربعون، وأقوال السنن. الحفظ والمراجعة يعملان على الاثنين بلا فرق.

import { HADITHS, type Hadith } from './content';
import { SAYINGS } from './sunnah';

export const MEMORIZABLE: Hadith[] = [...HADITHS, ...SAYINGS];
const byId = new Map(MEMORIZABLE.map((h) => [h.id, h]));
const byN = new Map(MEMORIZABLE.map((h) => [h.n, h]));

export const textById = (id: string) => byId.get(id);
export const textByN = (n: number) => byN.get(n);
