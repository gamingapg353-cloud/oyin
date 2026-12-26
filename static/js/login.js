// Kirish sahifasi: login/parol, emailga kelgan kod, Google va GitHub, tomonlarning surilishi
(() => {
  const { store, api } = window.Oyin;
  const $ = (id) => document.getElementById(id);

  // ---------------- Kirish ↔ Ro'yxatdan o'tish ----------------
  const container = $('container');
  const signIn = container.querySelector('.sing-in');
  const signUp = container.querySelector('.sing-up');
  const panelLeft = container.querySelector('.toggle-left');
  const panelRight = container.querySelector('.toggle-right');

  function slide(toRegister) {
    container.classList.toggle('active', toRegister);
    // ko'rinmay turgan tomonga Tab bilan ham o'tib bo'lmasin
    signIn.inert = toRegister;
    panelRight.inert = toRegister;
    signUp.inert = !toRegister;
    panelLeft.inert = !toRegister;
  }
  $('to-register').addEventListener('click', () => slide(true));
  $('to-login').addEventListener('click', () => { slide(false); form.elements.login.focus(); });

  // ---------------- Umumiy ----------------
  const errorOf = (f) => f.querySelector('.form-error');
  function showError(f, message) {
    errorOf(f).textContent = message;
    errorOf(f).hidden = false;
  }
  function hideError(f) { errorOf(f).hidden = true; }

  // ---------------- Login va parol ----------------
  const form = $('login-form');
  const loginInput = form.elements.login;
  const passwordInput = form.elements.password;
  const codeInput = form.elements.code;       // owner'ning ikki bosqichli kodi
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('input', () => hideError(form));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const login = loginInput.value.trim();
    const password = passwordInput.value.trim();
    if (!login || !password) {
      showError(form, 'Login va parolni kiriting');
      (login ? passwordInput : loginInput).focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Tekshirilmoqda…';
    try {
      const role = store.get('lastRole') === 'owner' ? 'owner' : 'user'; // server ikkalasini ham sinaydi, bu faqat navbat
      const body = { role, login, password };
      if (!codeInput.hidden) body.code = codeInput.value.trim();
      const data = await api('/api/login', { method: 'POST', body });
      store.set('lastRole', data.role || role);
      window.location.href = data.redirect || '/panel';
    } catch (err) {
      showError(form, err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kirish';
      if (err.data?.need_code) {
        codeInput.hidden = false;
        codeInput.select();
        return;
      }
      passwordInput.select();
    }
  });

  // ---------------- Emailga kelgan kod ----------------
  const mail = $('email-form');
  function show(name) {
    if (!mail) return;
    form.hidden = name === 'email';
    mail.hidden = name !== 'email';
    (name === 'email' ? mail.elements.email : loginInput).focus();
  }
  container.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => show(b.dataset.go)));
  form.querySelector('[data-forgot]').addEventListener('click', () => {
    if (mail) {
      if (loginInput.value.includes('@')) mail.elements.email.value = loginInput.value.trim();
      show('email');
    } else {
      showError(form, "Ustozingizga ayting — u sizga yangi parol qo'yib beradi");
    }
  });

  // Ikki qadamli forma: 1) ma'lumot yuboriladi, emailga kod ketadi; 2) kod tasdiqlanadi.
  // «Email bilan kirish» ham, «Ro'yxatdan o'tish» ham shu bilan ishlaydi.
  function codeForm(f, { read, askUrl, askText, verifyText, lead, onStep }) {
    const code = f.elements.code;
    const send = f.querySelector('button[type="submit"]');
    const resend = f.querySelector('[data-resend]');
    const leadEl = f.querySelector('[data-lead]');
    let sentTo = '';
    let timer = 0;

    function setStep(email) {
      sentTo = email;
      resend.hidden = !email;
      send.textContent = email ? verifyText : askText;
      leadEl.textContent = lead(email);
      onStep(email);
    }

    function countdown(sec) {
      clearInterval(timer);
      let left = sec;
      const draw = () => {
        resend.disabled = left > 0;
        resend.textContent = left > 0 ? `Qayta yuborish (${left})` : 'Kodni qayta yuborish';
        if (left <= 0) clearInterval(timer);
        left -= 1;
      };
      draw();
      timer = setInterval(draw, 1000);
    }

    async function ask() {
      const body = read();
      if (!body) return;
      send.disabled = true;
      resend.disabled = true;
      try {
        const data = await api(askUrl, { method: 'POST', body });
        hideError(f);
        setStep(body.email);
        countdown(data.wait);
        code.value = '';
        code.focus();
      } catch (err) {
        showError(f, err.message);
        if (err.data?.field) f.elements[err.data.field].focus();
        resend.disabled = false;
      } finally {
        send.disabled = false;
      }
    }

    async function verify() {
      if (!/^\d{6}$/.test(code.value)) { showError(f, '6 xonali kodni yozing'); code.focus(); return; }
      send.disabled = true;
      try {
        const data = await api(`${askUrl}/verify`, { method: 'POST', body: { email: sentTo, code: code.value } });
        store.set('lastRole', 'user');
        window.location.href = data.redirect;
      } catch (err) {
        showError(f, err.message);
        send.disabled = false;
        code.select();
      }
    }

    f.addEventListener('submit', (event) => {
      event.preventDefault();
      if (sentTo) verify(); else ask();
    });
    resend.addEventListener('click', ask);
    f.addEventListener('input', (event) => {
      hideError(f);
      if (event.target !== code) return;
      code.value = code.value.replace(/\D/g, '');
      if (code.value.length === 6 && !send.disabled) verify();
    });
    return { back: () => { hideError(f); setStep(''); }, sent: () => Boolean(sentTo) };
  }

  if (mail) {
    const emailInput = mail.elements.email;
    const flow = codeForm(mail, {
      askUrl: '/api/login/email',
      askText: 'Kod yuborish',
      verifyText: 'Tasdiqlash',
      read: () => {
        const email = emailInput.value.trim().toLowerCase();
        if (email) return { email };
        showError(mail, 'Emailni yozing');
        emailInput.focus();
        return null;
      },
      lead: (email) => (email
        ? `Agar ${email} saytda bo'lsa, unga kod yubordik. Kelmasa, «Spam»ni ham qarang.`
        : 'Emailingizga 6 xonali kod yuboramiz'),
      onStep: (email) => { mail.elements.code.hidden = !email; },
    });
    emailInput.addEventListener('input', () => { if (flow.sent()) flow.back(); });
  }

  // ---------------- Ro'yxatdan o'tish ----------------
  const reg = $('signup-form');
  if (!reg.elements.name.disabled) {
    const [step1, step2] = reg.querySelectorAll('[data-step]');
    const edit = reg.querySelector('[data-edit]');
    const flow = codeForm(reg, {
      askUrl: '/api/signup',
      askText: "Ro'yxatdan o'tish",
      verifyText: 'Akkaunt ochish',
      read: () => {
        const { name, email, password } = reg.elements;
        const empty = [name, email, password].find((x) => !x.value.trim());
        if (empty) {
          showError(reg, "Hamma joyni to'ldiring");
          empty.focus();
          return null;
        }
        return { name: name.value.trim(), email: email.value.trim().toLowerCase(), password: password.value.trim() };
      },
      lead: (email) => (email ? `${email} ga 6 xonali kod yubordik. Kelmasa, «Spam»ni ham qarang.` : ''),
      onStep: (email) => {
        step1.hidden = Boolean(email);
        step2.hidden = !email;
        edit.hidden = !email;
        reg.querySelector('[data-title]').textContent = email ? 'Kodni yozing' : 'Akkaunt ochish';
      },
    });
    edit.addEventListener('click', () => { flow.back(); reg.elements.name.focus(); });
  }

  // ---------------- Google / GitHub'dan xato bilan qaytsa ----------------
  const PROBLEMS = {
    yoqilmagan: 'Google va GitHub bilan kirish tez orada ochiladi. Hozircha login va parol bilan kiring',
    eskirgan: "Vaqti o'tib ketdi. Qaytadan bosing",
    bekor: 'Bekor qilindi',
    aloqa: "Google yoki GitHub javob bermadi. Birozdan keyin urinib ko'ring",
    topilmadi: "Bu email saytda yo'q. Yangi bo'lsangiz — «Ro'yxatdan o'tish»ni bosing. Akkauntingiz bo'lsa — login va parol bilan kiring",
    qurilma: "Bu akkaunt boshqa qurilmaga tegishli. Ustozingizdan ruxsat so'rang",
    yopiq: "Ro'yxatdan o'tish hozir yopiq. Login va parolni ustozingizdan oling",
    emailsiz: 'U yerda tasdiqlangan emailingiz topilmadi. Emailni tasdiqlab, qayta bosing',
    kop: "Juda ko'p akkaunt ochildi. Bir soatdan keyin urinib ko'ring",
  };
  const query = new URLSearchParams(window.location.search);
  const problem = PROBLEMS[query.get('xato')];
  if (problem) {
    const onReg = query.get('yangi') === '1';
    if (onReg) slide(true);
    showError(onReg ? reg : form, problem);
    window.history.replaceState(null, '', '/');
    if (onReg) return;
  }

  loginInput.focus();
})();

// Reklama videosi: ovozsiz aylanadi, tugma ovozini yoqadi
(() => {
  const b = document.getElementById('ad-sound'), v = b?.parentElement.querySelector('video');
  if (!v) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.autoplay = false; v.pause(); v.controls = true; }
  b.addEventListener('click', () => {
    v.muted = !v.muted;
    if (!v.muted) { v.currentTime = 0; v.play().catch(() => {}); }
    b.textContent = v.muted ? 'Ovozini yoqish' : "Ovozini o'chirish";
    b.setAttribute('aria-pressed', String(!v.muted));
  });
})();
