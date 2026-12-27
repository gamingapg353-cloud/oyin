//! Bilyard: 16 ta shar (0 — oq). Python'dagi bil_zarba() va JS'dagi zarbaYurgiz() bilan bir xil hisob.

pub const N: usize = 16;
const R: f64 = 2.6;
const W: f64 = 200.0;
const H: f64 = 100.0;
const DT: f64 = 1.0 / 90.0;
const TORMOZ: f64 = 26.0;
const ENG_KOP: i32 = 1500;
const CHONTAK: [(f64, f64, f64); 6] = [
    (0.0, 0.0, 6.6),
    (100.0, -1.2, 5.6),
    (200.0, 0.0, 6.6),
    (0.0, 100.0, 6.6),
    (100.0, 101.2, 5.6),
    (200.0, 100.0, 6.6),
];

/// Xotiradagi tartibi Python (ctypes) va JS (Float64Array/Int32Array) bilan kelishilgan — o'zgartirsangiz, u yerda ham o'zgartiring.
#[repr(C)]
#[derive(Clone)]
pub struct Stol {
    /// har shar: x, y, tezlik x, tezlik y
    pub shar: [[f64; 4]; N],
    /// shu qadamlardagi eng kuchli urilish (ovoz uchun)
    pub urildi: f64,
    /// shar stolda bormi
    pub bor: [i32; N],
    /// cho'ntakka tushganlar tartibi
    pub kir: [i32; N],
    pub kirdi: i32,
    pub qadam: i32,
}

#[cfg(target_arch = "x86_64")]
#[inline(always)]
fn ildiz(x: f64) -> f64 {
    use core::arch::x86_64::{_mm_cvtsd_f64, _mm_set_sd, _mm_sqrt_sd};
    unsafe {
        let a = _mm_set_sd(x);
        _mm_cvtsd_f64(_mm_sqrt_sd(a, a))
    }
}
#[cfg(not(target_arch = "x86_64"))]
#[inline(always)]
fn ildiz(x: f64) -> f64 {
    x.sqrt()
}

impl Stol {
    /// Bitta qadam (1/90 soniya). false — hamma shar to'xtadi.
    pub fn yur(&mut self) -> bool {
        if self.qadam >= ENG_KOP {
            return false;
        }
        self.qadam += 1;
        let mut yurdi = false;
        for i in 0..N {
            if self.bor[i] == 0 {
                continue;
            }
            let s = &mut self.shar[i];
            if s[2] == 0.0 && s[3] == 0.0 {
                continue;
            }
            yurdi = true;
            s[0] += s[2] * DT;
            s[1] += s[3] * DT;
            let v = ildiz(s[2] * s[2] + s[3] * s[3]);
            let k = v - TORMOZ * DT;
            if k <= 0.0 {
                s[2] = 0.0;
                s[3] = 0.0;
            } else {
                s[2] = s[2] * k / v;
                s[3] = s[3] * k / v;
            }
            let (x, y) = (s[0], s[1]);
            if CHONTAK.iter().any(|&(px, py, pr)| {
                let (a, c) = (x - px, y - py);
                a * a + c * c < pr * pr
            }) {
                self.bor[i] = 0;
                if let Some(joy) = self.kir.get_mut(self.kirdi as usize) {
                    *joy = i as i32;
                    self.kirdi += 1;
                }
                continue;
            }
            if s[0] < R {
                s[0] = R;
                s[2] = -s[2] * 0.8;
            } else if s[0] > W - R {
                s[0] = W - R;
                s[2] = -s[2] * 0.8;
            }
            if s[1] < R {
                s[1] = R;
                s[3] = -s[3] * 0.8;
            } else if s[1] > H - R {
                s[1] = H - R;
                s[3] = -s[3] * 0.8;
            }
        }
        if !yurdi {
            return false;
        }
        for i in 0..N {
            if self.bor[i] == 0 {
                continue;
            }
            let (chap, ong) = self.shar.split_at_mut(i + 1);
            let p = &mut chap[i];
            let mut pm = p[2] != 0.0 || p[3] != 0.0;
            for (q, &bor) in ong.iter_mut().zip(self.bor[i + 1..].iter()) {
                if bor == 0 || !(pm || q[2] != 0.0 || q[3] != 0.0) {
                    continue;
                }
                let (a, c) = (q[0] - p[0], q[1] - p[1]);
                let d2 = a * a + c * c;
                if d2 >= 4.0 * R * R || d2 == 0.0 {
                    continue;
                }
                let d = ildiz(d2);
                let (nx, ny) = (a / d, c / d);
                let o = (2.0 * R - d) / 2.0;
                p[0] -= nx * o;
                p[1] -= ny * o;
                q[0] += nx * o;
                q[1] += ny * o;
                let rel = (p[2] - q[2]) * nx + (p[3] - q[3]) * ny;
                if rel > 0.0 {
                    let im = rel * 0.97;
                    p[2] -= im * nx;
                    p[3] -= im * ny;
                    q[2] += im * nx;
                    q[3] += im * ny;
                    pm = true;
                    if rel > self.urildi {
                        self.urildi = rel;
                    }
                }
            }
        }
        true
    }
}

/// Oq sharga tezlik beradi (joylarni chaqiruvchi yozib qo'ygan bo'ladi).
///
/// # Safety
/// `s` — to'g'ri to'ldirilgan `Stol` manzili.
#[no_mangle]
pub unsafe extern "C" fn bil_boshla(s: *mut Stol, dx: f64, dy: f64) {
    let s = &mut *s;
    for b in s.shar.iter_mut() {
        b[2] = 0.0;
        b[3] = 0.0;
    }
    s.shar[0][2] = dx;
    s.shar[0][3] = dy;
    s.urildi = 0.0;
    s.kirdi = 0;
    s.qadam = 0;
}

/// n tagacha qadam yuradi; 1 — hali harakatda, 0 — to'xtadi.
///
/// # Safety
/// `s` — to'g'ri to'ldirilgan `Stol` manzili.
#[no_mangle]
pub unsafe extern "C" fn bil_yur(s: *mut Stol, n: i32) -> i32 {
    let s = &mut *s;
    for _ in 0..n {
        if !s.yur() {
            return 0;
        }
    }
    1
}

#[no_mangle]
pub extern "C" fn bil_hajm() -> i32 {
    core::mem::size_of::<Stol>() as i32
}
