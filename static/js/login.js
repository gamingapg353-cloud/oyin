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

  if (mail) {
    const emailInput = mail.elements.email;
    const code = mail.elements.code;
    const send = mail.querySelector('button[type="submit"]');
    const resend = mail.querySelector('[data-resend]');
    const lead = mail.querySelector('[data-email-lead]');
    let sentTo = '';
    let timer = 0;

    function setStep(email) {
      sentTo = email;
      code.hidden = !email;
      resend.hidden = !email;
      send.textContent = email ? 'Tasdiqlash' : 'Kod yuborish';
      lead.textContent = email
        ? `Agar ${email} saytda bo'lsa, unga kod yubordik. Kelmasa, «Spam»ni ham qarang.`
        : 'Emailingizga 6 xonali kod yuboramiz';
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
      const email = emailInput.value.trim().toLowerCase();
      if (!email) { showError(mail, 'Emailni yozing'); emailInput.focus(); return; }
      send.disabled = true;
      try {
        const data = await api('/api/login/email', { method: 'POST', body: { email } });
        hideError(mail);
        setStep(email);
        countdown(data.wait);
        code.value = '';
        code.focus();
      } catch (err) {
        showError(mail, err.message);
      } finally {
        send.disabled = false;
      }
    }

    async function verify() {
      if (!/^\d{6}$/.test(code.value)) { showError(mail, '6 xonali kodni yozing'); code.focus(); return; }
      send.disabled = true;
      try {
        const data = await api('/api/login/email/verify', { method: 'POST', body: { email: sentTo, code: code.value } });
        store.set('lastRole', 'user');
        window.location.href = data.redirect;
      } catch (err) {
        showError(mail, err.message);
        send.disabled = false;
        code.select();
      }
    }

    mail.addEventListener('submit', (event) => {
      event.preventDefault();
      if (sentTo) verify(); else ask();
    });
    resend.addEventListener('click', ask);
    emailInput.addEventListener('input', () => { hideError(mail); if (sentTo) setStep(''); });
    code.addEventListener('input', () => {
      hideError(mail);
      code.value = code.value.replace(/\D/g, '');
      if (code.value.length === 6 && !send.disabled) verify();
    });
  }

  // ---------------- Google / GitHub'dan xato bilan qaytsa ----------------
  const PROBLEMS = {
    yoqilmagan: 'Google va GitHub bilan kirish tez orada ochiladi. Hozircha login va parol bilan kiring',
    eskirgan: "Kirish vaqti o'tib ketdi. Qaytadan bosing",
    bekor: 'Kirish bekor qilindi',
    aloqa: "Google yoki GitHub javob bermadi. Birozdan keyin urinib ko'ring",
    topilmadi: "Bu email saytda yo'q. Avval login va parol bilan kirib, profilingizga emailingizni qo'shing",
    qurilma: "Bu akkaunt boshqa qurilmaga tegishli. Ustozingizdan ruxsat so'rang",
  };
  const problem = PROBLEMS[new URLSearchParams(window.location.search).get('xato')];
  if (problem) {
    showError(form, problem);
    window.history.replaceState(null, '', '/');
  }

  loginInput.focus();
})();
