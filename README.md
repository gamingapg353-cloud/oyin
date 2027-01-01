# O'yin

O'yinlar platformasi: **Python (Flask)** server + **HTML**, **SCSS/CSS**, **JavaScript**.

## Ishga tushirish

**Eng oson yo'li:** `ishga_tushirish.bat` faylini ikki marta bosing. U kutubxonalarni tekshiradi,
serverni ishga tushiradi va brauzerni o'zi ochadi.

Yoki terminalda (loyiha papkasida):

```bash
pip install -r py/requirements.txt
python py/app.py
```

So'ng brauzerda oching: http://127.0.0.1:5000

## Maxfiy sozlamalar (.env)

Parol va kalitlar **`.env`** faylida turadi — u GitHub'ga yuklanmaydi.
GitHub'dan yangi yuklab olgan bo'lsangiz, `.env.example` ni `.env` nomi bilan nusxalang
(`ishga_tushirish.bat` buni o'zi qiladi) va to'ldiring:

```
GEMINI_API_KEY=...
OWNER_LOGIN=...
OWNER_PASSWORD=...
OWNER_NAME=...
```

## AI kalitini qo'yish (.env) — Google Gemini

1. https://aistudio.google.com/apikey saytida API kalit oling.
2. Loyiha papkasidagi **`.env`** faylini oching va yozing:
   ```
   GEMINI_API_KEY=AIza...
   ```
3. Saqlang — server o'zi qayta ishga tushadi.

Kalit bo'lmasa ham sayt ishlaydi — topshiriqlarni owner o'zi baholaydi.
`.env` faylini hech kimga yubormang. Model va "o'ylash darajasi" `py/config.py` da (`AI_MODEL`, `AI_THINKING`).

**AI boshqaruvchi** (`py/ai_manager.py`, Sozlamalar → «AI boshqaruvchi»): asosiy Gemini band bo'lsa yoki limiti tugasa,
so'rovga ChatGPT (kaliti va puli bo'lsa) yoki Qwen javob beradi, orqa fonda esa navbatdagi Gemini asosiy qilib qo'yiladi.
Kuniga bir marta Google ro'yxatini ko'radi va yangi «Flash» chiqsa, sinab, o'zi qo'shadi. Hamma AI band paytda
topshirilgan uy vazifa navbatda turadi va AI bo'shashi bilan o'zi tekshiriladi (saytda kimdir bor paytda).

## Kim qanday kiradi

| Rol | Qayerdan | Login / parol |
| --- | --- | --- |
| **Owner** | Kirish sahifasi, «Kirish» | `.env` dagi `OWNER_LOGIN` / `OWNER_PASSWORD` |
| **Foydalanuvchi** | Kirish sahifasi, «Kirish» | Owner «Odam qo'shish» bo'limida bergan login / parol |

Yangi odam «Ro'yxatdan o'tish» tomonida ism, email va parol yozadi, emailiga kelgan kodni tasdiqlagach akkaunt ochiladi (yoki Google / GitHub bilan). Emaili akkauntiga yozilgan foydalanuvchi emailiga kelgan kod, Google yoki GitHub bilan ham kira oladi. Kalitlar va ro'yxatdan o'tishni yopish — owner'da, Sozlamalar → «Kirish usullari».

## Bo'limlar

- **O'yinlar** — «Mahalla» o'yini, «Kirish» tugmasi bilan (pastda batafsil).
- **Uy vazifa** — owner vazifa beradi (nomi; tavsif va vazifa fayli — ixtiyoriy).
  Foydalanuvchi bajarib, fayl qilib yuklaydi. AI faylni ochib tekshiradi, 0–5 ball qo'yadi —
  xato qancha ko'p bo'lsa, ball shuncha kam — va **har bir xatoni** aytadi (qaysi faylda, nima
  noto'g'ri, qanday tuzatish kerak). Ish AI yasaganmi — shuni ham baholaydi: AI ishlatilgan bo'lsa,
  o'quvchidan **5 ball ayiriladi** (−5).
  Owner bahoni qo'lda o'zgartira oladi.
- **Odam qo'shish** (faqat owner) — yangi odam va **Ball berish**. «Boshlash» — test kirganlarning hammasiga darhol boradi; to'g'ri javob ustoz ekranida ko'k
  va +1 ball, xato — qizil; «Saqlash» testni tugatadi. Shu kungi ikkinchi testning ballari birinchisiga qo'shiladi.
