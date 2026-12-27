//! Dars testining ball hisobi («Ball berish» bo'limi): qaysi javob to'g'ri, kimga nechta ball.
//!
//! Qoidalar shu yerda bitta joyda turadi:
//!   • to'g'ri javob — 1 ball, xato yoki vaqti tugagan javob — 0 ball
//!   • har savolga bitta javob: tugma ikki marta bosilsa yoki internet qayta yuborsa, ball ikkinchi marta berilmaydi
//!     va keyingi savol «yeyilib» ketmaydi
//!   • tugagan testga javob qo'shilmaydi
//!
//! Kalit — to'g'ri javoblar ketma-ket: "0312". Javoblar — bazadagi yozuv: "[0, 2, -1]" (-1 — vaqt tugagan, null — javobsiz).

/// Bitta testdagi eng ko'p savol (sayt 20 tagacha ruxsat beradi).
pub const ENG_KOP: usize = 32;
/// `ball_sinf` chiqaradigan bitta qator: savollar soni, javoblar soni, to'g'rilari, bo'sh joy, keyin har savolning belgisi.
pub const QATOR: usize = 4 + ENG_KOP;

pub const YANGI: i32 = 0;
pub const TAKROR: i32 = 1;
pub const TUGAGAN: i32 = 2;
pub const SAKRASH: i32 = 3;

pub const JAVOBSIZ: u8 = 0;
pub const TOGRI: u8 = 1;
pub const XATO: u8 = 2;

const BOSH: i16 = i16::MIN; // null

/// O'qilgan javoblar.
pub struct Javoblar {
    pub j: [i16; ENG_KOP],
    pub n: usize,
}

/// "[0, 2, -1, null]" ni o'qiydi. Boshqa har qanday yozuv — None (taxmin qilib ball berilmaydi).
pub fn oqi(matn: &[u8]) -> Option<Javoblar> {
    let mut r = Javoblar { j: [BOSH; ENG_KOP], n: 0 };
    let mut i = 0;
    let bosh = |i: &mut usize| while matn.get(*i) == Some(&b' ') { *i += 1 };
    bosh(&mut i);
    if matn.get(i) != Some(&b'[') { return None }
    i += 1;
    bosh(&mut i);
    if matn.get(i) == Some(&b']') {
        i += 1;
    } else {
        loop {
            bosh(&mut i);
            let v = if matn.get(i..i + 4) == Some(&b"null"[..]) {
                i += 4;
                BOSH
            } else {
                let manfiy = matn.get(i) == Some(&b'-');
                if manfiy { i += 1 }
                let (mut son, avval) = (0i16, i);
                while let Some(c @ b'0'..=b'9') = matn.get(i) {
                    son = son.checked_mul(10)?.checked_add((c - b'0') as i16)?;
                    i += 1;
                }
                if i == avval { return None }
                if manfiy { -son } else { son }
            };
            if r.n == ENG_KOP { return None }
            r.j[r.n] = v;
            r.n += 1;
            bosh(&mut i);
            i += 1;
            match matn.get(i - 1) {
                Some(b',') => {}
                Some(b']') => break,
                _ => return None,
            }
        }
    }
    bosh(&mut i);
    if i == matn.len() { Some(r) } else { None }
}

fn kalit_butun(kalit: &[u8]) -> bool {
    !kalit.is_empty() && kalit.len() <= ENG_KOP && kalit.iter().all(|c| c.is_ascii_digit())
}

fn belgi(kalit: u8, javob: i16) -> u8 {
    if javob == BOSH { JAVOBSIZ } else if javob == (kalit - b'0') as i16 { TOGRI } else { XATO }
}

/// Bitta javobning natijasi.
#[derive(Debug, PartialEq, Eq, Clone, Copy)]
pub struct Natija {
    pub holat: i32,
    pub togri: bool,
    pub oxirgi: bool,
    /// shu javobdan keyin nechta to'g'ri
    pub jami: i32,
    /// shu javobdan keyin nechta savolga javob berilgan
    pub soni: i32,
}

