/**
 * Quran reference data and pure helpers for the Memorization page.
 * Mirrors the backend reference (src/shared/quran.ts): 114 surahs, 6236 verses.
 * A record is a RANGE: (startSurahNumber, startVerse) -> (endSurahNumber, endVerse),
 * and the range may span several surahs.
 */

// [Arabic name, number of ayahs] — index + 1 is the surah number.
const SURAH_DATA = [
  ["الفاتحة", 7], ["البقرة", 286], ["آل عمران", 200], ["النساء", 176], ["المائدة", 120],
  ["الأنعام", 165], ["الأعراف", 206], ["الأنفال", 75], ["التوبة", 129], ["يونس", 109],
  ["هود", 123], ["يوسف", 111], ["الرعد", 43], ["إبراهيم", 52], ["الحجر", 99],
  ["النحل", 128], ["الإسراء", 111], ["الكهف", 110], ["مريم", 98], ["طه", 135],
  ["الأنبياء", 112], ["الحج", 78], ["المؤمنون", 118], ["النور", 64], ["الفرقان", 77],
  ["الشعراء", 227], ["النمل", 93], ["القصص", 88], ["العنكبوت", 69], ["الروم", 60],
  ["لقمان", 34], ["السجدة", 30], ["الأحزاب", 73], ["سبأ", 54], ["فاطر", 45],
  ["يس", 83], ["الصافات", 182], ["ص", 88], ["الزمر", 75], ["غافر", 85],
  ["فصلت", 54], ["الشورى", 53], ["الزخرف", 89], ["الدخان", 59], ["الجاثية", 37],
  ["الأحقاف", 35], ["محمد", 38], ["الفتح", 29], ["الحجرات", 18], ["ق", 45],
  ["الذاريات", 60], ["الطور", 49], ["النجم", 62], ["القمر", 55], ["الرحمن", 78],
  ["الواقعة", 96], ["الحديد", 29], ["المجادلة", 22], ["الحشر", 24], ["الممتحنة", 13],
  ["الصف", 14], ["الجمعة", 11], ["المنافقون", 11], ["التغابن", 18], ["الطلاق", 12],
  ["التحريم", 12], ["الملك", 30], ["القلم", 52], ["الحاقة", 52], ["المعارج", 44],
  ["نوح", 28], ["الجن", 28], ["المزمل", 20], ["المدثر", 56], ["القيامة", 40],
  ["الإنسان", 31], ["المرسلات", 50], ["النبأ", 40], ["النازعات", 46], ["عبس", 42],
  ["التكوير", 29], ["الانفطار", 19], ["المطففين", 36], ["الانشقاق", 25], ["البروج", 22],
  ["الطارق", 17], ["الأعلى", 19], ["الغاشية", 26], ["الفجر", 30], ["البلد", 20],
  ["الشمس", 15], ["الليل", 21], ["الضحى", 11], ["الشرح", 8], ["التين", 8],
  ["العلق", 19], ["القدر", 5], ["البينة", 8], ["الزلزلة", 8], ["العاديات", 11],
  ["القارعة", 11], ["التكاثر", 8], ["العصر", 3], ["الهمزة", 9], ["الفيل", 5],
  ["قريش", 4], ["الماعون", 7], ["الكوثر", 3], ["الكافرون", 6], ["النصر", 3],
  ["المسد", 5], ["الإخلاص", 4], ["الفلق", 5], ["الناس", 6],
];

/** @type {{number:number, name:string, ayahCount:number}[]} */
export const SURAHS = SURAH_DATA.map(([name, ayahCount], index) => ({
  number: index + 1,
  name,
  ayahCount,
}));

export const TOTAL_AYAHS = SURAHS.reduce((sum, s) => sum + s.ayahCount, 0); // 6236

/** @returns {{number:number,name:string,ayahCount:number}|null} */
export const getSurah = (number) => SURAHS[Number(number) - 1] ?? null;

/** Memorization types — must match the API contract. */
export const MEMORIZATION_TYPES = { NEW: "NEW", REVISION: "REVISION" };

export const MEMORIZATION_TYPE_LABELS = {
  NEW: "حفظ جديد",
  REVISION: "مراجعة",
};

