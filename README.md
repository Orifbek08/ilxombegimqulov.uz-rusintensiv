# «Точка трансформации» / «Ўзгариш нуқтаси» — Moskva landingi

Ilhom Begimqulovning Moskvadagi 3 kunlik intensivi (29–31-yanvar 2027) uchun alohida sahifa — Rossiya auditoriyasiga target reklama shu yerga yo‘naltiriladi.
Uslub va kontent `ilxombegimqulov.uz/intensiv` sahifasidan olingan (dastur, modullar, tariflar, natijalar, videolar), rasmlar asosiy sayt bazasidan.

| Til | Manzil |
|---|---|
| Ruscha (asosiy) | `/rusintensiv/` |
| O‘zbekcha (kirill) | `/rusintensiv/uz/` |

Yuqori menyudagi **RU | ЎЗ** tugmasi tillar orasida o‘tkazadi (bo‘lim va UTM belgilari saqlanadi).

```
rusintensiv/index.html      ruscha sahifa matni
rusintensiv/uz/index.html   o‘zbekcha (kirill) sahifa matni
rusintensiv/style.css       dizayn (intensiv.html bilan bir xil ranglar va shriftlar)
rusintensiv/app.js          sanoq, forma, videolar; boshida CONFIG — kontaktlar va sana
rusintensiv/assets/         rasmlar, logotiplar, shriftlar (kirill bilan), og.jpg / og-uz.jpg
netlify/functions/lead.js   ariza formasi (Netlify funksiyasi)
lib/lead.js                 arizani Telegram va Bitrix24 ga yuborish
netlify.toml                Netlify sozlamalari
```

Matnni o‘zgartirish: ruscha — `rusintensiv/index.html`, o‘zbekcha — `rusintensiv/uz/index.html`. Ikkalasida bir xil bloklar bor, o‘zgarishni ikkala faylda ham qiling.

## Netlify

- Netlify `netlify.toml` ni o‘zi o‘qiydi: build kerak emas, papka — repo ildizi.
- `ib-rus.netlify.app/` ochilganda manzil o‘zgarmasdan ruscha sahifa chiqadi.
- Forma `/rusintensiv/api/lead` ga yuboradi → `netlify/functions/lead.js`.

**Arizalar qayerga tushadi** — Netlify → Site configuration → Environment variables:

| O‘zgaruvchi | Nima |
|---|---|
| `TG_BOT_TOKEN` | @BotFather bergan token |
| `TG_CHAT_ID` | arizalar tushadigan chat/guruh ID si (bir nechta bo‘lsa vergul bilan) |
| `BITRIX_WEBHOOK_URL` | Bitrix24 kiruvchi vebhuk, masalan `https://kompaniya.bitrix24.ru/rest/1/abc123/` (faqat CRM huquqi bilan) |

Kamida bittasi kerak, keyin **Deploys → Trigger deploy**. Sozlanmaguncha forma "yuborilmadi" deydi va telefon raqamini ko‘rsatadi.

Guruh ID sini olish: botni guruhga qo‘shing, guruhga biror narsa yozing, `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching — `chat.id` (manfiy son) kerak.

## ilxombegimqulov.uz/rusintensiv manziliga ulash

Asosiy sayt (`Orifbek08/ilxombegimqulov`) ham Netlify’da. Uning `_redirects` fayliga bitta qator qo‘shilsa, sahifa asosiy domenda ochiladi (forma ham ishlaydi):

```
/rusintensiv/*  https://ib-rus.netlify.app/rusintensiv/:splat  200
```

Sahifadagi hamma havolalar `/rusintensiv/...` bilan boshlangani uchun ikkala domenda ham ishlaydi.

## Sozlamalar

`rusintensiv/app.js` → `CONFIG`: `phone` (forma yuborilmasa ko‘rsatiladi), `eventStart`, `metrikaId` (Yandex.Metrika). Sahifada Telegram/WhatsApp tugmalari va footer yo‘q — ariza faqat forma orqali keladi.

## Tekshirib turish kerak

- Zal manzili hali yo‘q — sahifada "aniq manzilni menejer aytadi" deb yozilgan. Manzil aniq bo‘lsa, "Где и когда / Қаерда ва қачон" bo‘limiga qo‘shing.
- Ruscha kurs nomi — «Точка трансформации» (ruscha afishalardagidek).
- Videolar YouTube’da. Rossiyada YouTube sekin ochiladi; kerak bo‘lsa VK Video yoki mp4 ga almashtirish mumkin.

## Kompyuterda ko‘rish

```
python3 -m http.server 8000
```
→ http://localhost:8000/rusintensiv/ (forma faqat Netlify’da ishlaydi).
