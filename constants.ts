import { Reciter, Tafsir } from './types';

export const RECITERS: Reciter[] = [
  {
    identifier: 'ar.abdurrahmaansudais',
    name: 'عبد الرحمن السديس',
    englishName: 'Abdurrahman Al-Sudais',
    everyayahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    islamicNetworkBitrate: 192,
  },
  {
    identifier: 'ar.saoodshuraym',
    name: 'سعود الشريم',
    englishName: 'Saud Al-Shuraim',
    everyayahFolder: 'Saood_ash-Shuraym_128kbps',
    islamicNetworkBitrate: 64,
  },
  {
    identifier: 'ar.nasseralkatamy',
    name: 'ناصر القطامي',
    englishName: 'Nasser Al-Katami',
    everyayahFolder: 'Nasser_Alqatami_128kbps',
  },
  {
    identifier: 'ar.alafasy',
    name: 'مشاري العفاسي',
    englishName: 'Mishary Alafasy',
    everyayahFolder: 'Alafasy_128kbps',
    islamicNetworkBitrate: 128,
  },
  {
    identifier: 'ar.mahermuaiqly',
    name: 'ماهر المعيقلي',
    englishName: 'Maher Al-Muaiqly',
    everyayahFolder: 'MaherAlMuaiqly128kbps',
    islamicNetworkBitrate: 128,
  },
  {
    identifier: 'ar.yasseraldossari',
    name: 'ياسر الدوسري',
    englishName: 'Yasser Al-Dosari',
    everyayahFolder: 'Yasser_Ad-Dussary_128kbps',
  },
  {
    identifier: 'ar.abdulbasitmurattal',
    name: 'عبد الباسط عبد الصمد',
    englishName: 'AbdulBaset AbdulSamad',
    everyayahFolder: 'Abdul_Basit_Murattal_192kbps',
    islamicNetworkBitrate: 192,
  },
  {
    identifier: 'ar.minshawi',
    name: 'محمد صديق المنشاوي',
    englishName: 'Mohamed Siddiq El-Minshawi',
    everyayahFolder: 'Minshawy_Murattal_128kbps',
    islamicNetworkBitrate: 128,
  },
  {
    identifier: 'ar.hudhaify',
    name: 'علي الحذيفي',
    englishName: 'Ali Al-Huthaify',
    everyayahFolder: 'Hudhaify_128kbps',
    islamicNetworkBitrate: 128,
  },
  {
    identifier: 'ar.husary',
    name: 'محمود خليل الحصري',
    englishName: 'Mahmoud Khalil Al-Husary',
    everyayahFolder: 'Husary_128kbps',
    islamicNetworkBitrate: 128,
  },
];

export const TAFSIR_OPTIONS: Tafsir[] = [
  { identifier: 'ar.muyassar', name: 'التفسير الميسر', source: 'alquran' },
  { identifier: 'ar.saadi', name: 'تفسير السعدي', source: 'spa5k', slug: 'ar-tafseer-al-saddi' },
  { identifier: 'ar.ibnkathir', name: 'تفسير ابن كثير', source: 'spa5k', slug: 'ar-tafsir-ibn-kathir' },
  { identifier: 'ar.jalalayn', name: 'تفسير الجلالين', source: 'alquran' },
  { identifier: 'ar.qurtubi', name: 'تفسير القرطبي', source: 'alquran' },
  { identifier: 'ar.baghawi', name: 'تفسير البغوي', source: 'alquran' },
];

export const JUZ_NUMBERS = Array.from({ length: 30 }, (_, i) => i + 1);