- **Birga 1000 km** (`py/oylik.py`, `static/js/oylik.js`) — 5 kishigacha jamoa bir haftada birga 1000 km yuradi (Mahalla, Neon shahar va
  Telegram'dagi poyga). 250, 500, 750 va 1000 km da kamida 10 km yurgan har bir a'zoga mukofot.
- **Oy yakuni** — «Bu oyda nima qildingiz»: raqamlar va 9:16 video. Video odamning o'z brauzerida yasaladi, serverga yuklanmaydi.
- **G'oyalar** — hamma yozadi va ovoz beradi, owner holatini belgilaydi va javob yozadi. Tayyor bo'lgan g'oya muallifiga 20 000 so'm.
- **Mashqlar** (`py/oqish.py`, `static/js/oqish.js`, `static/js/mini_python.js`) — o'qish yo'li (`HTML → CSS → JS → Python`), sinov testi,
  Python kodini qadam-baqadam ko'rish, atamalar kartochkasi, haftalik mini loyiha va o'quvchilar tuzgan savollar (ustoz tasdiqlaydi).
- **Ustoz yordamchisi** (faqat owner, `py/ustoz.py`, `static/js/growth.js`) — imtihon, dars testi va sinov testlaridan yig'ilgan
  **qiyin mavzular xaritasi** (bir bosishda dars rejasiga tushadi) va **guruhlarni solishtirish**.
- **Telegram bot va Mini App** (`py/tg_bot.py`, `py/tg_xabar.py`, `miniapp/`) — uy vazifa muddati eslatmasi (1 kun va 3 soat oldin),
  uyi sotilganda xabar, `/savol` (kunlik savol 🔥 va so'mga yoziladi), guruhda `/viktorina`, `/natija` (haftalik natija va kartochkasi);
  mini app'da neon poyga va AI dan tashqari **«Kod iloni»** o'yini hamda haftalik natija kartochkasi (`miniapp/qoshimcha.js`, `py/mini_plus.py`).
- **Reyting** — hamma ko'radi. Profil: rasm, reytingdagi o'rni, joriy balans,
  oylik uy vazifa natijasi, o'yindagi mulki.
  - Foydalanuvchi **faqat o'z profilini** ko'radi — boshqa odamni bossa ham o'zinikiga tushadi.
  - **Owner hammaning** profilini ko'radi va **login hamda parolini almashtira oladi**.
- **Yuqori o'ng burchakdagi hisob** — bosilsa menyu: Profilim, Rasmni almashtirish, Rasmni o'chirish, Chiqish.

## «Mahalla» o'yini (3D)

- **3D** shahar (Three.js), **katta xarita** (4800 × 2400, 84 ta yer): yo'llar, daraxtlar, bog', ko'l, Avtosalon.
- Do'stlar bilan bitta xaritada: kim o'ynayotgani ko'rinadi.
- **Odam bo'lib** (qo'l-oyog'i qimirlaydi) yoki **mashinada** yurasiz:
  WASD / strelkalar — yurish, **Probel — sakrash** (Teslada — uchish/qo'nish), sichqoncha bilan tortish — kamera,
  g'ildirak — yaqin/uzoq, **E** — mashinaga o'tirish/tushish, **F** — yaqindagi yer/bino/yo'lovchi,
  **H** — signal, **M** — katta xarita (bosilgan joyga yo'l ko'rsatiladi).
  Telefonda — ekrandagi tugmalar (o'rtadagisi — sakrash/uchish) va barmoq bilan tortish.
- Yangi o'yinchiga 75 000 so'm beriladi (BMW + birinchi uyga yetadi).
- **Taksi**: mashinada tepadagi **«Yandex»** tugmasini bosing — yo'lovchilar paydo bo'ladi. Sariq halqadagi
  yo'lovchiga boring — o'zi o'tiradi; yashil nurga eltsangiz pul olasiz
  (uzoqroq manzil — ko'proq pul, qimmat mashina — haqi ko'proq).
- Har kimga bitta yer — **Ota hovli** — bepul. Qo'shimcha **bo'sh yerlarni sotib olish** mumkin
  (25 000 so'm, **cheklov yo'q** — xohlagancha yer olish mumkin).
- Har bir yerga **nima qurishni o'zingiz tanlaysiz**: **Uy, Magazin, Kafe yoki Ofis**.
  Har bino turining o'z qavat chegarasi bor: **Uy — 25, Magazin — 40, Kafe — 60, Ofis — 100 qavat**.
  Qavat narxi **40 000 so'mdan** boshlanadi, eng yuqori qavat — **300 000 so'm**.
  10, 30, 60 va 100 qavatda tomida yangi bezaklar paydo bo'ladi (antenna, vertolyot maydoni, oltin toj).
- **Yangi qavat qo'shish uchun HTML/CSS savoliga to'g'ri javob berish kerak** (50 ta savol, `py/quiz.py`).
  Noto'g'ri javob bo'lsa pul yechilmaydi, to'g'ri javob va tushuntirish ko'rsatiladi, 8 soniyadan keyin yangi savol.
- **Sotish**: uyingizga narx qo'yib sotuvga chiqarasiz — uni boshqa o'yinchi sotib oladi va pul sizga tushadi.
  Owner istalgan uyni sotuvga qo'ya oladi (pul uy egasiga tushadi). Owner qavatlarni savolsiz qo'shadi.
- **Avtosalon** — mashinalar faqat Avtosalonning o'zida sotiladi: BMW M5, Mercedes G-Class,
  Lamborghini Aventador va eng qimmati — **uchadigan Tesla** (baland binolar ustidan o'zi oshib o'tadi).
  Mashinalarning ovozi bor (dvigatel, signal), ovozni yuqoridagi tugma bilan o'chirish mumkin.
  Mashinalar haqiqiysining shaklida, Neon shahardagilar bilan bir xil: `static/js/game_avto.js` ularni `static/shuto/ustaxona.js`
  ga (alohida oqim) yasatadi. Brauzer buni ko'tarmasa, `game.js` dagi oddiy modellar chiqadi.
- **Blender'da yasalgan mashinalar** — 6 ta model: «Lochin 4x4», «Lochin Sport», «Ipak yo'li» (o'zbekcha avtobus),
  «Karvon-uy» (ichida yashaladigan furgon), «Bagi» va «O't o'chirish mashinasi». Shakllari `blender/{lochin,lochin_sport,avtobus,karvon,bagi,otochar}.py` da
  (umumiy qismlar `blender/umumiy.py`, asboblar `blender/asbob.py`, tez ko'rish `blender/korish.py`), o'yin faylini
  `blender/chiqarish.py` yozadi: `blender -b --factory-startup -P blender/chiqarish.py -- <model> 1 static/avto/<id>.bin`
  (telefon uchun: `.45 static/avto/<id>_yengil.bin`). Yangi mashina: `html/avto.json` ga fayli, `py/game.py` dagi `CARS`
  va `py/core.py` dagi `known` ga idsi qo'shiladi. Fayl ochilmasa, turiga yaqin mashina ko'rinadi. Faylni Mahallada ham,
  Neon shaharda ham `static/js/avto_fayl.js` o'qiydi (shahar uchun o'zgartirilsa — `node static/js/build_shuto.mjs`).
  Osmasi (gazda, tormozda, burilishda kuzov qimirlashi) va tom chiroqlarining nuri Three.js'da: `game_avto.js` dagi `u.osma`, `u.tomNuri`,
  shaharda — `shuto_mashina.js` dagi `osma`, `tomNuri`.
- **Mashinalar olami** (`py/game_mashina.py`, `static/js/game_mashina.js`, `static/js/game_ichki.js`) — yong'in o'chirish,
  Karvon-uy ichi (alohida 3D sahna), cho'l tepaliklarida Bagi sinovi, kuzovga stiker (ustoz tasdiqlaydi),
  dvigatel yig'ish va eski mashinani tiklab sotish (usta Karim ustaxonasi).
- **Bayramlar va do'stlar bilan birga**:
  - Bayramlar (`py/game_bayram.py`, `static/js/game_bayram.js`): archa atrofidagi davra, hamma birga ko'radigan mushak, Qorbobo savoli,
    Navro'z sumalagi, tomdagi qor va muzlagan ko'l (owner `by_rejim` orqali qo'lda yoqib-o'chira oladi).
  - Do'stlar bilan (`py/game_dostlar.py`, `static/js/game_dostlar.js`): hamma quradigan minora, birga musiqa eshitish, do'stlar albomi va
    surat tanlovi (Neon shahar uchun ham), rahmat aytish (haftaning yordamchisi), klanlarning haftalik reytingi.
  - **Radio** (`static/js/radio_ovoz.js`): 4 ta kanal (Mahalla FM, Chill FM, Tezlik FM, Doira FM) brauzerning o'zida yasaladi, Mahalla va Neon shahar bitta shu faylni ishlatadi.
- Binolar **har soniyada pul** olib keladi (o'yinda bo'lmasangiz ham, 24 soatgacha).
- Narx va daromadlarni `py/game.py` dagi `BUILDINGS`, `CARS`, `LAND_PRICE`, `MAX_PLOTS`, `TAXI_*` da o'zgartirasiz.

- **Chat** (Enter) va **mikrofon** (🎤 yoki V — bir bosishda yoqiladi, ovoz hammaga 1–2 soniya kechikish bilan eshitiladi).
- **Bozor**: o'yinchilar sotayotgan uylar, bo'sh yerlar va mashinalar bir joyda, shu yerdan sotib olinadi.
- **Pul berish**: yuqoridagi odamlar tugmasi — istalgan odamga o'z pulingizdan berasiz.
- **Do'stning mashinasiga o'tirish**: yoniga borib F, tushish — E (bitta mashinaga 3 kishigacha).
- **Haftalik mashina ovozi**: mashina nomi va qobiliyatini yozib taklif qilasiz (30 ball). Hafta oxirida eng ko'p ovoz
  olgan mashina Avtosalonga qo'shiladi. Owner ovozni muddatidan oldin yakunlashi va bunday mashinani o'chirishi mumkin.
- **Owner**: qavatlarni savolsiz qo'shadi, istalgan uyni sotuvga qo'yadi yoki yo'q qiladi, puli tugamaydi.

## «Neon shahar» (`/shuto`)

Yonidagi `2-oyin` papkasidagi shahar o'yini — dizayni o'zgarmagan holda saytga qo'shilgan. Ustiga uch narsa qo'shildi:

- **Uylarning egalari**: har o'yinchiga bitta uy bepul, qolganini Mahalladagi so'mga sotib oladi yoki boshqa o'yinchidan
  oladi (bitta odamda `MAX_HOUSES` tagacha, `py/game_shuto.py`).
- **Har kimning o'z mashinasi**: Mahallada qaysi mashinasi bo'lsa, shaharda ham o'sha — modeli, rangi, tyuningi va
  tezligi bilan. G — keyingi mashinasi. Ot, velosiped, samolyot kabilar shaharga kirmaydi; mashinasi yo'q odam shaharning
  o'z mashinasida yuradi.
- **Haqiqiyga o'xshash mashinalar**: 22 ta mashinaning har biri o'zining haqiqiy o'lchami va shaklida (chiroqlari, panjarasi,
  disklari, o'zbekcha raqami bilan), yo'ldagi mashinalar va poygadagi raqiblar ham. Hammasi kod bilan yasaladi, tayyor 3D
  fayllar yo'q (`static/js/shuto_mashinalar.js`).
- **Katta shahar**: 10×10 o'rniga 50×50 kvartal — 6 × 6 km (`static/js/shuto_katta.mjs`). Eski shahar o'rtada aynan o'z holicha
  turadi (uylarining raqami va manzili ham o'zgarmaydi), atrofida 48 ta tuman, 12 ta ko'l, dengiz, port, 2 ta daryo, bog'lar,
  minoralar, charxpalaklar, stadionlar, pagodalar va 6 ta yangi poyga. Hammasi faqat mashina atrofida turadi, binolarni
  `kvartal.js` alohida oqimda yasaydi — shuning uchun shahar katta bo'lsa ham xotira va tezlik eskisidek.

Shahar nomi bitta joyda: `static/js/build_shuto.mjs` dagi `NOM` (sayt matnlari — `html/panel.html`, `static/js/game.js`, `html/shuto.html`).

- `static/shuto/shahar.js`, `kvartal.js`, `ustaxona.js`, `shahar.css`, `uylar.json` — tayyor fayllar, qo'lda o'zgartirilmaydi.
  `2-oyin` yoki quyidagi `static/js/shuto_*` fayllar o'zgarsa: `node static/js/build_shuto.mjs` (`2-oyin` dan faqat o'qiydi).
- Mashinalar: `static/js/shuto_mashinalar.js` — har bir mashinaning shakli, `static/js/shuto_kuzov.js` — kuzov va g'ildirak yasovchi asboblar,
  `static/js/shuto_ustaxona.js` — ularni alohida oqimda yasaydi (`ustaxona.js`), `static/js/shuto_mashina.js` — o'yinga ulaydi.
- Shahar: `static/js/shuto_katta.mjs` — xaritasi (qaysi kvartalda nima), `static/js/shuto_oqim.js` — binolarni mashina atrofida ushlab
  turadi, `static/js/shuto_yangi.js` — chekka tumanlarning ko'chasi, bog'lari va inshootlari.
- **O'yin rejimlari va musobaqalar** (`py/game_neon2.py`, `static/shuto/{rejim,quvish,musobaqa,radio}.js`, `rejim.css`):
  haftalik chempionat va 60 soniyalik drift, arvoh bilan poyga, tomdan sakrash, kater sayri, politsiya bo'lib quvish,
  mashinada berkinmachoq (yolg'iz va do'stlar bilan), 12 ta yashirin garaj, mashinalar ko'rgazmasi, surat tanlovi,
  mashina radiosi (`Z`) hamda bo'ron va tuman kechasi.
- `static/shuto/uylar.js`, `uylar.css` — uylar paneli (U va E tugmalari), ism yozuvlari va xaritadagi belgilar.
- Diqqat: `uylar.json` da uy raqami (`id`) — egalik shunga bog'langan. Shahar binolari o'zgarsa, raqamlar ham siljiydi.

## «Strimer uyi» (`/strimer`)

Uchinchi o'yin: bitta uy, ichida PC va yonida noutbuk. O'yinchi PC'ga o'tirib strim qiladi, tomoshabinlar esa strim
qanchalik zo'r bo'lsa, shunga qarab donat tashlaydi.

- **Kompyuter**: PC'ga o'tirsa ish stoli ochiladi, unda YouTube, Steam va OBS. Ikkinchi va uchinchi monitor olinsa, bittasida
  o'yin, qolganlarida OBS va YouTube turadi. Esc — pauza, T — chatga yozish.
- **Steam**: 10 ta o'yin (Kub yugur, Neon ilon, Minora, Ritm, Penalti, Nishon, Kosmos, Tungi poyga, Omon qol, Futbol menejeri). Diskka yuklanadi,
  ba'zilari donat puliga olinadi. Internet va SSD qancha yaxshi bo'lsa, shuncha tez va ko'p sig'adi.
- **OBS**: olingan kamera va mikrofon ulanadi, kamera tasvirning istalgan joyiga suriladi, efir yoki video yozish boshlanadi.
- **Strim** 5-8 daqiqa: yaxshi o'yin «Qiziqish»ni ko'taradi, u tomoshabin va donatni belgilaydi. Chatga javob ham qo'shadi.
- **YouTube**: strim va yozilgan videolar kanalga tushadi. Boshqa o'quvchilar efirga kirib ko'radi, chatga yozadi, donat qiladi,
  layk va izoh qoldiradi, obuna bo'ladi. 500 obunachi va 3 000 ko'rishdan keyin daromad yoqiladi. 100, 1 000, 10 000 va
  100 000 obunachida YouTube knopkasi quti bo'lib keladi.
- **Ko'cha va telefon**: uydan darvoza orqali kechki ko'chaga chiqiladi (do'konlar, choyxona, favvora, mashinalar, odamlar).
  Telefon olinsa (F) shu yerdan efir ketadi. Tomoshabin topshiriq beradi («Favvorani ko'rsating»), kadrga tushsa va'da qilgan
  donati keladi. Odamlar bilan salomlashsa, yangi joy ko'rsatsa «Qiziqish» oshadi. Efir vaqti batareyaga, tomoshabin soni telefonga bog'liq.
- **Telefonni kuchaytirish**: 5 xil telefon (tiniqlik, zum, tomoshabin soni), stabilizator, mikrofon, powerbank. **Operator**
  yollansa telefonni u ushlab yuradi va o'yinchining o'zi kadrda ko'rinadi, eng zo'rida dron ham bor.
- Video rasm fayli emas: tugmalar bosilgan vaqtlar saqlanadi (bir necha KB), brauzer o'yinni o'shanday qayta o'ynatadi.
- **Do'kon** noutbukda: videokarta, protsessor, ona plata, xotira, SSD, sovutgich, quvvat bloki, korpus, mikrofon,
  kamera, monitor, qo'shimcha ekran, yoritish, klaviatura, sichqoncha, quloqchin, kreslo, internet va xona bezagi.
- **PC ichi**: olingan qism avval omborga tushadi, keyin PC'ga qo'yiladi (bosib yoki surib). FPS, harorat va quvvat
  hisoblanadi: kuchsiz blok yoki eski korpus kuchli videokartani ko'tarmaydi.
- **Studio, qisqa videolar va kibersport** (`py/game_strim2.py`, `static/css/strimer_yangi.css`): ikki kishilik birga strim,
  strim jadvali, o'yinni tomoshabin tanlaydigan ovoz berish, homiy shartnomalari va «Yil strimeri» mukofoti (`strimer_studio.js`);
  uzun o'yin yozuvidan 8–20 soniyalik tik (9:16) qisqa videolar lentasi (`strimer_qisqa.js`); rasm faylisiz JSON muqova
  ustaxonasi (`strimer_muqova.js`); 3D sahnali kibersport finali (`strimer_arena.js`) va Futbol menejeri (`strimer_menejer.js`).
- Donat hamyoni Mahalladan alohida (undan kuniga 30 000 so'mgacha Mahallaga o'tkaziladi). Pulni faqat server hisoblaydi
  (`py/game_strim.py`: narxlar, FPS, donat; `py/game_strim_yt.py`: YouTube, yozuvlar, birovning efiri; `py/game_strim2.py`: studio, homiylar, kibersport).
- Fayllar: `html/strimer.html`, `static/css/strimer.css`, `static/css/strimer_ilova.css` (oynalar), `static/css/strimer_kocha.css`
  (telefon), `static/css/strimer_yangi.css`, `static/js/strimer*.js`: `strimer_yol.js` ko'cha qoidalari, `strimer_kocha.js` ko'chaning 3D ko'rinishi, `strimer_tel.js` telefon va efiri,
  `strimer_ish.js` ish stoli va efir, `strimer_youtube.js`, `strimer_steam.js`, `strimer_obs.js` oynalar, `strimer_seans.js`
  yozib olish va takror, `strimer_oyinlar*.js` va `strimer_menejer.js` o'yinlar, `strimer_studio.js`, `strimer_qisqa.js`, `strimer_muqova.js`, `strimer_arena.js`, `strimer_uy.js` va `strimer_pc.js` 3D uy va PC.

## Rust (tez hisoblar)

Og'ir hisoblar `rust/` papkasida, Rust tilida yozilgan. Sayt serveri — Python (Flask), u Rust kodini kutubxona qilib chaqiradi.

- `rust/src/bilyard.rs` — bilyard sharlari fizikasi: serverda ham, brauzerda ham shu bitta kod (natija bir xil chiqadi).
- `rust/src/ball.rs` — «Ball berish» testining hisobi: qaysi javob to'g'ri, kimga nechta ball. Qoida: to'g'ri — darhol +1, xato — 0,
  bir savolga bitta javob (tugma ikki marta bosilsa ham ball bir marta). `py/ball.py` uni chaqiradi, bazaga `py/classroom.py` yozadi.
- `rust/src/shaxmat.rs`, `rust/src/shashka.rs` — shaxmat va shashka AI'si, brauzerda (WebAssembly) alohida oqimda o'ylaydi.
- Ulagichlar: `py/tez.py` (server), `static/js/tez.js` (brauzer). Rust fayli ochilmasa, eski Python/JS hisobi ishlayveradi.
- Yig'ish: `python py/build_rust.py` → `static/rust/oyin.wasm` (brauzer), `rust/tayyor/liboyin.so` (server). Sinash: `cd rust`, `cargo test --release`.
  Buning uchun Rust o'rnatilgan bo'lsin (https://rustup.rs) va nishonlar: `rustup target add wasm32-unknown-unknown x86_64-unknown-linux-gnu`.
  Serverda Rust kerak emas: tayyor fayllar shu holicha chiqadi.

## Test bo'limi (panel)

- Owner test tuzadi: mavzuni yozadi, HTML / CSS / JS bo'limlarini tanlaydi, bazadan savol belgilaydi
  («Tasodifiy to'ldirish» ham bor) yoki o'zi savol yozadi — jami **5 ta savol**. «Testni boshlash» bosiladi.
- O'quvchilarda (panelda ham, o'yinda ham) tepada **«📝 Test boshlandi»** xabari va **Boshlash** tugmasi chiqadi.
- Avval test haqida ma'lumot, pastida **Boshlash**, keyin 5 ta savol. **Nechta to'g'ri bo'lsa — shuncha ball** reytingga.
- Har kim testni bir marta yechadi. Owner natijalarni ko'radi va testni tugatadi. Savollar bazasi — `py/quiz.py`.

## Fayllar

```
ishga_tushirish.bat Ikki marta bosib ishga tushirish
.env                Maxfiy: owner paroli, AI kaliti (GitHub'ga yuklanmaydi)
.env.example        .env namunasi
html/               Hamma HTML sahifalar
  index.html          Kirish sahifasi
  panel.html          Panel (O'yinlar, Uy vazifa, Odam qo'shish, Reyting, Profil)
  game.html           Mahalla o'yini (3D)
  shuto.html          Neon shahar
  strimer.html        Strimer uyi
  buyurtma.html       Buyurtma sahifasi
  darslar.html        Ochiq darslar (/darslar): kirmasdan o'qiladi, Google ko'radi — py/darslar.py
  maxfiylik.html      Maxfiylik sahifasi
  mini_ulash.html     Telegram mini app'ni hisobga ulash
  avto.json           Blender mashinalari ro'yxati (static/avto/*.bin)
blender/            Blender'da yasalgan mashinalar (umumiy.py, lochin*.py, avtobus.py, karvon.py, bagi.py, otochar.py, chiqarish.py, korish.py)
miniapp/            Telegram Mini App (Vercel): neon poyga, AI, «Kod iloni» va haftalik natija kartochkasi (qoshimcha.js)
py/                 Python qismi
  app.py              Server: sahifalar, kirish, odamlar, ball, reyting
  accounts.py         Profil, rasm (avatar), parol
  signin.py           Email kod, Google va GitHub bilan kirish
  game.py             Mahalla o'yini: xarita, pul, yerlar, binolar, mashinalar, do'stlar
  game_mashina.py     Mashinalar olami: yong'in, karvon-uy, bagi sinovi, stiker, dvigatel, eski mashinalar
  game_bayram.py      Mahalla bayramlari: Yangi yil davrasi, mushak, Qorbobo, Navro'z sumalagi
  game_dostlar.py     Do'stlar bilan: minora, birga musiqa, albom, surat tanlovi, rahmat, klanlar reytingi
  game_neon2.py       Neon shahar rejimlari: chempionat, drift, arvoh, kater, quvish, berkinmachoq, garajlar, bo'ron
  game_strim*.py      Strimer uyi: kanal, PC, YouTube, birga strim, homiylar, qisqa videolar, kibersport
  oqish.py            Mashqlar: o'qish yo'li, sinov testi, atamalar, haftalik loyiha, o'quvchi savollari
  ustoz.py            Ustoz tahlili: qiyin mavzular xaritasi va guruhlarni solishtirish
  tg_bot.py, tg_xabar.py  Telegram bot: vazifa eslatmasi, /savol, /viktorina, /natija, uy sotilishi xabari
  quiz.py             HTML/CSS savollari (yangi qavat uchun)
  homework.py         Uy vazifa API
  ai_check.py         AI tekshiruvchi (uy vazifa, kod, maslahat)
  ai_manager.py       AI boshqaruvchi: band AI'ni boshqasiga almashtiradi, uy vazifalar navbati
  ai_backup.py        Zaxira AI: ChatGPT va Qwen
  core.py             Baza (SQLite), sessiya, huquqlar
  config.py           Sozlamalar (.env ni o'qiydi: owner, AI kaliti)
  icons.py            SVG ikonkalar
  build_css.py        SCSS -> CSS (server ishga tushganda avtomatik)
  requirements.txt    Kerakli kutubxonalar
static/
  scss/             SCSS manba fayllari  <- dizaynni shu yerda o'zgartiring
  css/              Kompilyatsiya qilingan main.css
  js/               common.js, login.js, panel.js, homework.js, profile.js, game.js
  vendor/three/     Three.js 0.187 (3D kutubxona, MIT litsenziya)
data/               Baza, yuklangan fayllar, rasmlar (avtomatik yaratiladi)
```

HTML fayllarni server ochib beradi — ularni to'g'ridan-to'g'ri ikki marta bosib ochmang.
