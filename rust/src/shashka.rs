//! Shashka AI'si. Qoidalar static/js/play.js dagi ckMoves/ckAll/ckApply bilan bir xil: urish majburiy, ketma-ket urish bor,
//! oddiy tosh faqat oldinga yuradi (lekin orqaga ham uradi), damka bir katakdan yuradi.
//! Kataklar: 0 bo'sh, 1/3 oq tosh/damka, 2/4 qora tosh/damka. O'yinchi: 0 — oq, 1 — qora.

use crate::tasodif::Tasodif;

pub type Taxta = [i8; 64];
#[derive(Clone, Copy, Default, PartialEq, Debug)]
pub struct Yur {
    pub dan: u8,
    pub ga: u8,
    /// urilgan tosh katagi, 255 — urilmagan
    pub ur: u8,
}
const YOQ: u8 = 255;
const YOL: usize = 14;
const KOP: usize = 96;
const TUGADI: i32 = 100_000;

#[inline(always)]
fn meniki(v: i8, kim: u8) -> bool {
    v != 0 && ((v & 1 == 1) == (kim == 0))
}

/// Bitta toshning yurishlari: `f(ga, urilgan)`.
#[inline(always)]
fn tosh(b: &Taxta, i: usize, kim: u8, mut f: impl FnMut(u8, u8)) {
    let (r, c, damka) = ((i / 8) as i32, (i % 8) as i32, b[i] > 2);
    let old = if kim == 0 { -1 } else { 1 };
    for (dr, dc) in [(-1, -1), (-1, 1), (1, -1), (1, 1)] {
        let (r1, c1) = (r + dr, c + dc);
        if !(0..8).contains(&r1) || !(0..8).contains(&c1) {
            continue;
        }
        let t = (r1 * 8 + c1) as usize;
        if b[t] == 0 {
            if damka || dr == old {
                f(t as u8, YOQ);
            }
        } else if meniki(b[t], 1 - kim) {
            let (r2, c2) = (r1 + dr, c1 + dc);
            if (0..8).contains(&r2) && (0..8).contains(&c2) && b[(r2 * 8 + c2) as usize] == 0 {
                f((r2 * 8 + c2) as u8, t as u8);
            }
        }
    }
}

fn uradimi(b: &Taxta, i: usize, kim: u8) -> bool {
    let mut bor = false;
    tosh(b, i, kim, |_, u| bor |= u != YOQ);
    bor
}

fn qil(b: &Taxta, m: Yur, kim: u8) -> (Taxta, bool) {
    let mut n = *b;
    n[m.ga as usize] = n[m.dan as usize];
    n[m.dan as usize] = 0;
    if m.ur != YOQ {
        n[m.ur as usize] = 0;
    }
    let q = m.ga / 8;
    if n[m.ga as usize] == 1 && q == 0 {
        n[m.ga as usize] = 3;
    }
    if n[m.ga as usize] == 2 && q == 7 {
        n[m.ga as usize] = 4;
    }
    let yana = m.ur != YOQ && uradimi(&n, m.ga as usize, kim);
    (n, yana)
}

#[derive(Clone, Copy)]
pub struct Navbat {
    pub taxta: Taxta,
    pub yol: [Yur; YOL],
    pub n: u8,
}

/// To'liq yurishlar (ketma-ket urishlar bilan). `f` false qaytarsa — ro'yxat to'ldi.
fn davom(b: &Taxta, i: usize, kim: u8, yol: &mut [Yur; YOL], n: usize, out: &mut Royxat) {
    let mut ur = [(0u8, 0u8); 4];
    let mut k = 0;
    tosh(b, i, kim, |ga, u| {
        if u != YOQ {
            ur[k] = (ga, u);
            k += 1;
        }
    });
    for &(ga, u) in &ur[..k] {
        let m = Yur { dan: i as u8, ga, ur: u };
        let (nb, yana) = qil(b, m, kim);
        yol[n] = m;
        if yana && n + 1 < YOL {
            davom(&nb, ga as usize, kim, yol, n + 1, out);
        } else {
            out.qosh(nb, yol, n + 1);
        }
    }
}

