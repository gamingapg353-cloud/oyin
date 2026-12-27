//! Shaxmat AI'si. Qoidalar static/js/play.js dagi csPseudo/csMake bilan bir xil (piyoda oxirida doim farzin bo'ladi).
//! Kataklar: 0 — a8 … 63 — h1. Donalar: 1 P, 2 N, 3 B, 4 R, 5 Q, 6 K; qoraniki manfiy.
//! Qidiruv: iterativ chuqurlashish, alfa-beta, o'rinlar jadvali, killer va tarix bo'yicha saralash, tinch qidiruv.

use crate::tasodif::Tasodif;

const P: i8 = 1;
const N: i8 = 2;
const B: i8 = 3;
const R: i8 = 4;
const Q: i8 = 5;
const K: i8 = 6;
const QIYMAT: [i32; 7] = [0, 100, 320, 330, 500, 900, 0];
const MOT: i32 = 30_000;
const CHEKSIZ: i32 = 32_000;
const OT: [(i32, i32); 8] = [(-2, -1), (-2, 1), (-1, -2), (-1, 2), (1, -2), (1, 2), (2, -1), (2, 1)];
/// avval 4 ta to'g'ri, keyin 4 ta qiyshiq yo'nalish
const YON: [(i32, i32); 8] = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)];

pub const ROQ_WK: u8 = 1;
pub const ROQ_WQ: u8 = 2;
pub const ROQ_BK: u8 = 4;
pub const ROQ_BQ: u8 = 8;

const ODDIY: u8 = 0;
const IKKI: u8 = 1; // piyoda ikki katak
const YOLDA: u8 = 2; // en passant
const ROQ_K: u8 = 3;
const ROQ_Q: u8 = 4;
const FARZIN: u8 = 5; // piyoda farzin bo'ladi

#[derive(Clone, Copy, PartialEq, Eq, Debug, Default)]
pub struct Yur {
    pub dan: u8,
    pub ga: u8,
    pub tur: u8,
}

#[derive(Clone)]
pub struct Holat {
    pub b: [i8; 64],
    /// 1 — oq yuradi, -1 — qora
    pub kim: i8,
    pub roq: u8,
    pub ep: i8,
    shoh: [u8; 2],
    kalit: u64,
    /// donalar bahosi, oq nuqtai nazaridan
    ball: i32,
    /// piyoda va shohdan boshqa donalar (o'yin oxirini bilish uchun)
    katta: i32,
}

pub struct Yurlar {
    pub t: [Yur; 256],
    pub n: usize,
}
impl Yurlar {
    #[inline(always)]
    fn qosh(&mut self, dan: usize, ga: usize, tur: u8) {
        if self.n < 256 {
            self.t[self.n] = Yur { dan: dan as u8, ga: ga as u8, tur };
            self.n += 1;
        }
    }
}

#[inline(always)]
fn ichida(r: i32, c: i32) -> bool {
    (r | c) & !7 == 0
}
#[inline(always)]
const fn tomon(p: i8) -> usize {
    (p < 0) as usize
}

const fn joy_bahosi(tur: usize, i: usize, qora: bool) -> i32 {
    let r = (i / 8) as i32;
    let c = (i % 8) as i32;
    let adv = if qora { r } else { 7 - r };
    // markazga yaqinlik: 0 (chet) .. 3 (markaz)
    let dr = if r < 4 { r } else { 7 - r };
    let dc = if c < 4 { c } else { 7 - c };
    let m = if dr < dc { dr } else { dc };
    match tur {
        1 => 100 + adv * 6 + if c > 1 && c < 6 { adv * 2 } else { 0 } + if adv >= 5 { (adv - 4) * 22 } else { 0 },
        2 => 320 + m * 9 - if adv == 0 { 12 } else { 0 },
        3 => 330 + m * 7 - if adv == 0 { 10 } else { 0 },
        4 => 500 + if adv == 6 { 18 } else { 0 } + if adv == 0 && (c == 3 || c == 4) { 8 } else { 0 },
        5 => 900 + m * 3,
        6 => (if adv == 0 { 10 } else { -adv * 8 }) + if adv == 0 && (c == 6 || c == 2) { 22 } else { 0 },
        _ => 0,
    }
}
const fn jadval() -> [[[i32; 64]; 7]; 2] {
    let mut t = [[[0; 64]; 7]; 2];
    let mut p = 1;
    while p < 7 {
        let mut i = 0;
        while i < 64 {
            t[0][p][i] = joy_bahosi(p, i, false);
            t[1][p][i] = -joy_bahosi(p, i, true);
            i += 1;
        }
        p += 1;
    }
    t
}
static JOY: [[[i32; 64]; 7]; 2] = jadval();