/** Evaluation scale accepted by the backend (integer 1–5, optional). */
export const EVALUATION_SCALE = { min: 1, max: 5 };

/**
 * Mirrors the backend rules (verseRangeError) so errors show before the request.
 * @returns {string|null} Arabic message, or null when the range is valid.
 */
export function verseRangeError(startSurah, startVerse, endSurah, endVerse) {
  const s = getSurah(startSurah);
  const e = getSurah(endSurah);
  if (!s || !e) return "يرجى اختيار السورة";
  if (![startVerse, endVerse].every((v) => Number.isInteger(v) && v >= 1)) {
    return "يرجى إدخال أرقام الآيات (1 فأكثر)";
  }
  if (startSurah > endSurah) return "سورة البداية يجب ألا تكون بعد سورة النهاية";
  if (startVerse > s.ayahCount) return `سورة ${s.name} تحتوي على ${s.ayahCount} آية`;
  if (endVerse > e.ayahCount) return `سورة ${e.name} تحتوي على ${e.ayahCount} آية`;
  if (startSurah === endSurah && startVerse > endVerse) {
    return "آية البداية يجب أن تكون قبل آية النهاية أو مساوية لها";
  }
  return null;
}

/** Splits a (possibly multi-surah) range into per-surah [surah, from, to] intervals. */
function toIntervals(r) {
  if (r.startSurahNumber === r.endSurahNumber) {
    return [[r.startSurahNumber, r.startVerse, r.endVerse]];
  }
  const out = [[r.startSurahNumber, r.startVerse, getSurah(r.startSurahNumber).ayahCount]];
  for (let n = r.startSurahNumber + 1; n < r.endSurahNumber; n += 1) {
    out.push([n, 1, getSurah(n).ayahCount]);
  }
  out.push([r.endSurahNumber, 1, r.endVerse]);
  return out;
}

/**
 * Counts DISTINCT memorized verses by merging overlapping ranges per surah, so
 * re-recording the same verses never inflates progress. O(n log n).
 * @param {{startSurahNumber:number,startVerse:number,endSurahNumber:number,endVerse:number}[]} records NEW records
 */
export function countMemorizedVerses(records) {
  const bySurah = new Map();
  for (const r of records) {
    for (const [surah, from, to] of toIntervals(r)) {
      if (!bySurah.has(surah)) bySurah.set(surah, []);
      bySurah.get(surah).push([from, to]);
    }
  }

  let total = 0;
  for (const ranges of bySurah.values()) {
    ranges.sort((a, b) => a[0] - b[0]);
    let [curFrom, curTo] = ranges[0];
    for (let i = 1; i < ranges.length; i += 1) {
      const [from, to] = ranges[i];
      if (from <= curTo + 1) {
        curTo = Math.max(curTo, to);
      } else {
        total += curTo - curFrom + 1;
        [curFrom, curTo] = [from, to];
      }
    }
    total += curTo - curFrom + 1;
  }
  return total;
}

/** "البقرة 1 ← 10" for one surah, "البقرة 250 ← آل عمران 5" across surahs. */
export function formatRange(r) {
  const s = getSurah(r.startSurahNumber)?.name ?? "";
  const e = getSurah(r.endSurahNumber)?.name ?? "";
  return r.startSurahNumber === r.endSurahNumber
    ? `${s} ${r.startVerse} – ${r.endVerse}`
    : `${s} ${r.startVerse} ← ${e} ${r.endVerse}`;
}

/**
 * Summary of one student's NEW records (newest first), used by the progress cards.
 * Progress = distinct memorized verses / 6236 (overlaps are merged).
 * Do not use the backend /progress endpoint for this: it counts recorded activity,
 * not unique verses.
 */
export function summarizeNewRecords(records) {
  const latest = records[0] ?? null;
  const memorizedVerses = countMemorizedVerses(records);
  return {
    currentSurahNumber: latest?.endSurahNumber ?? null,
    currentVerse: latest?.endVerse ?? null,
    memorizedVerses,
    progressPercent:
      memorizedVerses > 0
        ? Math.max(1, Math.round((memorizedVerses / TOTAL_AYAHS) * 100))
        : 0,
    sessionsCount: records.length,
    lastSessionDate: latest?.sessionDate ?? null,
  };
}