pub struct Royxat {
    pub n: usize,
    pub t: [Navbat; KOP],
}
impl Royxat {
    fn yangi() -> Self {
        Royxat { n: 0, t: [Navbat { taxta: [0; 64], yol: [Yur::default(); YOL], n: 0 }; KOP] }
    }
    fn qosh(&mut self, b: Taxta, yol: &[Yur; YOL], n: usize) {
        if self.n < KOP {
            self.t[self.n] = Navbat { taxta: b, yol: *yol, n: n as u8 };
            self.n += 1;
        }
    }
}

pub fn navbatlar(b: &Taxta, kim: u8) -> Box<Royxat> {
    let mut out = Box::new(Royxat::yangi());
    toldir(b, kim, &mut out);
    out
}

/// true — urish majburiy holat.
fn toldir(b: &Taxta, kim: u8, out: &mut Royxat) -> bool {
    out.n = 0;
    let mut yol = [Yur::default(); YOL];
    for i in 0..64 {
        if meniki(b[i], kim) && uradimi(b, i, kim) {
            davom(b, i, kim, &mut yol, 0, out);
        }
    }
    if out.n > 0 {
        return true;
    }
    for i in 0..64 {
        if !meniki(b[i], kim) {
            continue;
        }
        let mut ga = [0u8; 4];
        let mut k = 0;
        tosh(b, i, kim, |t, _| {
            ga[k] = t;
            k += 1;
        });
        for &t in &ga[..k] {
            let m = Yur { dan: i as u8, ga: t, ur: YOQ };
            yol[0] = m;
            out.qosh(qil(b, m, kim).0, &yol, 1);
        }
    }
    false
}

fn baho(b: &Taxta, kim: u8) -> i32 {
    let (mut s, mut men, mut u) = (0, 0, 0);
    for (i, &v) in b.iter().enumerate() {
        if v == 0 {
            continue;
        }
        let (r, c) = ((i / 8) as i32, (i % 8) as i32);
        let mut q = if v > 2 { 320 } else { 100 + (if v == 1 { 7 - r } else { r }) * 6 };
        if c > 1 && c < 6 && r > 1 && r < 6 {
            q += 8;
        }
        if v <= 2 && r == (if v == 1 { 7 } else { 0 }) {
            q += 15; // orqa qatorni qo'riqlash
        }
        if meniki(v, kim) {
            s += q;
            men += 1;
        } else {
            s -= q;
            u += 1;
        }
    }
    // Ustun tomon toshlarni almashishga intiladi
    if s > 60 {
        s += 24 - men - u;
    } else if s < -60 {
        s -= 24 - men - u;
    }
    s
}

pub struct Oylash {
    pub tugun: u32,
    pub chek: u32,
    /// true — urish davom etayotgan joyda to'xtamay, oxirigacha hisoblaydi (past darajalarda o'chiq)
    pub oxirigacha: bool,
    /// har chuqurlik uchun bitta ro'yxat joyi (har tugunda qayta ajratilmaydi)
    joy: Vec<Option<Box<Royxat>>>,
}

impl Oylash {
    pub fn yangi(chek: u32) -> Self {
        Oylash { tugun: 0, chek, oxirigacha: true, joy: Vec::new() }
    }
    fn qidir(&mut self, b: &Taxta, kim: u8, d: i32, ply: usize, mut a: i32, be: i32) -> i32 {
        self.tugun += 1;
        while self.joy.len() <= ply {
            self.joy.push(None);
        }
        let mut l = self.joy[ply].take().unwrap_or_else(|| Box::new(Royxat::yangi()));
        let ur = toldir(b, kim, &mut l);
        let v = if l.n == 0 {
            -TUGADI + ply as i32
        } else if ply >= 40 || self.tugun > self.chek || (d <= 0 && !(ur && self.oxirigacha)) {
            baho(b, kim)
        } else {
            let mut eng = -TUGADI * 2;
            for k in 0..l.n {
                let q = -self.qidir(&l.t[k].taxta, 1 - kim, d - 1, ply + 1, -be, -a);
                eng = eng.max(q);
                a = a.max(q);
                if a >= be {
                    break;
                }
            }
            eng
        };
        self.joy[ply] = Some(l);
        v
    }
}

