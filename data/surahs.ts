export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  revelationType: 'مكية' | 'مدنية';
  ayahCount: number;
  startJuz: number;
  startAyahNumber: number;
}

export const SURAHS: SurahMeta[] = [
  {
    "number": 1,
    "name": "سورة الفاتحة",
    "englishName": "Al-Faatiha",
    "revelationType": "مكية",
    "ayahCount": 7,
    "startJuz": 1,
    "startAyahNumber": 1
  },
  {
    "number": 2,
    "name": "سورة البقرة",
    "englishName": "Al-Baqara",
    "revelationType": "مدنية",
    "ayahCount": 286,
    "startJuz": 1,
    "startAyahNumber": 8
  },
  {
    "number": 3,
    "name": "سورة آل عمران",
    "englishName": "Aal-i-Imraan",
    "revelationType": "مدنية",
    "ayahCount": 200,
    "startJuz": 3,
    "startAyahNumber": 294
  },
  {
    "number": 4,
    "name": "سورة النساء",
    "englishName": "An-Nisaa",
    "revelationType": "مدنية",
    "ayahCount": 176,
    "startJuz": 4,
    "startAyahNumber": 494
  },
  {
    "number": 5,
    "name": "سورة المائدة",
    "englishName": "Al-Maaida",
    "revelationType": "مدنية",
    "ayahCount": 120,
    "startJuz": 6,
    "startAyahNumber": 670
  },
  {
    "number": 6,
    "name": "سورة الأنعام",
    "englishName": "Al-An'aam",
    "revelationType": "مكية",
    "ayahCount": 165,
    "startJuz": 7,
    "startAyahNumber": 790
  },
  {
    "number": 7,
    "name": "سورة الأعراف",
    "englishName": "Al-A'raaf",
    "revelationType": "مكية",
    "ayahCount": 206,
    "startJuz": 8,
    "startAyahNumber": 955
  },
  {
    "number": 8,
    "name": "سورة الأنفال",
    "englishName": "Al-Anfaal",
    "revelationType": "مدنية",
    "ayahCount": 75,
    "startJuz": 9,
    "startAyahNumber": 1161
  },
  {
    "number": 9,
    "name": "سورة التوبة",
    "englishName": "At-Tawba",
    "revelationType": "مدنية",
    "ayahCount": 129,
    "startJuz": 10,
    "startAyahNumber": 1236
  },
  {
    "number": 10,
    "name": "سورة يونس",
    "englishName": "Yunus",
    "revelationType": "مكية",
    "ayahCount": 109,
    "startJuz": 11,
    "startAyahNumber": 1365
  },
  {
    "number": 11,
    "name": "سورة هود",
    "englishName": "Hud",
    "revelationType": "مكية",
    "ayahCount": 123,
    "startJuz": 11,
    "startAyahNumber": 1474
  },
  {
    "number": 12,
    "name": "سورة يوسف",
    "englishName": "Yusuf",
    "revelationType": "مكية",
    "ayahCount": 111,
    "startJuz": 12,
    "startAyahNumber": 1597
  },
  {
    "number": 13,
    "name": "سورة الرعد",
    "englishName": "Ar-Ra'd",
    "revelationType": "مدنية",
    "ayahCount": 43,
    "startJuz": 13,
    "startAyahNumber": 1708
  },
  {
    "number": 14,
    "name": "سورة إبراهيم",
    "englishName": "Ibrahim",
    "revelationType": "مكية",
    "ayahCount": 52,
    "startJuz": 13,
    "startAyahNumber": 1751
  },
  {
    "number": 15,
    "name": "سورة الحجر",
    "englishName": "Al-Hijr",
    "revelationType": "مكية",
    "ayahCount": 99,
    "startJuz": 14,
    "startAyahNumber": 1803
  },
  {
    "number": 16,
    "name": "سورة النحل",
    "englishName": "An-Nahl",
    "revelationType": "مكية",
    "ayahCount": 128,
    "startJuz": 14,
    "startAyahNumber": 1902
  },
  {
    "number": 17,
    "name": "سورة الإسراء",
    "englishName": "Al-Israa",
    "revelationType": "مكية",
    "ayahCount": 111,
    "startJuz": 15,
    "startAyahNumber": 2030
  },
  {
    "number": 18,
    "name": "سورة الكهف",
    "englishName": "Al-Kahf",
    "revelationType": "مكية",
    "ayahCount": 110,
    "startJuz": 15,
    "startAyahNumber": 2141
  },
  {
    "number": 19,
    "name": "سورة مريم",
    "englishName": "Maryam",
    "revelationType": "مكية",
    "ayahCount": 98,
    "startJuz": 16,
    "startAyahNumber": 2251
  },
  {
    "number": 20,
    "name": "سورة طه",
    "englishName": "Taa-Haa",
    "revelationType": "مكية",
    "ayahCount": 135,
    "startJuz": 16,
    "startAyahNumber": 2349
  },
  {
    "number": 21,
    "name": "سورة الأنبياء",
    "englishName": "Al-Anbiyaa",
    "revelationType": "مكية",
    "ayahCount": 112,
    "startJuz": 17,
    "startAyahNumber": 2484
  },
  {
    "number": 22,
    "name": "سورة الحج",
    "englishName": "Al-Hajj",
    "revelationType": "مدنية",
    "ayahCount": 78,
    "startJuz": 17,
    "startAyahNumber": 2596
  },
  {
    "number": 23,
    "name": "سورة المؤمنون",
    "englishName": "Al-Muminoon",
    "revelationType": "مكية",
    "ayahCount": 118,
    "startJuz": 18,
    "startAyahNumber": 2674
  },
  {
    "number": 24,
    "name": "سورة النور",
    "englishName": "An-Noor",
    "revelationType": "مدنية",
    "ayahCount": 64,
    "startJuz": 18,
    "startAyahNumber": 2792
  },
  {
    "number": 25,
    "name": "سورة الفرقان",
    "englishName": "Al-Furqaan",
    "revelationType": "مكية",
    "ayahCount": 77,
    "startJuz": 18,
    "startAyahNumber": 2856
  },
  {
    "number": 26,
    "name": "سورة الشعراء",
    "englishName": "Ash-Shu'araa",
    "revelationType": "مكية",
    "ayahCount": 227,
    "startJuz": 19,
    "startAyahNumber": 2933
  },
  {
    "number": 27,
    "name": "سورة النمل",
    "englishName": "An-Naml",
    "revelationType": "مكية",
    "ayahCount": 93,
    "startJuz": 19,
    "startAyahNumber": 3160
  },
  {
    "number": 28,
    "name": "سورة القصص",
    "englishName": "Al-Qasas",
    "revelationType": "مكية",
    "ayahCount": 88,
    "startJuz": 20,
    "startAyahNumber": 3253
  },
  {
    "number": 29,
    "name": "سورة العنكبوت",
    "englishName": "Al-Ankaboot",
    "revelationType": "مكية",
    "ayahCount": 69,
    "startJuz": 20,
    "startAyahNumber": 3341
  },
  {
    "number": 30,
    "name": "سورة الروم",
    "englishName": "Ar-Room",
    "revelationType": "مكية",
    "ayahCount": 60,
    "startJuz": 21,
    "startAyahNumber": 3410
  },
  {
    "number": 31,
    "name": "سورة لقمان",
    "englishName": "Luqman",
    "revelationType": "مكية",
    "ayahCount": 34,
    "startJuz": 21,
    "startAyahNumber": 3470
  },
  {
    "number": 32,
    "name": "سورة السجدة",
    "englishName": "As-Sajda",
    "revelationType": "مكية",
    "ayahCount": 30,
    "startJuz": 21,
    "startAyahNumber": 3504
  },
  {
    "number": 33,
    "name": "سورة الأحزاب",
    "englishName": "Al-Ahzaab",
    "revelationType": "مدنية",
    "ayahCount": 73,
    "startJuz": 21,
    "startAyahNumber": 3534
  },
  {
    "number": 34,
    "name": "سورة سبأ",
    "englishName": "Saba",
    "revelationType": "مكية",
    "ayahCount": 54,
    "startJuz": 22,
    "startAyahNumber": 3607
  },
  {
    "number": 35,
    "name": "سورة فاطر",
    "englishName": "Faatir",
    "revelationType": "مكية",
    "ayahCount": 45,
    "startJuz": 22,
    "startAyahNumber": 3661
  },
  {
    "number": 36,
    "name": "سورة يس",
    "englishName": "Yaseen",
    "revelationType": "مكية",
    "ayahCount": 83,
    "startJuz": 22,
    "startAyahNumber": 3706
  },
  {
    "number": 37,
    "name": "سورة الصافات",
    "englishName": "As-Saaffaat",
    "revelationType": "مكية",
    "ayahCount": 182,
    "startJuz": 23,
    "startAyahNumber": 3789
  },
  {
    "number": 38,
    "name": "سورة ص",
    "englishName": "Saad",
    "revelationType": "مكية",
    "ayahCount": 88,
    "startJuz": 23,
    "startAyahNumber": 3971
  },
  {
    "number": 39,
    "name": "سورة الزمر",
    "englishName": "Az-Zumar",
    "revelationType": "مكية",
    "ayahCount": 75,
    "startJuz": 23,
    "startAyahNumber": 4059
  },
  {
    "number": 40,
    "name": "سورة غافر",
    "englishName": "Ghafir",
    "revelationType": "مكية",
    "ayahCount": 85,
    "startJuz": 24,
    "startAyahNumber": 4134
  },
  {
    "number": 41,
    "name": "سورة فصلت",
    "englishName": "Fussilat",
    "revelationType": "مكية",
    "ayahCount": 54,
    "startJuz": 24,
    "startAyahNumber": 4219
  },
  {
    "number": 42,
    "name": "سورة الشورى",
    "englishName": "Ash-Shura",
    "revelationType": "مكية",
    "ayahCount": 53,
    "startJuz": 25,
    "startAyahNumber": 4273
  },
  {
    "number": 43,
    "name": "سورة الزخرف",
    "englishName": "Az-Zukhruf",
    "revelationType": "مكية",
    "ayahCount": 89,
    "startJuz": 25,
    "startAyahNumber": 4326
  },
  {
    "number": 44,
    "name": "سورة الدخان",
    "englishName": "Ad-Dukhaan",
    "revelationType": "مكية",
    "ayahCount": 59,
    "startJuz": 25,
    "startAyahNumber": 4415
  },
  {
    "number": 45,
    "name": "سورة الجاثية",
    "englishName": "Al-Jaathiya",
    "revelationType": "مكية",
    "ayahCount": 37,
    "startJuz": 25,
    "startAyahNumber": 4474
  },
  {
    "number": 46,
    "name": "سورة الأحقاف",
    "englishName": "Al-Ahqaf",
    "revelationType": "مكية",
    "ayahCount": 35,
    "startJuz": 26,
    "startAyahNumber": 4511
  },
  {
    "number": 47,
    "name": "سورة محمد",
    "englishName": "Muhammad",
    "revelationType": "مدنية",
    "ayahCount": 38,
    "startJuz": 26,
    "startAyahNumber": 4546
  },
  {
    "number": 48,
    "name": "سورة الفتح",
    "englishName": "Al-Fath",
    "revelationType": "مدنية",
    "ayahCount": 29,
    "startJuz": 26,
    "startAyahNumber": 4584
  },
  {
    "number": 49,
    "name": "سورة الحجرات",
    "englishName": "Al-Hujuraat",
    "revelationType": "مدنية",
    "ayahCount": 18,
    "startJuz": 26,
    "startAyahNumber": 4613
  },
  {
    "number": 50,
    "name": "سورة ق",
    "englishName": "Qaaf",
    "revelationType": "مكية",
    "ayahCount": 45,
    "startJuz": 26,
    "startAyahNumber": 4631
  },
  {
    "number": 51,
    "name": "سورة الذاريات",
    "englishName": "Adh-Dhaariyat",
    "revelationType": "مكية",
    "ayahCount": 60,
    "startJuz": 26,
    "startAyahNumber": 4676
  },
  {
    "number": 52,
    "name": "سورة الطور",
    "englishName": "At-Tur",
    "revelationType": "مكية",
    "ayahCount": 49,
    "startJuz": 27,
    "startAyahNumber": 4736
  },
  {
    "number": 53,
    "name": "سورة النجم",
    "englishName": "An-Najm",
    "revelationType": "مكية",
    "ayahCount": 62,
    "startJuz": 27,
    "startAyahNumber": 4785
  },
  {
    "number": 54,
    "name": "سورة القمر",
    "englishName": "Al-Qamar",
    "revelationType": "مكية",
    "ayahCount": 55,
    "startJuz": 27,
    "startAyahNumber": 4847
  },
  {
    "number": 55,
    "name": "سورة الرحمن",
    "englishName": "Ar-Rahmaan",
    "revelationType": "مدنية",
    "ayahCount": 78,
    "startJuz": 27,
    "startAyahNumber": 4902
  },
  {
    "number": 56,
    "name": "سورة الواقعة",
    "englishName": "Al-Waaqia",
    "revelationType": "مكية",
    "ayahCount": 96,
    "startJuz": 27,
    "startAyahNumber": 4980
  },
  {
    "number": 57,
    "name": "سورة الحديد",
    "englishName": "Al-Hadid",
    "revelationType": "مدنية",
    "ayahCount": 29,
    "startJuz": 27,
    "startAyahNumber": 5076
  },
  {
    "number": 58,
    "name": "سورة المجادلة",
    "englishName": "Al-Mujaadila",
    "revelationType": "مدنية",
    "ayahCount": 22,
    "startJuz": 28,
    "startAyahNumber": 5105
  },
  {
    "number": 59,
    "name": "سورة الحشر",
    "englishName": "Al-Hashr",
    "revelationType": "مدنية",
    "ayahCount": 24,
    "startJuz": 28,
    "startAyahNumber": 5127
  },
  {
    "number": 60,
    "name": "سورة الممتحنة",
    "englishName": "Al-Mumtahana",
    "revelationType": "مدنية",
    "ayahCount": 13,
    "startJuz": 28,
    "startAyahNumber": 5151
  },
  {
    "number": 61,
    "name": "سورة الصف",
    "englishName": "As-Saff",
    "revelationType": "مدنية",
    "ayahCount": 14,
    "startJuz": 28,
    "startAyahNumber": 5164
  },
  {
    "number": 62,
    "name": "سورة الجمعة",
    "englishName": "Al-Jumu'a",
    "revelationType": "مدنية",
    "ayahCount": 11,
    "startJuz": 28,
    "startAyahNumber": 5178
  },
  {
    "number": 63,
    "name": "سورة المنافقون",
    "englishName": "Al-Munaafiqoon",
    "revelationType": "مدنية",
    "ayahCount": 11,
    "startJuz": 28,
    "startAyahNumber": 5189
  },
  {
    "number": 64,
    "name": "سورة التغابن",
    "englishName": "At-Taghaabun",
    "revelationType": "مدنية",
    "ayahCount": 18,
    "startJuz": 28,
    "startAyahNumber": 5200
  },
  {
    "number": 65,
    "name": "سورة الطلاق",
    "englishName": "At-Talaaq",
    "revelationType": "مدنية",
    "ayahCount": 12,
    "startJuz": 28,
    "startAyahNumber": 5218
  },
  {
    "number": 66,
    "name": "سورة التحريم",
    "englishName": "At-Tahrim",
    "revelationType": "مدنية",
    "ayahCount": 12,
    "startJuz": 28,
    "startAyahNumber": 5230
  },
  {
    "number": 67,
    "name": "سورة الملك",
    "englishName": "Al-Mulk",
    "revelationType": "مكية",
    "ayahCount": 30,
    "startJuz": 29,
    "startAyahNumber": 5242
  },
  {
    "number": 68,
    "name": "سورة القلم",
    "englishName": "Al-Qalam",
    "revelationType": "مكية",
    "ayahCount": 52,
    "startJuz": 29,
    "startAyahNumber": 5272
  },
  {
    "number": 69,
    "name": "سورة الحاقة",
    "englishName": "Al-Haaqqa",
    "revelationType": "مكية",
    "ayahCount": 52,
    "startJuz": 29,
    "startAyahNumber": 5324
  },
  {
    "number": 70,
    "name": "سورة المعارج",
    "englishName": "Al-Ma'aarij",
    "revelationType": "مكية",
    "ayahCount": 44,
    "startJuz": 29,
    "startAyahNumber": 5376
  },
  {
    "number": 71,
    "name": "سورة نوح",
    "englishName": "Nooh",
    "revelationType": "مكية",
    "ayahCount": 28,
    "startJuz": 29,
    "startAyahNumber": 5420
  },
  {
    "number": 72,
    "name": "سورة الجن",
    "englishName": "Al-Jinn",
    "revelationType": "مكية",
    "ayahCount": 28,
    "startJuz": 29,
    "startAyahNumber": 5448
  },
  {
    "number": 73,
    "name": "سورة المزمل",
    "englishName": "Al-Muzzammil",
    "revelationType": "مكية",
    "ayahCount": 20,
    "startJuz": 29,
    "startAyahNumber": 5476
  },
  {
    "number": 74,
    "name": "سورة المدثر",
    "englishName": "Al-Muddaththir",
    "revelationType": "مكية",
    "ayahCount": 56,
    "startJuz": 29,
    "startAyahNumber": 5496
  },
  {
    "number": 75,
    "name": "سورة القيامة",
    "englishName": "Al-Qiyaama",
    "revelationType": "مكية",
    "ayahCount": 40,
    "startJuz": 29,
    "startAyahNumber": 5552
  },
  {
    "number": 76,
    "name": "سورة الإنسان",
    "englishName": "Al-Insaan",
    "revelationType": "مدنية",
    "ayahCount": 31,
    "startJuz": 29,
    "startAyahNumber": 5592
  },
  {
    "number": 77,
    "name": "سورة المرسلات",
    "englishName": "Al-Mursalaat",
    "revelationType": "مكية",
    "ayahCount": 50,
    "startJuz": 29,
    "startAyahNumber": 5623
  },
  {
    "number": 78,
    "name": "سورة النبأ",
    "englishName": "An-Naba",
    "revelationType": "مكية",
    "ayahCount": 40,
    "startJuz": 30,
    "startAyahNumber": 5673
  },
  {
    "number": 79,
    "name": "سورة النازعات",
    "englishName": "An-Naazi'aat",
    "revelationType": "مكية",
    "ayahCount": 46,
    "startJuz": 30,
    "startAyahNumber": 5713
  },
  {
    "number": 80,
    "name": "سورة عبس",
    "englishName": "Abasa",
    "revelationType": "مكية",
    "ayahCount": 42,
    "startJuz": 30,
    "startAyahNumber": 5759
  },
  {
    "number": 81,
    "name": "سورة التكوير",
    "englishName": "At-Takwir",
    "revelationType": "مكية",
    "ayahCount": 29,
    "startJuz": 30,
    "startAyahNumber": 5801
  },
  {
    "number": 82,
    "name": "سورة الانفطار",
    "englishName": "Al-Infitaar",
    "revelationType": "مكية",
    "ayahCount": 19,
    "startJuz": 30,
    "startAyahNumber": 5830
  },
  {
    "number": 83,
    "name": "سورة المطففين",
    "englishName": "Al-Mutaffifin",
    "revelationType": "مكية",
    "ayahCount": 36,
    "startJuz": 30,
    "startAyahNumber": 5849
  },
  {
    "number": 84,
    "name": "سورة الانشقاق",
    "englishName": "Al-Inshiqaaq",
    "revelationType": "مكية",
    "ayahCount": 25,
    "startJuz": 30,
    "startAyahNumber": 5885
  },
  {
    "number": 85,
    "name": "سورة البروج",
    "englishName": "Al-Burooj",
    "revelationType": "مكية",
    "ayahCount": 22,
    "startJuz": 30,
    "startAyahNumber": 5910
  },
  {
    "number": 86,
    "name": "سورة الطارق",
    "englishName": "At-Taariq",
    "revelationType": "مكية",
    "ayahCount": 17,
    "startJuz": 30,
    "startAyahNumber": 5932
  },
  {
    "number": 87,
    "name": "سورة الأعلى",
    "englishName": "Al-A'laa",
    "revelationType": "مكية",
    "ayahCount": 19,
    "startJuz": 30,
    "startAyahNumber": 5949
  },
  {
    "number": 88,
    "name": "سورة الغاشية",
    "englishName": "Al-Ghaashiya",
    "revelationType": "مكية",
    "ayahCount": 26,
    "startJuz": 30,
    "startAyahNumber": 5968
  },
  {
    "number": 89,
    "name": "سورة الفجر",
    "englishName": "Al-Fajr",
    "revelationType": "مكية",
    "ayahCount": 30,
    "startJuz": 30,
    "startAyahNumber": 5994
  },
  {
    "number": 90,
    "name": "سورة البلد",
    "englishName": "Al-Balad",
    "revelationType": "مكية",
    "ayahCount": 20,
    "startJuz": 30,
    "startAyahNumber": 6024
  },
  {
    "number": 91,
    "name": "سورة الشمس",
    "englishName": "Ash-Shams",
    "revelationType": "مكية",
    "ayahCount": 15,
    "startJuz": 30,
    "startAyahNumber": 6044
  },
  {
    "number": 92,
    "name": "سورة الليل",
    "englishName": "Al-Lail",
    "revelationType": "مكية",
    "ayahCount": 21,
    "startJuz": 30,
    "startAyahNumber": 6059
  },
  {
    "number": 93,
    "name": "سورة الضحى",
    "englishName": "Ad-Dhuhaa",
    "revelationType": "مكية",
    "ayahCount": 11,
    "startJuz": 30,
    "startAyahNumber": 6080
  },
  {
    "number": 94,
    "name": "سورة الشرح",
    "englishName": "Ash-Sharh",
    "revelationType": "مكية",
    "ayahCount": 8,
    "startJuz": 30,
    "startAyahNumber": 6091
  },
  {
    "number": 95,
    "name": "سورة التين",
    "englishName": "At-Tin",
    "revelationType": "مكية",
    "ayahCount": 8,
    "startJuz": 30,
    "startAyahNumber": 6099
  },
  {
    "number": 96,
    "name": "سورة العلق",
    "englishName": "Al-Alaq",
    "revelationType": "مكية",
    "ayahCount": 19,
    "startJuz": 30,
    "startAyahNumber": 6107
  },
  {
    "number": 97,
    "name": "سورة القدر",
    "englishName": "Al-Qadr",
    "revelationType": "مكية",
    "ayahCount": 5,
    "startJuz": 30,
    "startAyahNumber": 6126
  },
  {
    "number": 98,
    "name": "سورة البينة",
    "englishName": "Al-Bayyina",
    "revelationType": "مدنية",
    "ayahCount": 8,
    "startJuz": 30,
    "startAyahNumber": 6131
  },
  {
    "number": 99,
    "name": "سورة الزلزلة",
    "englishName": "Az-Zalzala",
    "revelationType": "مدنية",
    "ayahCount": 8,
    "startJuz": 30,
    "startAyahNumber": 6139
  },
  {
    "number": 100,
    "name": "سورة العاديات",
    "englishName": "Al-Aadiyaat",
    "revelationType": "مكية",
    "ayahCount": 11,
    "startJuz": 30,
    "startAyahNumber": 6147
  },
  {
    "number": 101,
    "name": "سورة القارعة",
    "englishName": "Al-Qaari'a",
    "revelationType": "مكية",
    "ayahCount": 11,
    "startJuz": 30,
    "startAyahNumber": 6158
  },
  {
    "number": 102,
    "name": "سورة التكاثر",
    "englishName": "At-Takaathur",
    "revelationType": "مكية",
    "ayahCount": 8,
    "startJuz": 30,
    "startAyahNumber": 6169
  },
  {
    "number": 103,
    "name": "سورة العصر",
    "englishName": "Al-Asr",
    "revelationType": "مكية",
    "ayahCount": 3,
    "startJuz": 30,
    "startAyahNumber": 6177
  },
  {
    "number": 104,
    "name": "سورة الهمزة",
    "englishName": "Al-Humaza",
    "revelationType": "مكية",
    "ayahCount": 9,
    "startJuz": 30,
    "startAyahNumber": 6180
  },
  {
    "number": 105,
    "name": "سورة الفيل",
    "englishName": "Al-Fil",
    "revelationType": "مكية",
    "ayahCount": 5,
    "startJuz": 30,
    "startAyahNumber": 6189
  },
  {
    "number": 106,
    "name": "سورة قريش",
    "englishName": "Quraish",
    "revelationType": "مكية",
    "ayahCount": 4,
    "startJuz": 30,
    "startAyahNumber": 6194
  },
  {
    "number": 107,
    "name": "سورة الماعون",
    "englishName": "Al-Maa'un",
    "revelationType": "مكية",
    "ayahCount": 7,
    "startJuz": 30,
    "startAyahNumber": 6198
  },
  {
    "number": 108,
    "name": "سورة الكوثر",
    "englishName": "Al-Kawthar",
    "revelationType": "مكية",
    "ayahCount": 3,
    "startJuz": 30,
    "startAyahNumber": 6205
  },
  {
    "number": 109,
    "name": "سورة الكافرون",
    "englishName": "Al-Kaafiroon",
    "revelationType": "مكية",
    "ayahCount": 6,
    "startJuz": 30,
    "startAyahNumber": 6208
  },
  {
    "number": 110,
    "name": "سورة النصر",
    "englishName": "An-Nasr",
    "revelationType": "مدنية",
    "ayahCount": 3,
    "startJuz": 30,
    "startAyahNumber": 6214
  },
  {
    "number": 111,
    "name": "سورة المسد",
    "englishName": "Al-Masad",
    "revelationType": "مكية",
    "ayahCount": 5,
    "startJuz": 30,
    "startAyahNumber": 6217
  },
  {
    "number": 112,
    "name": "سورة الإخلاص",
    "englishName": "Al-Ikhlaas",
    "revelationType": "مكية",
    "ayahCount": 4,
    "startJuz": 30,
    "startAyahNumber": 6222
  },
  {
    "number": 113,
    "name": "سورة الفلق",
    "englishName": "Al-Falaq",
    "revelationType": "مكية",
    "ayahCount": 5,
    "startJuz": 30,
    "startAyahNumber": 6226
  },
  {
    "number": 114,
    "name": "سورة الناس",
    "englishName": "An-Naas",
    "revelationType": "مكية",
    "ayahCount": 6,
    "startJuz": 30,
    "startAyahNumber": 6231
  }
];
