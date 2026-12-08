ANATOMY 360 — 3D versiya

ISHGA TUSHIRISH:
1. ZIP faylni chiqarib oling.
2. Papka ichida terminal/command prompt oching.
3. Python o‘rnatilgan bo‘lsa, quyidagini bajaring:
   python -m http.server 8000
4. Brauzerda http://localhost:8000 manzilini oching.

MUHIM:
- 3D sahna Three.js kutubxonasini jsDelivr CDN orqali yuklaydi. Shuning uchun birinchi ishga tushirishda internet kerak.
- index.html faylini to‘g‘ridan-to‘g‘ri ikki marta bosib ochmang; ES module importlari ayrim brauzerlarda file:// rejimida ishlamaydi.
- 3D organlar ko‘rgazmali, soddalashtirilgan o‘quv modeli; klinik aniqlikdagi anatomik atlas yoki tibbiy tashxis vositasi emas.
- Erkak/ayol tugmalari reproduktiv organlarning tegishli ma’lumot va model elementlarini almashtiradi.
FAYLLAR:
index.html — sahifa
style.css — dizayn
organs.js — organ ma’lumotlari va 3D joylashuvlari
3d.js — Three.js 3D sahna, aylantirish va tanlash