/// `savol` — o'quvchi ko'rib turgan savolning tartibi (0 dan); -1 bo'lsa navbatdagisi.
pub fn javob(kalit: &[u8], javoblar: &[u8], savol: i32, tanlov: i32) -> Option<Natija> {
    if !kalit_butun(kalit) { return None }
    let b = oqi(javoblar)?;
    let hammasi = kalit.len();
    if b.n > hammasi { return None }
    let jami = (0..b.n).filter(|&k| belgi(kalit[k], b.j[k]) == TOGRI).count() as i32;
    let eski = |holat, togri| Some(Natija { holat, togri, oxirgi: b.n == hammasi, jami, soni: b.n as i32 });
    if savol >= 0 && (savol as usize) < b.n {
        let k = savol as usize;
        return eski(TAKROR, belgi(kalit[k], b.j[k]) == TOGRI);
    }
    if b.n == hammasi { return eski(TUGAGAN, false) }
    if savol > b.n as i32 { return eski(SAKRASH, false) }
    let togri = tanlov == (kalit[b.n] - b'0') as i32;
    Some(Natija { holat: YANGI, togri, oxirgi: b.n + 1 == hammasi, jami: jami + togri as i32, soni: b.n as i32 + 1 })
}

/// Bitta o'quvchining testi: `q` ga QATOR bayt yoziladi.
pub fn qator(kalit: &[u8], javoblar: &[u8], q: &mut [u8]) -> Option<()> {
    if !kalit_butun(kalit) || q.len() != QATOR { return None }
    let b = oqi(javoblar)?;
    if b.n > kalit.len() { return None }
    q.fill(0);
    q[0] = kalit.len() as u8;
    q[1] = b.n as u8;
    for k in 0..b.n {
        let x = belgi(kalit[k], b.j[k]);
        q[4 + k] = x;
        if x == TOGRI { q[2] += 1 }
    }
    Some(())
}

/// Butun sinf bir yo'la. Har o'quvchi — bitta satr: "0312;[0, 2]". Nechta satr hisoblangani qaytadi, buzuq satr bo'lsa None.
pub fn sinf(matn: &[u8], chiq: &mut [u8]) -> Option<usize> {
    let mut n = 0;
    for satr in matn.split(|&c| c == b'\n').filter(|s| !s.is_empty()) {
        let v = satr.iter().position(|&c| c == b';')?;
        qator(&satr[..v], &satr[v + 1..], chiq.get_mut(n * QATOR..(n + 1) * QATOR)?)?;
        n += 1;
    }
    Some(n)
}

#[no_mangle]
pub extern "C" fn ball_qator() -> i32 {
    QATOR as i32
}

/// Natija bitta songa joylanadi: 0–1 bit holat, 2 to'g'ri, 3 oxirgi, 4–11 jami, 12–19 soni. Buzuq ma'lumot: -1.
/// # Safety
/// `kalit` va `javoblar` ko'rsatilgan uzunlikda o'qiladigan xotira bo'lishi kerak.
#[no_mangle]
pub unsafe extern "C" fn ball_javob(kalit: *const u8, kn: usize, javoblar: *const u8, jn: usize, savol: i32, tanlov: i32) -> i32 {
    let (k, j) = (core::slice::from_raw_parts(kalit, kn), core::slice::from_raw_parts(javoblar, jn));
    match javob(k, j, savol, tanlov) {
        Some(r) => r.holat | (r.togri as i32) << 2 | (r.oxirgi as i32) << 3 | r.jami << 4 | r.soni << 12,
        None => -1,
    }
}

/// # Safety
/// `matn` — `n` bayt o'qiladigan, `chiq` — `joy` bayt yoziladigan xotira bo'lishi kerak.
#[no_mangle]
pub unsafe extern "C" fn ball_sinf(matn: *const u8, n: usize, chiq: *mut u8, joy: usize) -> i32 {
    match sinf(core::slice::from_raw_parts(matn, n), core::slice::from_raw_parts_mut(chiq, joy)) {
        Some(n) => n as i32,
        None => -1,
    }
}
