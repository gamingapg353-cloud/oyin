//! cargo test --release  — qoidalar va qidiruv to'g'riligini tekshiradi (mashhur «perft» sonlari bilan solishtiradi)
use oyin::shaxmat::*;
use oyin::tasodif::Tasodif;
use oyin::{bilyard::*, shashka};

fn fen(s: &str) -> Holat {
    let mut q = s.split(' ');
    let mut b = [0i8; 64];
    let mut i = 0;
    for ch in q.next().unwrap().chars() {
        match ch {
            '/' => {}
            '1'..='8' => i += ch as usize - '0' as usize,
            _ => {
                let p = "PNBRQK".find(ch.to_ascii_uppercase()).unwrap() as i8 + 1;
                b[i] = if ch.is_ascii_uppercase() { p } else { -p };
                i += 1;
            }
        }
    }
    let kim = if q.next() == Some("w") { 1 } else { -1 };
    let roq = q.next().unwrap().chars().map(|c| match c { 'K' => ROQ_WK, 'Q' => ROQ_WQ, 'k' => ROQ_BK, 'q' => ROQ_BQ, _ => 0 }).sum();
    let ep = q.next().map_or(-1, |e| if e == "-" { -1 } else { let e = e.as_bytes(); ((b'8' - e[1]) * 8 + e[0] - b'a') as i8 });
    Holat::yangi(b, kim, roq, ep).unwrap()
}
fn kat(s: &str) -> u8 {
    let e = s.as_bytes();
    (b'8' - e[1]) * 8 + e[0] - b'a'
}

#[test]
fn perft_sonlari() {
    let b = fen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -");
    assert_eq!([1, 2, 3, 4].map(|d| perft(&b, d)), [20, 400, 8902, 197_281]);
    let k = fen("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -");
    assert_eq!([1, 2, 3].map(|d| perft(&k, d)), [48, 2039, 97_862]);
    let e = fen("8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -");
    assert_eq!([1, 2, 3, 4, 5].map(|d| perft(&e, d)), [14, 191, 2812, 43_238, 674_624]);
}

#[test]
fn mot_topadi() {
    // 1 yurishda, 2 yurishda va 3 yurishda mot
    for (f, dan, ga) in [("6k1/5ppp/8/8/8/8/8/R5K1 w - -", "a1", "a8"), ("kbK5/pp6/1P6/8/8/8/8/R7 w - -", "a1", "a6")] {
        let (m, v, _) = Oylash::yangi(3_000_000).eng_yaxshi(&fen(f), 6, 0, &mut Tasodif::yangi(1)).unwrap();
        assert_eq!((m.dan, m.ga), (kat(dan), kat(ga)), "{f} {m:?} {v}");
        assert!(v > 29_000);
    }
    let (_, v, _) = Oylash::yangi(3_000_000).eng_yaxshi(&fen("r5rk/5p1p/5R2/4B3/8/8/7P/7K w - -"), 6, 0, &mut Tasodif::yangi(1)).unwrap();
    assert!(v > 29_000, "3 yurishli mot: {v}");
}

#[test]
fn tekin_farzinni_oladi() {
    let (m, ..) = Oylash::yangi(1_000_000).eng_yaxshi(&fen("rnb1kbnr/pppp1ppp/8/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq -"), 4, 0, &mut Tasodif::yangi(3)).unwrap();
    assert_eq!((m.dan, m.ga), (kat("c1"), kat("g5")));
}