const fn aralash(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9E37_79B9_7F4A_7C15);
    x = (x ^ (x >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    x = (x ^ (x >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    x ^ (x >> 31)
}
const fn kalitlar() -> [u64; 832] {
    let mut t = [0; 832];
    let mut i = 0;
    while i < 832 {
        t[i] = aralash(0x5EED + i as u64 * 7919);
        i += 1;
    }
    t
}
/// 0..768 — dona×katak, 768..784 — rokirovka, 784..792 — en passant ustuni, 800 — navbat
static ZOB: [u64; 832] = kalitlar();
#[inline(always)]
fn zob(p: i8, i: usize) -> u64 {
    ZOB[(tomon(p) * 6 + p.unsigned_abs() as usize - 1) * 64 + i]
}

impl Holat {
    pub fn yangi(b: [i8; 64], kim: i8, roq: u8, ep: i8) -> Option<Holat> {
        let mut h = Holat { b, kim, roq: roq & 15, ep: if (0..64).contains(&ep) { ep } else { -1 }, shoh: [255; 2], kalit: 0, ball: 0, katta: 0 };
        for i in 0..64 {
            let p = b[i];
            if p == 0 {
                continue;
            }
            h.kalit ^= zob(p, i);
            h.ball += JOY[tomon(p)][p.unsigned_abs() as usize][i];
            match p.abs() {
                K => h.shoh[tomon(p)] = i as u8,
                P => {}
                q => h.katta += QIYMAT[q as usize],
            }
        }
        if h.shoh[0] > 63 || h.shoh[1] > 63 {
            return None;
        }
        h.kalit ^= ZOB[768 + h.roq as usize];
        if h.ep >= 0 {
            h.kalit ^= ZOB[784 + (h.ep & 7) as usize];
        }
        if kim < 0 {
            h.kalit ^= ZOB[800];
        }
        Some(h)
    }

    /// `kim` tomoni shu katakka hujum qilyaptimi
    pub fn hujum(&self, i: usize, kim: i8) -> bool {
        let (r, c) = ((i >> 3) as i32, (i & 7) as i32);
        let pr = r + kim as i32;
        for dc in [-1, 1] {
            if ichida(pr, c + dc) && self.b[(pr * 8 + c + dc) as usize] == P * kim {
                return true;
            }
        }
        for (dr, dc) in OT {
            if ichida(r + dr, c + dc) && self.b[((r + dr) * 8 + c + dc) as usize] == N * kim {
                return true;
            }
        }
        for (k, (dr, dc)) in YON.into_iter().enumerate() {
            let (mut rr, mut cc, mut yaqin) = (r + dr, c + dc, true);
            while ichida(rr, cc) {
                let p = self.b[(rr * 8 + cc) as usize] * kim;
                if p != 0 {
                    if p == Q || (k < 4 && p == R) || (k >= 4 && p == B) || (yaqin && p == K) {
                        return true;
                    }
                    break;
                }
                yaqin = false;
                rr += dr;
                cc += dc;
            }
        }
        false
    }
    #[inline(always)]
    pub fn shohda(&self, kim: i8) -> bool {
        self.hujum(self.shoh[tomon(kim)] as usize, -kim)
    }

    /// Hamma yurishlar (shoh ostida qolishi tekshirilmagan). `faqat_ur` — faqat urish va farzin qilish.
    pub fn yurlar(&self, out: &mut Yurlar, faqat_ur: bool) {
        out.n = 0;
        let kim = self.kim;
        for i in 0..64usize {
            let p = self.b[i] * kim;
            if p <= 0 {
                continue;
            }
            let (r, c) = ((i >> 3) as i32, (i & 7) as i32);
            match p {
                P => {
                    let d = -(kim as i32);
                    let (bosh, oxir) = if kim > 0 { (6, 0) } else { (1, 7) };
                    if !ichida(r + d, c) {
                        continue;
                    }
                    let f = ((r + d) * 8 + c) as usize;
                    let farz = r + d == oxir;
                    if self.b[f] == 0 && (!faqat_ur || farz) {
                        out.qosh(i, f, if farz { FARZIN } else { ODDIY });
                        if r == bosh {
                            let g = ((r + 2 * d) * 8 + c) as usize;
                            if self.b[g] == 0 {
                                out.qosh(i, g, IKKI);
                            }
                        }
                    }
                    for dc in [-1, 1] {
                        if !ichida(r + d, c + dc) {
                            continue;
                        }
                        let t = ((r + d) * 8 + c + dc) as usize;
                        if self.b[t] * kim < 0 {
                            out.qosh(i, t, if farz { FARZIN } else { ODDIY });
                        } else if t as i32 == self.ep as i32 {
                            out.qosh(i, t, YOLDA);
                        }
                    }
                }
                N | K => {
                    for (dr, dc) in if p == N { OT } else { YON } {
                        if !ichida(r + dr, c + dc) {
                            continue;
                        }
                        let t = ((r + dr) * 8 + c + dc) as usize;
                        let q = self.b[t] * kim;
                        if q < 0 || (q == 0 && !faqat_ur) {
                            out.qosh(i, t, ODDIY);
                        }
                    }
                    if p == K && !faqat_ur {
                        let (uy, kk, qq) = if kim > 0 { (60, ROQ_WK, ROQ_WQ) } else { (4, ROQ_BK, ROQ_BQ) };
                        if i == uy && self.roq & (kk | qq) != 0 && !self.hujum(uy, -kim) {
                            let b = &self.b;
                            if self.roq & kk != 0 && b[uy + 1] == 0 && b[uy + 2] == 0 && b[uy + 3] == R * kim && !self.hujum(uy + 1, -kim) && !self.hujum(uy + 2, -kim) {
                                out.qosh(i, uy + 2, ROQ_K);
                            }
                            if self.roq & qq != 0
                                && b[uy - 1] == 0
                                && b[uy - 2] == 0
                                && b[uy - 3] == 0
                                && b[uy - 4] == R * kim
                                && !self.hujum(uy - 1, -kim)
                                && !self.hujum(uy - 2, -kim)
                            {
                                out.qosh(i, uy - 2, ROQ_Q);
                            }
                        }
                    }
                }
                _ => {
                    let y = match p {
                        R => &YON[..4],
                        B => &YON[4..],
                        _ => &YON[..],
                    };
                    for &(dr, dc) in y {
                        let (mut rr, mut cc) = (r + dr, c + dc);
                        while ichida(rr, cc) {
                            let t = (rr * 8 + cc) as usize;
                            let q = self.b[t] * kim;
                            if q != 0 {
                                if q < 0 {
                                    out.qosh(i, t, ODDIY);
                                }
                                break;
                            }
                            if !faqat_ur {
                                out.qosh(i, t, ODDIY);
                            }
                            rr += dr;
                            cc += dc;
                        }
                    }
                }
            }
        }
    }

    #[inline(always)]
    fn ol(&mut self, i: usize) {
        let p = self.b[i];
        if p != 0 {
            self.kalit ^= zob(p, i);
            self.ball -= JOY[tomon(p)][p.unsigned_abs() as usize][i];
            if p.abs() != P {
                self.katta -= QIYMAT[p.unsigned_abs() as usize];
            }
            self.b[i] = 0;
        }
    }
    #[inline(always)]
    fn qoy(&mut self, p: i8, i: usize) {
        self.b[i] = p;
        self.kalit ^= zob(p, i);
        self.ball += JOY[tomon(p)][p.unsigned_abs() as usize][i];
        if p.abs() != P {
            self.katta += QIYMAT[p.unsigned_abs() as usize];
        }
    }

    pub fn qil(&self, m: Yur) -> Holat {
        let mut h = self.clone();
        let (dan, ga, kim) = (m.dan as usize, m.ga as usize, self.kim);
        let p = self.b[dan];
        h.ol(dan);
        h.ol(ga);
        h.qoy(if m.tur == FARZIN { Q * kim } else { p }, ga);
        match m.tur {
            YOLDA => h.ol((dan & !7) + (ga & 7)),
            ROQ_K => {
                h.ol(ga + 1);
                h.qoy(R * kim, ga - 1);
            }
            ROQ_Q => {
                h.ol(ga - 2);
                h.qoy(R * kim, ga + 1);
            }
            _ => {}
        }
        if p.abs() == K {
            h.shoh[tomon(kim)] = ga as u8;
            h.roq &= if kim > 0 { !(ROQ_WK | ROQ_WQ) } else { !(ROQ_BK | ROQ_BQ) };
        }
        for (i, x) in [(63, ROQ_WK), (56, ROQ_WQ), (7, ROQ_BK), (0, ROQ_BQ)] {
            if dan == i || ga == i {
                h.roq &= !x;
            }
        }
        h.kalit ^= ZOB[768 + self.roq as usize] ^ ZOB[768 + h.roq as usize] ^ ZOB[800];
        if self.ep >= 0 {
            h.kalit ^= ZOB[784 + (self.ep & 7) as usize];
        }
        h.ep = if m.tur == IKKI { ((dan + ga) / 2) as i8 } else { -1 };
        if h.ep >= 0 {
            h.kalit ^= ZOB[784 + (h.ep & 7) as usize];
        }
        h.kim = -kim;
        h
    }

    pub fn qonuniy(&self) -> Vec<Yur> {
        let mut l = Yurlar { t: [Yur::default(); 256], n: 0 };
        self.yurlar(&mut l, false);
        l.t[..l.n].iter().copied().filter(|&m| !self.qil(m).shohda(self.kim)).collect()
    }

    /// Yurayotgan tomon nuqtai nazaridan baho
    fn baho(&self) -> i32 {
        let mut s = self.ball;
        if self.katta <= 2600 {
            // O'yin oxiri: shoh markazga chiqadi, yutayotgan tomon raqib shohini chetga siqadi
            let m = |i: u8| {
                let (r, c) = ((i >> 3) as i32, (i & 7) as i32);
                r.min(7 - r) + c.min(7 - c)
            };
            let (w, b) = (self.shoh[0], self.shoh[1]);
            s += (m(w) - m(b)) * 9;
            for (t, k) in [(0usize, w), (1, b)] {
                let r = (k >> 3) as i32;
                let adv = if t == 0 { 7 - r } else { r };
                s += (if t == 0 { 1 } else { -1 }) * if adv == 0 { -10 } else { adv * 8 }; // o'rta o'yindagi jarimani bekor qiladi
            }
            if s.abs() > 200 {
                let d = ((w >> 3) as i32 - (b >> 3) as i32).abs().max(((w & 7) as i32 - (b & 7) as i32).abs());
                s += s.signum() * (7 - d) * 6;
            }
        }
        s * self.kim as i32 + 8 // navbat ustunligi
    }
}

pub fn perft(h: &Holat, d: u32) -> u64 {
    let l = h.qonuniy();
    if d <= 1 {
        return l.len() as u64;
    }
    l.into_iter().map(|m| perft(&h.qil(m), d - 1)).sum()
}

#[derive(Clone, Copy, Default)]
struct Yozuv {
    kalit: u64,
    v: i16,
    dan: u8,
    ga: u8,
    d: i8,
    tur: u8, // 0 bo'sh, 1 aniq, 2 pastki, 3 yuqori
}
const TT: usize = 1 << 17;

pub struct Oylash {
    tt: Vec<Yozuv>,
    killer: [[Yur; 2]; 80],
    tarix: [[i32; 64]; 64],
    yol: Vec<u64>,
    pub tugun: u64,
    chek: u64,
    /// tinch qidiruv chuqurligi (past darajalarda 0 — urishlar oxirigacha hisoblanmaydi, shuning uchun adashadi)
    pub tinchlik: i32,
}

impl Oylash {
    pub fn yangi(chek: u64) -> Self {
        Oylash { tt: vec![Yozuv::default(); TT], killer: [[Yur::default(); 2]; 80], tarix: [[0; 64]; 64], yol: Vec::with_capacity(96), tugun: 0, chek, tinchlik: 8 }
    }
    #[inline(always)]
    fn tugadi(&self) -> bool {
        self.tugun >= self.chek
    }

    fn sarala(&self, h: &Holat, l: &Yurlar, b: &mut [i32; 256], tt: (u8, u8), ply: usize) {
        for k in 0..l.n {
            let m = l.t[k];
            let ol = if m.tur == YOLDA { P } else { h.b[m.ga as usize].abs() };
            b[k] = if (m.dan, m.ga) == tt {
                1 << 30
            } else if ol != 0 || m.tur == FARZIN {
                (1 << 24) + QIYMAT[ol as usize] * 16 - QIYMAT[h.b[m.dan as usize].unsigned_abs() as usize] + if m.tur == FARZIN { 9000 } else { 0 }
            } else if m == self.killer[ply][0] {
                1 << 23
            } else if m == self.killer[ply][1] {
                1 << 22
            } else {
                self.tarix[m.dan as usize][m.ga as usize].min((1 << 22) - 1)
            };
        }
    }

    fn tinch(&mut self, h: &Holat, mut a: i32, be: i32, d: i32) -> i32 {
        self.tugun += 1;
        let s = h.baho();
        if s >= be || d == 0 {
            return s;
        }
        a = a.max(s);
        let mut l = Yurlar { t: [Yur::default(); 256], n: 0 };
        h.yurlar(&mut l, true);
        let mut b = [0; 256];
        self.sarala(h, &l, &mut b, (0, 0), 79);
        for k in 0..l.n {
            keltir(&mut l, &mut b, k);
            let m = l.t[k];
            // Eng yaxshi holatda ham yetmaydigan urishlar — tashlab ketiladi
            let ol = if m.tur == YOLDA { P } else { h.b[m.ga as usize].abs() };
            if m.tur != FARZIN && s + QIYMAT[ol as usize] + 180 < a {
                continue;
            }
            let n = h.qil(m);
            if n.shohda(h.kim) {
                continue;
            }
            let v = -self.tinch(&n, -be, -a, d - 1);
            if v >= be {
                return v;
            }
            a = a.max(v);
        }
        a
    }

    fn qidir(&mut self, h: &Holat, mut d: i32, ply: usize, mut a: i32, be: i32) -> i32 {
        if ply > 0 && self.yol.contains(&h.kalit) {
            return 0; // takrorlanish — durang
        }
        let shoh = h.shohda(h.kim);
        if shoh {
            d += 1;
        }
        if d <= 0 || ply >= 70 {
            return self.tinch(h, a, be, self.tinchlik);
        }
        self.tugun += 1;
        if self.tugadi() {
            return h.baho();
        }
        let a0 = a;
        let joy = (h.kalit as usize) & (TT - 1);
        let y = self.tt[joy];
        let mut tt = (0, 0);
        if y.tur != 0 && y.kalit == h.kalit {
            tt = (y.dan, y.ga);
            if y.d as i32 >= d {
                let mut v = y.v as i32;
                if v > MOT - 200 {
                    v -= ply as i32;
                } else if v < -MOT + 200 {
                    v += ply as i32;
                }
                if y.tur == 1 || (y.tur == 2 && v >= be) || (y.tur == 3 && v <= a) {
                    return v;
                }
            }
        }
        let mut l = Yurlar { t: [Yur::default(); 256], n: 0 };
        h.yurlar(&mut l, false);
        let mut b = [0; 256];
        self.sarala(h, &l, &mut b, tt, ply);
        self.yol.push(h.kalit);
        let (mut eng, mut em, mut nechta) = (-CHEKSIZ, Yur::default(), 0);
        for k in 0..l.n {
            keltir(&mut l, &mut b, k);
            let m = l.t[k];
            let n = h.qil(m);
            if n.shohda(h.kim) {
                continue;
            }
            nechta += 1;
            let tinchmi = h.b[m.ga as usize] == 0 && m.tur != FARZIN && m.tur != YOLDA;
            let v = if nechta == 1 {
                -self.qidir(&n, d - 1, ply + 1, -be, -a)
            } else {
                // Oxirroqda turgan tinch yurishlar avval sayozroq tekshiriladi
                let kam = (d >= 3 && nechta > 5 && tinchmi && !shoh) as i32;
                let mut v = -self.qidir(&n, d - 1 - kam, ply + 1, -a - 1, -a);
                if v > a && (kam > 0 || v < be) {
                    v = -self.qidir(&n, d - 1, ply + 1, -be, -a);
                }
                v
            };
            if self.tugadi() {
                break;
            }
            if v > eng {
                eng = v;
                em = m;
            }
            a = a.max(v);
            if a >= be {
                if tinchmi {
                    if self.killer[ply][0] != m {
                        self.killer[ply][1] = self.killer[ply][0];
                        self.killer[ply][0] = m;
                    }
                    self.tarix[m.dan as usize][m.ga as usize] += d * d;
                }
                break;
            }
        }
        self.yol.pop();
        if nechta == 0 {
            return if shoh { -MOT + ply as i32 } else { 0 };
        }
        if self.tugadi() {
            return if eng > -CHEKSIZ { eng } else { h.baho() };
        }
        let v = if eng > MOT - 200 {
            eng + ply as i32
        } else if eng < -MOT + 200 {
            eng - ply as i32
        } else {
            eng
        };
        self.tt[joy] = Yozuv { kalit: h.kalit, v: v as i16, dan: em.dan, ga: em.ga, d: d.min(100) as i8, tur: if eng >= be { 2 } else if eng <= a0 { 3 } else { 1 } };
        eng
    }

    /// (yurish, baho, yetgan chuqurligi). `keng` — shuncha ball ichidagi yurishlar orasida tasodifiy tanlaydi.
    pub fn eng_yaxshi(&mut self, h: &Holat, chuqur: i32, keng: i32, r: &mut Tasodif) -> Option<(Yur, i32, i32)> {
        let mut l = h.qonuniy();
        for i in (1..l.len()).rev() {
            l.swap(i, r.gacha(i + 1));
        }
        let mut javob = (*l.first()?, 0, 0);
        if l.len() == 1 {
            return Some(javob);
        }
        let mut b: Vec<(i32, Yur)> = l.into_iter().map(|m| (0, m)).collect();
        self.yol.push(h.kalit);
        for d in 1..=chuqur {
            let (mut eng, mut em) = (-CHEKSIZ, None);
            for x in b.iter_mut() {
                let v = -self.qidir(&h.qil(x.1), d - 1, 1, -CHEKSIZ, -(eng - keng).max(-CHEKSIZ));
                if self.tugadi() {
                    break;
                }
                x.0 = v;
                let v = v + if keng > 0 { r.gacha(keng as usize + 1) as i32 } else { 0 };
                if v > eng {
                    eng = v;
                    em = Some(x.1);
                }
            }
            // Vaqt (tugunlar) tugagan bo'lsa ham, shu chuqurlikda topilgan yaxshirog'i olinadi: birinchi tekshirilgani — avvalgi eng yaxshisi
            if let Some(m) = em {
                javob = (m, eng, d);
            }
            if self.tugadi() || eng.abs() > MOT - 200 {
                break;
            }
            b.sort_by_key(|x| (x.1 != javob.0, -x.0));
        }
        self.yol.pop();
        Some(javob)
    }
}

#[inline(always)]
fn keltir(l: &mut Yurlar, b: &mut [i32; 256], k: usize) {
    let mut e = k;
    for j in k + 1..l.n {
        if b[j] > b[e] {
            e = j;
        }
    }
    l.t.swap(k, e);
    b.swap(k, e);
}

/// Daraja 1..10 -> (chuqurlik, xato qilish ehtimoli %, tanlash kengligi, tugunlar cheki)
fn daraja(l: i32) -> (i32, usize, i32, u64) {
    match l {
        i32::MIN..=1 => (1, 60, 40, 300_000),
        2 => (1, 48, 40, 300_000),
        3 => (1, 34, 40, 300_000),
        4 => (2, 38, 40, 300_000),
        5 => (1, 24, 40, 300_000),
        6 => (2, 14, 20, 300_000),
        7 => (3, 12, 12, 300_000),
        8 => (4, 3, 4, 500_000),
        9 => (5, 0, 3, 900_000),
        _ => (8, 0, 2, 1_500_000),
    }
}

/// JS uchun: xotiraning boshida 64 bayt — donalar (0 bo'sh, 1..6 oq, 9..14 qora). Javob: dan | ga << 6, yurish yo'q bo'lsa -1.
///
/// # Safety
/// `x` — kamida 64 baytli joy.
#[no_mangle]
pub unsafe extern "C" fn shaxmat_yur(x: *const u8, oq: i32, roq: i32, ep: i32, l: i32, urug: u32) -> i32 {
    let x = std::slice::from_raw_parts(x, 64);
    let mut b = [0i8; 64];
    for (a, &v) in b.iter_mut().zip(x) {
        *a = match v {
            1..=6 => v as i8,
            9..=14 => -(v as i8 - 8),
            _ => 0,
        };
    }
    let Some(h) = Holat::yangi(b, if oq != 0 { 1 } else { -1 }, roq as u8, ep.clamp(-1, 63) as i8) else { return -1 };
    let mut r = Tasodif::yangi(urug);
    let (d, xato, keng, chek) = daraja(l);
    let ms = h.qonuniy();
    if ms.is_empty() {
        return -1;
    }
    let m = if r.gacha(100) < xato {
        ms[r.gacha(ms.len())]
    } else {
        let mut o = Oylash::yangi(chek);
        o.tinchlik = if l >= 5 { 8 } else { 0 };
        match o.eng_yaxshi(&h, d, keng, &mut r) {
            Some((m, _, _)) => m,
            None => return -1,
        }
    };
    m.dan as i32 | (m.ga as i32) << 6
}
