# ilxombegimqulov.uz/rusintensiv — Moskva intensiv landingi

Ilhom Begimqulov bilan 3 kunlik biznes-intensiv (Moskva, 29–31-yanvar 2027) uchun alohida sotuv sahifasi.

```
rusintensiv/index.html   sahifaning hamma matni va bloklari
rusintensiv/style.css    dizayn (ranglar fayl boshida)
rusintensiv/app.js       teskari sanoq, forma, videolar; boshida CONFIG — kontaktlar va sana
rusintensiv/assets/      rasmlar, shriftlar, og.jpg (ulashganda chiqadigan rasm)
api/lead.js         arizani Telegram va/yoki Bitrix24 ga yuboradi (Vercel funksiyasi)
vercel.json         /rusintensiv → /rusintensiv/ yo‘naltirish
index.html          bosh sahifa: hozircha /rusintensiv/ ga yo‘naltiradi
```

Sahifa bloklari: birinchi ekran (rasm, "Moskva, 29-yanvar", afzalliklar, yozilish tugmasi, sanoq) → kim uchun → 3 kunlik dastur → spiker → raqamlar → video fikrlar → narx va tariflar → manzil va xarita → faktlar → savol-javob → yakuniy chaqiriq → footer. Telefonda pastda doim "Yozilish" tugmasi turadi.

## Ishga tushirishdan oldin to‘ldirish kerak

`index.html` ichida `TODO` so‘zini qidiring.

**Rasmlar** (`rusintensiv/assets/` ga qo‘ying, nomi aynan shunday bo‘lsin):
- `ilhom.png` — birinchi ekran uchun, fon olib tashlangan, vertikal, ~900×1200. Rasm yo‘q paytda o‘rnida "IB" belgisi turadi.
- `ilhom-2.jpg` — spiker bo‘limi uchun ikkinchi rasm (sahnada yoki ish jarayonida), 4:5.
- `og.jpg` — tayyor. Xohlasangiz Ilhom aka rasmi bilan 1200×630 qilib almashtiring.

**Kontaktlar** — `rusintensiv/app.js`, `CONFIG`: `telegram`, `instagram`, `phone`, `metrikaId`.

**Tekshirish kerak bo‘lgan ma’lumotlar:**
- Raqamlar: 2 000+ yoki 20 000+ o‘quvchi? 8 ta shahar. "26 filial" va "300+ xodim" — 2022-yilgi kun.uz intervyusidan olingan, yangilang yoki olib tashlang.
- Narxlar (`XX XXX ₽`) va har bir tarif tarkibi (sertifikat, tushlik, yopiq guruh va h.k.).
- Zal nomi, manzil, metro va Yandex xarita (`index.html`, "Qayerda bo‘ladi" bo‘limida yo‘riq bor).
- Vaqt 10:00–19:00 va "Faktlar" bo‘limi: onlayn translyatsiya yo‘qligi, kofe-breyk, to‘lov tartibi.
- 3 kunlik dastur mavzulari — Ilhom aka bilan kelishib oling.
- Video fikrlar: har bir kartaga `data-video` va `data-poster`. Rossiya uchun eng ishonchlisi — videoni `.mp4` qilib `assets/video/` ga qo‘yish (YouTube u yerda sekin ochiladi). VK Video yoki Rutube havolasi ham ishlaydi.

## Arizalar qayerga tushadi

Forma `/api/lead` ga yuboradi, u esa Telegram va/yoki Bitrix24 ga uzatadi. Kalitlar kodda emas — Vercel → Settings → Environment Variables:

| O‘zgaruvchi | Nima |
|---|---|
| `TG_BOT_TOKEN` | @BotFather bergan token |
| `TG_CHAT_ID` | arizalar tushadigan chat/guruh ID si (bir nechta bo‘lsa vergul bilan) |
| `BITRIX_WEBHOOK_URL` | Bitrix24 kiruvchi vebhuk, masalan `https://kompaniya.bitrix24.ru/rest/1/abc123/` (faqat CRM huquqi bilan) |

Kamida bittasi kerak. Ikkalasi ham bo‘lsa — ikkalasiga ham boradi. Lead Bitrix24’da UTM belgilari bilan yaratiladi.

Guruh ID sini olish: botni guruhga qo‘shing, guruhga biror narsa yozing, keyin `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching — `chat.id` (manfiy son) kerak.

## Vercel’ga joylash

1. vercel.com → Add New → Project → shu GitHub repo → Deploy. Build sozlamasi kerak emas.
2. Settings → Environment Variables → yuqoridagi kalitlar → Redeploy.
3. Settings → Domains → `ilxombegimqulov.uz` qo‘shing va Vercel ko‘rsatgan DNS yozuvlarini domen panelida kiriting.

Shundan keyin sahifa `https://ilxombegimqulov.uz/rusintensiv/` da ochiladi. Har bir `git push` avtomatik yangilaydi.

Asosiy sayt boshqa joyda bo‘lsa: `rusintensiv/` papkasini o‘sha saytga ko‘chiring, `app.js` dagi `leadEndpoint` ni ariza qabul qiladigan manzilga o‘zgartiring.

## Kompyuterda ko‘rish

```
python3 -m http.server 8000
```
→ http://localhost:8000/rusintensiv/ (forma bu holatda "yuborilmadi" deydi — `/api/lead` faqat Vercel’da ishlaydi).
