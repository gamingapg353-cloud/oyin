//! O'yinning og'ir hisoblari Rust'da:
//!   bilyard.rs — sharlar fizikasi. Bitta kod ham serverda (Python ctypes orqali), ham brauzerda (WebAssembly) ishlaydi,
//!                shuning uchun ikkalasida natija bitta-bitta bir xil chiqadi.
//!   ball.rs    — dars testining ball hisobi: to'g'ri / xato, kimga nechta ball (faqat serverda)
//!   shaxmat.rs — shaxmat AI'si (faqat brauzerda)
//!   shashka.rs — shashka AI'si (faqat brauzerda)
//! Yig'ish va ulash: py/build_rust.py, py/tez.py (server), static/js/tez.js (brauzer).
// Serverdagi (Linux) nusxa hech qanday kutubxonaga bog'liq emas — shuning uchun istalgan Linux'da ishlaydi.
#![cfg_attr(all(target_os = "linux", not(test)), no_std)]

#[cfg(not(target_arch = "wasm32"))]
pub mod ball;
pub mod bilyard;
#[cfg(not(target_os = "linux"))]
pub mod shashka;
#[cfg(not(target_os = "linux"))]
pub mod shaxmat;
#[cfg(not(target_os = "linux"))]
pub mod tasodif;

#[cfg(all(target_os = "linux", not(test)))]
#[panic_handler]
fn xato(_: &core::panic::PanicInfo) -> ! {
    // Bilyard va ball kodida bunga yo'l yo'q (hamma indeks chegarada); baribir yetib kelsa — jarayon to'xtaydi, osilib qolmaydi
    unsafe { core::arch::asm!("ud2", options(noreturn)) }
}

// Tayyor `core` kutubxonasi shu nomni so'raydi (xatodan qaytish uchun). Bizda xato bo'lsa jarayon to'xtaydi, ya'ni bu hech qachon chaqirilmaydi.
#[cfg(all(target_os = "linux", not(test)))]
#[no_mangle]
pub extern "C" fn rust_eh_personality() {}

/// Fayl qaysi hisob bilan yig'ilganini bildiradi: Python va JS shu raqamga qarab tekshiradi.
#[no_mangle]
pub extern "C" fn oyin_versiya() -> i32 {
    2
}

/// Brauzer uchun: JS ma'lumotni shu joyga yozadi va javobni shu yerdan o'qiydi.
#[cfg(target_arch = "wasm32")]
#[no_mangle]
pub extern "C" fn oyin_xotira() -> *mut u64 {
    static mut XOTIRA: [u64; 1024] = [0; 1024];
    &raw mut XOTIRA as *mut u64
}