#[test]
fn shashka_qoidalari() {
    let mut b = [0i8; 64];
    for i in 0..64 {
        if (i / 8 + i % 8) % 2 == 1 {
            b[i] = if i / 8 < 3 { 2 } else if i / 8 > 4 { 1 } else { 0 };
        }
    }
    assert_eq!(shashka::navbatlar(&b, 0).n, 7);
    assert_eq!(shashka::navbatlar(&b, 1).n, 7);
    // Ketma-ket ikki tosh urish: oq 5,2 -> 3,4 -> 1,6
    let mut b = [0i8; 64];
    b[5 * 8 + 2] = 1;
    b[4 * 8 + 3] = 2;
    b[2 * 8 + 5] = 2;
    b[1] = 2;
    let n = shashka::navbatlar(&b, 0);
    assert_eq!((n.n, n.t[0].n), (1, 2));
    assert_eq!(n.t[0].taxta.iter().filter(|&&v| v != 0).count(), 2);
    let y = shashka::eng_yaxshi(&b, 0, 10, &mut Tasodif::yangi(1)).unwrap();
    assert_eq!(y.yol[1].ga, 8 + 6);
}

#[test]
fn bilyard_toxtaydi() {
    let mut s: Stol = unsafe { std::mem::zeroed() };
    s.shar[0] = [100.0, 70.0, 0.0, 0.0];
    s.shar[1] = [100.0, 25.0, 0.0, 0.0]; // o'rta cho'ntak ro'parasida
    s.bor[0] = 1;
    s.bor[1] = 1;
    unsafe {
        bil_boshla(&mut s, 0.0, -120.0);
        assert_eq!(bil_yur(&mut s, 1500), 0);
    }
    assert!(s.kirdi == 1 && s.kir[0] == 1 && s.bor[1] == 0 && s.bor[0] == 1, "{:?} {:?}", s.kir, s.shar[0]);
}

#[test]
fn ball_qoidalari() {
    use oyin::ball::*;
    let k = b"0312";
    let n = |holat, togri, oxirgi, jami, soni| Some(Natija { holat, togri, oxirgi, jami, soni });
    assert_eq!(javob(k, b"[]", 0, 0), n(YANGI, true, false, 1, 1));
    assert_eq!(javob(k, b"[0]", 1, 2), n(YANGI, false, false, 1, 2));
    assert_eq!(javob(k, b"[0]", 1, -1), n(YANGI, false, false, 1, 2)); // vaqt tugadi
    assert_eq!(javob(k, b"[0]", 0, 3), n(TAKROR, true, false, 1, 1)); // ikkinchi bosish: ball ham, savol ham o'zgarmaydi
    assert_eq!(javob(k, b"[0, 3, 1]", 3, 2), n(YANGI, true, true, 4, 4));
    assert_eq!(javob(k, b"[0, 3, 1, 2]", 3, 0), n(TAKROR, true, true, 4, 4));
    assert_eq!(javob(k, b"[0, 3, 1, 2]", -1, 0), n(TUGAGAN, false, true, 4, 4));
    assert_eq!(javob(k, b"[0]", 3, 2), n(SAKRASH, false, false, 1, 1));
    for buzuq in [&b""[..], b"[", b"[0", b"[0,]", b"[a]", b"0", b"[0] 1", b"[0.5]", b"[\"0\"]", b"[99999]", b"[0,1,2,3,0]"] {
        assert_eq!(javob(k, buzuq, 0, 0), None, "{:?}", core::str::from_utf8(buzuq));
    }
    assert_eq!(javob(b"", b"[]", 0, 0), None);
    let mut chiq = [9u8; QATOR * 3];
    assert_eq!(sinf(b"0312;[0, 2, null]\n1;[]\n21;[2,1]\n", &mut chiq), Some(3));
    assert_eq!(chiq[..9], [4, 3, 1, 0, TOGRI, XATO, JAVOBSIZ, JAVOBSIZ, 0]);
    assert_eq!(chiq[QATOR..QATOR + 5], [1, 0, 0, 0, JAVOBSIZ]);
    assert_eq!(chiq[QATOR * 2..QATOR * 2 + 6], [2, 2, 2, 0, TOGRI, TOGRI]);
    assert_eq!(sinf(b"0;[]\n0;[]\n0;[]\n0;[]\n", &mut chiq), None); // joy yetmasa — chegaradan chiqmaydi
    assert_eq!(sinf(b"031[0]\n", &mut chiq), None);
}