/// Daraja 1..10 -> (chuqurlik, xato qilish ehtimoli %, tugunlar cheki)
fn daraja(l: i32) -> (i32, usize, u32) {
    match l {
        i32::MIN..=1 => (1, 50, 200_000),
        2 => (1, 35, 200_000),
        3 => (2, 25, 200_000),
        4 => (2, 15, 200_000),
        5 => (3, 10, 200_000),
        6 => (4, 6, 200_000),
        7 => (5, 3, 200_000),
        8 => (7, 0, 300_000),
        9 => (9, 0, 600_000),
        _ => (13, 0, 1_000_000),
    }
}

pub fn eng_yaxshi(b: &Taxta, kim: u8, l: i32, r: &mut Tasodif) -> Option<Navbat> {
    let n = navbatlar(b, kim);
    if n.n == 0 {
        return None;
    }
    let (chuqur, xato, chek) = daraja(l);
    if r.gacha(100) < xato {
        return Some(n.t[r.gacha(n.n)]);
    }
    if n.n == 1 {
        return Some(n.t[0]);
    }
    let mut o = Oylash::yangi(chek);
    o.oxirigacha = l >= 6;
    let mut tartib: Vec<(i32, usize)> = (0..n.n).map(|k| (0, k)).collect();
    // Bir qadamdan chuqurlashib boradi; tugunlar cheki tugasa, chala chuqurlik tashlanadi va oldingisining natijasi olinadi
    for d in 1..=chuqur {
        let mut yangi = Vec::with_capacity(n.n);
        let mut ev = -TUGADI * 3;
        for &(_, k) in &tartib {
            // 3 ball ichidagi yurishlar orasida tasodifiy tanlaydi — har o'yin har xil bo'ladi
            let v = -o.qidir(&n.t[k].taxta, 1 - kim, d - 1, 1, -TUGADI * 2, -(ev - 4)) + r.gacha(4) as i32;
            if o.tugun > chek {
                return Some(n.t[tartib[0].1]);
            }
            ev = ev.max(v);
            yangi.push((v, k));
        }
        yangi.sort_by_key(|x| -x.0);
        tartib = yangi;
        if ev.abs() > TUGADI - 200 {
            break;
        }
    }
    Some(n.t[tartib[0].1])
}

/// JS uchun: xotiraning boshida 64 bayt — taxta. Javob: 64-baytdan [dan, ga, urilgan (255 — yo'q)] × n; n qaytadi (0 — yurish yo'q).
///
/// # Safety
/// `x` — kamida 128 baytli joy.
#[no_mangle]
pub unsafe extern "C" fn shashka_yur(x: *mut u8, kim: i32, l: i32, urug: u32) -> i32 {
    let x = std::slice::from_raw_parts_mut(x, 128);
    let mut b = [0i8; 64];
    for (a, &v) in b.iter_mut().zip(x.iter()) {
        *a = if v <= 4 { v as i8 } else { 0 };
    }
    match eng_yaxshi(&b, (kim & 1) as u8, l, &mut Tasodif::yangi(urug)) {
        None => 0,
        Some(n) => {
            for (k, m) in n.yol[..n.n as usize].iter().enumerate() {
                x[64 + k * 3] = m.dan;
                x[65 + k * 3] = m.ga;
                x[66 + k * 3] = m.ur;
            }
            n.n as i32
        }
    }
}
