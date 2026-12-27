"""Mini app uchun o'qish: 5 daqiqalik darslar, kod kartochkalari, «Bu kod nima chiqaradi?» va savolli poyga savollari."""
import random

# Dars: (sarlavha, [matn yoki ("til", "kod")], [(savol, [javoblar], to'g'risi)])
MAVZU = {
    "html": ("HTML", "Sahifaning skeleti", [
        ("Birinchi sahifa", [
            "HTML — sahifada nima turishini aytadigan til. U teglardan iborat: teg ochiladi, ichiga matn yoziladi, keyin yopiladi.",
            ("html", "<h1>Mening saytim</h1>\n<p>Salom, men Toshkentdanman.</p>"),
            "<h1> — eng katta sarlavha, <p> — oddiy matn (abzas). Yopuvchi tegda / belgisi bor: </p>.",
            "Sarlavhalar 6 xil: h1 eng katta, h6 eng kichik. Bitta sahifada bitta h1 bo'lgani yaxshi.",
        ], [("Eng katta sarlavha qaysi?", ["<h1>", "<h6>", "<head>"], 0), ("Teg qanday yopiladi?", ["<p/p>", "</p>", "<p!>"], 1), ("<p> nima?", ["Rasm", "Havola", "Abzas"], 2)]),
        ("Rasm va havola", [
            "Tegning ichiga qo'shimcha ma'lumot — atribut yoziladi. Havola uchun href, rasm uchun src kerak.",
            ("html", "<a href=\"https://kun.uz\">Yangiliklar</a>\n<img src=\"mushuk.jpg\" alt=\"Mushuk\">"),
            "alt — rasm ochilmasa chiqadigan matn. Ko'zi ojiz odamlarga telefon aynan shuni o'qib beradi.",
            "<img> yopilmaydi: uning ichiga matn yozilmaydi.",
        ], [("Havola manzili qaysi atributda?", ["src", "href", "alt"], 1), ("alt nima uchun?", ["Rasm hajmi", "Rasm rangi", "Rasm ochilmasa matn"], 2), ("Rasm tegi qaysi?", ["<img>", "<pic>", "<photo>"], 0)]),
        ("Ro'yxatlar", [
            "Nuqtali ro'yxat — <ul>, raqamli ro'yxat — <ol>. Har bir qatori — <li>.",
            ("html", "<ol>\n  <li>Un</li>\n  <li>Suv</li>\n  <li>Tuz</li>\n</ol>"),
            "Brauzer 1, 2, 3 raqamlarini o'zi qo'yadi. Orasiga yangi qator qo'shsangiz, raqamlar o'zi siljiydi.",
        ], [("Raqamli ro'yxat qaysi?", ["<ul>", "<ol>", "<li>"], 1), ("Ro'yxatning bitta qatori?", ["<li>", "<tr>", "<row>"], 0), ("<ul> da nima chiqadi?", ["Raqam", "Harf", "Nuqta"], 2)]),
        ("Forma", [
            "Odamdan ma'lumot olish uchun forma kerak: matn maydoni, tugma, tanlov.",
            ("html", "<label>Ismingiz <input type=\"text\" name=\"ism\"></label>\n<button>Yuborish</button>"),
            "type turini belgilaydi: text — matn, number — son, email — pochta, password — yashirin matn.",
            "<label> maydon nomi. Uni bossangiz ham maydon tanlanadi — telefonda qulay.",
        ], [("Son yoziladigan maydon turi?", ["type=\"text\"", "type=\"number\"", "type=\"son\""], 1), ("Tugma tegi qaysi?", ["<button>", "<btn>", "<press>"], 0), ("Yashirin matn turi?", ["hidden", "secret", "password"], 2)]),
    ]),
    "css": ("CSS", "Sahifaning ko'rinishi", [
        ("Rang va shrift", [
            "CSS sahifaga ko'rinish beradi. Avval kimga (selektor), keyin nima qilish yoziladi.",
            ("css", "h1 {\n  color: tomato;\n  font-size: 40px;\n}"),
            "color — matn rangi, background — orqa fon, font-size — harf kattaligi. Har qator oxirida ; turadi.",
        ], [("Matn rangi qaysi xossa?", ["background", "color", "font"], 1), ("Harf kattaligi?", ["font-size", "text-big", "size"], 0), ("Har qator oxirida nima?", [".", ":", ";"], 2)]),
        ("Klass bilan ishlash", [
            "Bir xil ko'rinishni bir nechta elementga berish uchun klass qo'yiladi. CSS'da klass nuqta bilan yoziladi.",
            ("html", "<p class=\"muhim\">Ertaga imtihon</p>"),
            ("css", ".muhim {\n  background: gold;\n  padding: 12px;\n}"),
            "# belgisi esa id uchun: u sahifada faqat bitta elementda bo'ladi.",
        ], [("Klass selektori qaysi?", [".muhim", "#muhim", "muhim"], 0), ("id selektori belgisi?", [".", "#", "*"], 1), ("Bitta klass nechta elementda bo'ladi?", ["Faqat 1", "Ko'pi bilan 2", "Istalgancha"], 2)]),
        ("Quti modeli", [
            "Har bir element — quti. Ichkaridan tashqariga: matn, padding, border, margin.",
            ("css", ".karta {\n  padding: 20px;\n  border: 2px solid black;\n  margin: 10px;\n  border-radius: 16px;\n}"),
            "padding — ichki bo'sh joy, margin — tashqi bo'sh joy. border-radius burchakni yumaloqlaydi.",
        ], [("Ichki bo'sh joy qaysi?", ["margin", "padding", "border"], 1), ("Burchakni yumaloqlash?", ["border-radius", "corner", "round"], 0), ("margin qayerda?", ["Matn ichida", "Chiziqda", "Qutidan tashqarida"], 2)]),
        ("Flexbox", [
            "Elementlarni yonma-yon qo'yish uchun ularning otasiga display: flex beriladi.",
            ("css", ".menyu {\n  display: flex;\n  gap: 12px;\n  justify-content: center;\n  align-items: center;\n}"),
            "justify-content — eni bo'yicha, align-items — bo'yi bo'yicha joylaydi. gap — orasidagi masofa.",
        ], [("Yonma-yon qo'yish?", ["display: row", "display: flex", "float: all"], 1), ("Orasidagi masofa?", ["gap", "space", "between"], 0), ("align-items nimani tekislaydi?", ["Rangni", "Enini", "Bo'yi bo'yicha"], 2)]),
    ]),
    "js": ("JavaScript", "Sahifani jonlantirish", [
        ("O'zgaruvchi", [
            "O'zgaruvchi — nomi bor quti. let — keyin o'zgarishi mumkin, const — o'zgarmaydi.",
            ("js", "let ball = 10;\nball = ball + 5;\nconst ism = 'Ali';\nconsole.log(ism, ball); // Ali 15"),
            "Matn qo'shtirnoq ichida yoziladi, son esa qo'shtirnoqsiz. '5' + 5 yozsangiz, matn qo'shiladi: '55'.",
        ], [("O'zgarmaydigan qiymat?", ["let", "const", "var"], 1), ("'5' + 5 nima bo'ladi?", ["'55'", "10", "Xato"], 0), ("console.log nima qiladi?", ["O'chiradi", "Hisoblaydi", "Chiqaradi"], 2)]),
        ("Shartlar", [
            "Dastur tanlashi kerak bo'lsa — if ishlatiladi.",
            ("js", "const yosh = 12;\nif (yosh >= 18) {\n  console.log('Katta');\n} else {\n  console.log('Bola');\n}"),
            "=== ikki qiymat ham, turi ham teng ekanini tekshiradi. && — va, || — yoki.",
        ], [("Qiymat va turni solishtirish?", ["=", "===", "=>"], 1), ("«Aks holda» qaysi so'z?", ["else", "other", "then"], 0), ("|| nima degani?", ["Va", "Emas", "Yoki"], 2)]),
        ("Funksiya", [
            "Funksiya — qayta-qayta ishlatiladigan kod bo'lagi. Qavs ichida unga beriladigan qiymatlar.",
            ("js", "function kvadrat(n) {\n  return n * n;\n}\nconsole.log(kvadrat(4)); // 16"),
            "return natijani qaytaradi va funksiyani tugatadi. Qisqa yozilishi: const kvadrat = (n) => n * n;",
        ], [("Natijani nima qaytaradi?", ["print", "return", "back"], 1), ("kvadrat(3) nechaga teng?", ["9", "6", "3"], 0), ("=> belgisi nima?", ["Taqqoslash", "Xato", "Qisqa funksiya"], 2)]),
        ("Massiv", [
            "Massiv — tartibli ro'yxat. Birinchi elementining raqami 0.",
            ("js", "const m = ['olma', 'nok'];\nm.push('uzum');\nconsole.log(m[0], m.length); // olma 3"),
            "push — oxiriga qo'shadi, pop — oxirgisini oladi. for (const x of m) — hammasini birma-bir aylanadi.",
        ], [("Birinchi element raqami?", ["1", "0", "-1"], 1), ("Oxiriga qo'shish?", ["push", "pop", "add"], 0), ("Massiv uzunligi?", ["m.size", "len(m)", "m.length"], 2)]),
    ]),
    "python": ("Python", "Eng sodda kuchli til", [
        ("print va input", [
            "Python'da qator oxirida ; yo'q. Ekranga chiqarish — print, odamdan so'rash — input.",
            ("python", "ism = input('Isming nima? ')\nprint('Salom,', ism)"),
            "input doim matn qaytaradi. Son kerak bo'lsa: yosh = int(input('Yosh: ')).",
        ], [("Ekranga chiqarish?", ["echo", "print", "say"], 1), ("Matnni songa aylantirish?", ["int()", "num()", "str()"], 0), ("input nima qaytaradi?", ["Son", "Hech narsa", "Matn"], 2)]),
        ("Sikl", [
            "Bir ishni ko'p marta qilish uchun for va while bor. Takrorlanadigan qatorlar 4 ta bo'sh joy bilan suriladi.",
            ("python", "for i in range(3):\n    print(i)   # 0 1 2\n\nn = 3\nwhile n > 0:\n    n -= 1"),
            "range(3) — 0, 1, 2. break — sikldan chiqadi, continue — keyingi aylanishga o'tadi.",
        ], [("range(3) nimalarni beradi?", ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3"], 1), ("Sikldan chiqish?", ["break", "stop", "exit"], 0), ("Sikl ichidagi qatorlar qanday yoziladi?", ["{ } ichida", "; bilan", "Surilgan holda"], 2)]),
        ("Ro'yxat", [
            "Ro'yxat bir nechta qiymatni saqlaydi. Manfiy raqam oxiridan sanaydi.",
            ("python", "a = [5, 8, 2]\na.append(9)\nprint(a[0], a[-1], len(a))  # 5 9 4\nprint(sorted(a))          # [2, 5, 8, 9]"),
            "a[1:3] — 1 va 2-raqamli elementlar (3 kirmaydi).",
        ], [("a[-1] qaysi element?", ["Birinchisi", "Oxirgisi", "Xato"], 1), ("Uzunligi?", ["len(a)", "a.length", "size(a)"], 0), ("[5, 8, 2][1:3] nima?", ["[5, 8]", "[8]", "[8, 2]"], 2)]),
        ("Funksiya va lug'at", [
            "Funksiya def so'zi bilan yoziladi. Lug'at kalit va qiymatni saqlaydi.",
            ("python", "def salom(ism, son=1):\n    return ('Salom, ' + ism + '! ') * son\n\nball = {'Ali': 5, 'Vali': 4}\nprint(salom('Ali'), ball['Ali'])"),
            "son=1 — berilmasa ishlaydigan qiymat. ball.get('Guli', 0) — kalit yo'q bo'lsa 0 qaytaradi.",
        ], [("Funksiya qaysi so'z bilan?", ["function", "def", "fn"], 1), ("Lug'at qaysi qavsda?", ["{ }", "[ ]", "( )"], 0), ("get('x', 0) kalit yo'q bo'lsa?", ["Xato", "None", "0"], 2)]),
    ]),
}
DARSLAR = {f"{m}{i + 1}": {"id": f"{m}{i + 1}", "mavzu": m, "nom": d[0], "bloklar": d[1], "savollar": d[2]} for m, (_, _, ds) in MAVZU.items() for i, d in enumerate(ds)}

KARTA = {
    "html": [("Eng katta sarlavha tegi", "<h1>"), ("Havola tegi", "<a href=\"...\">"), ("Rasm tegi", "<img src=\"...\" alt=\"...\">"), ("Nuqtali ro'yxat", "<ul> ichida <li>"), ("Jadval qatori", "<tr>"), ("Jadval katagi", "<td>"), ("Yangi qatorga tushish", "<br>"), ("Matn maydoni", "<input type=\"text\">"),
             ("Ko'p qatorli matn maydoni", "<textarea>"), ("Tanlov ro'yxati", "<select> ichida <option>"), ("Havolani yangi oynada ochish", "target=\"_blank\""), ("Sahifa nomi (tepada)", "<title>"), ("CSS faylni ulash", "<link rel=\"stylesheet\" href=\"...\">"), ("JS faylni ulash", "<script src=\"...\">")],
    "css": [("Matn rangi", "color"), ("Orqa fon", "background"), ("Harf kattaligi", "font-size"), ("Ichki bo'sh joy", "padding"), ("Tashqi bo'sh joy", "margin"), ("Burchakni yumaloqlash", "border-radius"), ("Yonma-yon qo'yish", "display: flex"), ("Soya", "box-shadow"), ("Shaffoflik", "opacity"),
            ("Ustiga borganda", ":hover"), ("Matnni o'rtaga", "text-align: center"), ("Kataklar bilan joylash", "display: grid"), ("Silliq o'zgarish", "transition"), ("Telefonga moslash", "@media (max-width: 600px)")],
    "js": [("O'zgarmas qiymat", "const"), ("Turni bilish", "typeof x"), ("Massiv uzunligi", "arr.length"), ("Oxiriga qo'shish", "arr.push(x)"), ("Elementni topish", "document.querySelector('...')"), ("Bosilganda ishlash", "el.addEventListener('click', fn)"), ("Matnni songa aylantirish", "Number('5')"), ("Tasodifiy son 0…1", "Math.random()"),
           ("Pastga yaxlitlash", "Math.floor(x)"), ("Har elementni o'zgartirish", "arr.map(fn)"), ("Keraklilarini tanlash", "arr.filter(fn)"), ("Birozdan keyin ishga tushirish", "setTimeout(fn, 1000)"), ("Obyektni matnga", "JSON.stringify(o)"), ("Matn ichiga qiymat", "`Salom, ${ism}`")],
    "python": [("Ekranga chiqarish", "print()"), ("Odamdan so'rash", "input()"), ("Butun bo'lish", "7 // 2 → 3"), ("Qoldiq", "7 % 2 → 1"), ("Daraja", "2 ** 3 → 8"), ("Ro'yxat oxiriga qo'shish", "a.append(x)"), ("Uzunlik", "len(a)"), ("Oxirgi element", "a[-1]"), ("Teskarisiga", "a[::-1]"),
               ("Xatoni ushlash", "try: ... except:"), ("Matnni bo'lish", "s.split()"), ("Matnga birlashtirish", "' '.join(a)"), ("Tasodifiy son", "random.randint(1, 6)"), ("Matn ichiga qiymat", "f'Salom, {ism}'")],
         }

# Savolli poyga: javoblar taxtaga sig'ishi uchun juda qisqa. Birinchisi — to'g'ri javob
POYGA = [
    ("Eng katta sarlavha?", "<h1>", "<h6>", "<p>", "<big>"), ("Havola tegi?", "<a>", "<img>", "<url>", "<li>"), ("Rasm tegi?", "<img>", "<pic>", "<src>", "<a>"), ("Raqamli ro'yxat?", "<ol>", "<ul>", "<li>", "<dl>"), ("Jadval qatori?", "<tr>", "<td>", "<th>", "<row>"),
    ("Yangi qatorga tushish?", "<br>", "<hr>", "<nl>", "<p>"), ("Matn rangi (CSS)?", "color", "font", "paint", "text"), ("Ichki bo'sh joy?", "padding", "margin", "gap", "border"), ("Tashqi bo'sh joy?", "margin", "padding", "inside", "fill"), ("Harf kattaligi?", "font-size", "text", "big", "size"),
    ("Klass belgisi (CSS)?", ".", "#", "@", "$"), ("id belgisi (CSS)?", "#", ".", "&", "*"), ("Yonma-yon: display: ?", "flex", "line", "side", "row"), ("Shaffoflik?", "opacity", "glass", "alpha", "light"),
    ("JS: 2 + '2' = ?", "'22'", "4", "22", "xato"), ("JS: typeof 5?", "number", "int", "string", "son"), ("JS: massiv uzunligi?", "length", "size", "len", "count"), ("JS: oxiriga qo'shish?", "push", "pop", "add", "plus"), ("JS: 7 % 3 = ?", "1", "2", "2.3", "0"), ("JS: o'zgarmas qiymat?", "const", "let", "var", "fix"),
    ("JS: qiymat va tur teng?", "===", "=", "==", "=>"), ("JS: ![] nima?", "false", "true", "null", "0"), ("Python: chiqarish?", "print", "echo", "log", "say"), ("Python: 7 // 2 = ?", "3", "3.5", "4", "1"), ("Python: 2 ** 3 = ?", "8", "6", "9", "5"), ("Python: funksiya so'zi?", "def", "fn", "func", "let"),
    ("Python: uzunlik?", "len", "size", "length", "sum"), ("Python: 'ab' * 2 = ?", "abab", "ab2", "aabb", "xato"), ("Python: oxirgi element?", "a[-1]", "a[0]", "a[1]", "a[last]"), ("Python: bool(0)?", "False", "True", "0", "None"),
    ("12 × 12 = ?", "144", "124", "122", "154"), ("15 × 6 = ?", "90", "80", "96", "75"), ("200 ning 15 foizi?", "30", "20", "35", "45"), ("81 : 9 = ?", "9", "8", "7", "11"), ("7² = ?", "49", "14", "42", "56"), ("√64 = ?", "8", "6", "32", "9"), ("1000 − 377 = ?", "623", "633", "723", "613"),
    ("1 kilobayt necha bayt?", "1024", "100", "512", "8"), ("1 baytda necha bit?", "8", "4", "10", "16"), ("101 (ikkilik) = ?", "5", "3", "101", "7"), ("Bir yilda necha hafta?", "52", "48", "54", "50"), ("Uchburchak burchaklari?", "180°", "360°", "90°", "270°"),
    ("«Tezlik» inglizcha?", "speed", "spend", "space", "spell"), ("«G'alaba» inglizcha?", "victory", "history", "battery", "library"), ("«Ko'prik» inglizcha?", "bridge", "bright", "brick", "bring"), ("«Dengiz» inglizcha?", "sea", "see", "tea", "seat"), ("go — o'tgan zamoni?", "went", "goed", "gone", "going"),
    ("O'zbekiston poytaxti?", "Toshkent", "Samarqand", "Buxoro", "Xiva"), ("Registon qayerda?", "Samarqand", "Xiva", "Buxoro", "Qo'qon"), ("Eng katta sayyora?", "Yupiter", "Saturn", "Yer", "Mars"), ("Suv formulasi?", "H₂O", "CO₂", "O₂", "NaCl"), ("Yer Quyoshni necha kunda aylanadi?", "365", "30", "24", "300"),
]


def poyga_savollari(n: int, rng=random) -> list:
    out = []
    for i in rng.sample(range(len(POYGA)), n):
        q, *o = POYGA[i]
        t = [o[0], *o[1:]]
        rng.shuffle(t)
        out.append({"id": i, "q": q, "o": t, "r": t.index(o[0])})
    return out


# --------------------------------------------------------------------------- #
#  «Bu kod nima chiqaradi?»: kod va javobi shu yerda yasaladi, shuning uchun savollar takrorlanmaydi
# --------------------------------------------------------------------------- #
def _js(r):
    a, b, c = r.randint(2, 9), r.randint(2, 9), r.randint(2, 5)
    m = [r.randint(1, 9) for _ in range(4)]
    s = r.choice(["olma", "kitob", "sayt", "poyga", "nitro", "robot"])
    j = lambda v: ",".join(map(str, v))
    return r.choice([
        (f"let x = {a};\nx += {b};\nconsole.log(x * {c});", (a + b) * c, [a + b * c, a * b * c, a + b + c]),
        (f"console.log('{a}' + {b});", f"{a}{b}", [a + b, a * b, "NaN"]),
        (f"const m = [{j(m)}];\nconsole.log(m[1] + m.length);", m[1] + 4, [m[0] + 4, m[1] + 3, m[2] + 4]),
        (f"let s = 0;\nfor (let i = 1; i <= {c}; i++) s += i;\nconsole.log(s);", c * (c + 1) // 2, [c * (c - 1) // 2, c, c * c]),
        (f"console.log('{s}'.length + {a});", len(s) + a, [len(s), f"{len(s)}{a}", len(s) + a - 1]),
        (f"console.log([{j(m)}].filter(n => n > 4).length);", sum(n > 4 for n in m), [4, sum(n > 4 for n in m) + 1, sum(m)]),
        (f"const f = n => n * n - {b};\nconsole.log(f({a}));", a * a - b, [a * 2 - b, a * a + b, a - b]),
        (f"console.log({a * 3 + b % 3} % 3 === {b % 3} ? 'ha' : \"yo'q\");", "ha", ["yo'q", "true", "false"]),
        (f"const m = [{j(m)}];\nm.pop();\nm.push({a}, {b});\nconsole.log(m.length);", 5, [4, 6, 3]),
        (f"console.log(Math.max({a}, {b}, {c}) - Math.min({a}, {b}, {c}));", max(a, b, c) - min(a, b, c), [max(a, b, c), min(a, b, c), a + b + c]),
    ])


def _py(r):
    a, b, c = r.randint(2, 9), r.randint(2, 9), r.randint(2, 5)
    m = [r.randint(1, 9) for _ in range(4)]
    s = r.choice(["olma", "kitob", "robot", "nitro", "daftar", "shahar"])
    return r.choice([
        (f"x = {a * b + 1}\nprint(x // {b}, x % {b})", f"{(a * b + 1) // b} {(a * b + 1) % b}", [f"{a} 0", f"{a + 1} 1", f"{(a * b + 1) / b:.1f} 1"]),
        (f"print('{s}'[0] + '{s}'[-1])", s[0] + s[-1], [s[0] + s[1], s[-1] + s[0], s]),
        (f"a = {m}\nprint(sum(a[1:3]))", m[1] + m[2], [sum(m[1:]), m[0] + m[1], sum(m)]),
        (f"for i in range({c}):\n    print(i, end=' ')", " ".join(map(str, range(c))), [" ".join(map(str, range(1, c + 1))), " ".join(map(str, range(c + 1))), str(c)]),
        (f"def f(n):\n    return n * 2 + {b}\n\nprint(f(f({c})))", (c * 2 + b) * 2 + b, [c * 2 + b, c * 4 + b, (c * 2 + b) * 2]),
        (f"a = {m}\na.sort()\nprint(a[0], a[-1])", f"{min(m)} {max(m)}", [f"{m[0]} {m[-1]}", f"{max(m)} {min(m)}", f"{m[0]} {max(m)}"]),
        (f"print(len('{s}') * {c})", len(s) * c, [f"{len(s)}{c}", len(s) + c, s * 2]),
        (f"d = {{'olma': {a}, 'nok': {b}}}\nd['olma'] += {c}\nprint(d['olma'] + d['nok'])", a + b + c, [a + b, a + c, b + c]),
        (f"print('{s[:3]}' * 2 + '!')", s[:3] * 2 + "!", [s[:3] + "2!", s[:3] + "!" + s[:3] + "!", s[:3] + "!"]),
        (f"n = 0\nwhile n < {a}:\n    n += {c}\nprint(n)", -(-a // c) * c, [a, a + c, a // c]),
    ])


TILLAR = {"js": _js, "python": _py}


def chiqish(til: str | None = None, rng=random) -> dict:
    """{til, kod, o: 4 ta javob, r: to'g'risining o'rni}."""
    til = til if til in TILLAR else rng.choice(["js", "python"])
    kod, javob, boshqa = TILLAR[til](rng)
    o, i = [str(javob)], 1
    for x in boshqa:
        if str(x) not in o:
            o.append(str(x))
    while len(o) < 4:   # javoblar bir xil chiqib qolsa — yaqin son bilan to'ldiriladi
        x = str(int(o[0]) + i) if o[0].lstrip("-").isdigit() else ("xato", "undefined", "None", "0")[i % 4]
        if x not in o:
            o.append(x)
        i += 1
    t = o[:4]
    rng.shuffle(t)
    return {"til": til, "kod": kod, "o": t, "r": t.index(str(javob))}


def royxat() -> list:
    return [{"id": m, "nom": n, "izoh": i, "darslar": [{"id": f"{m}{k + 1}", "nom": d[0]} for k, d in enumerate(ds)]} for m, (n, i, ds) in MAVZU.items()]


def dars(did: str) -> dict | None:
    d = DARSLAR.get(did)
    return d and {"id": did, "nom": d["nom"], "mavzu": MAVZU[d["mavzu"]][0],
                  "bloklar": [{"t": b} if isinstance(b, str) else {"til": b[0], "kod": b[1]} for b in d["bloklar"]], "savollar": [{"q": q, "o": o} for q, o, _ in d["savollar"]]}
