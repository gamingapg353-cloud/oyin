//! Oddiy tasodifiy sonlar (xorshift): urug'ni JS beradi.

pub struct Tasodif(u64);

impl Tasodif {
    pub fn yangi(urug: u32) -> Self {
        Tasodif((urug as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15) ^ 0xD1B5_4A32_D192_ED03 | 1)
    }
    pub fn keyingi(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }
    /// 0..n (n > 0)
    pub fn gacha(&mut self, n: usize) -> usize {
        ((self.keyingi() >> 32) as usize) % n
    }
}
