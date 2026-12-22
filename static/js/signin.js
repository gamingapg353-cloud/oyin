// Panel: o'quvchi profiliga email qo'shish va owner uchun «Kirish usullari» sozlamasi (Gmail, Google, GitHub)
(() => {
  const Oyin = window.Oyin;
  const { api, handleAuthError, el, icon } = Oyin;
  const fail = (err) => { if (!handleAuthError(err)) window.alert(err.message); };
  const btn = (text, cls, fn) => {
    const b = el('button', `btn ${cls}`, text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  };
  const input = (placeholder, type = 'text') => {
    const i = el('input', 'input-plain');
    i.type = type;
    i.placeholder = placeholder;
    i.setAttribute('aria-label', placeholder);
    i.autocomplete = type === 'password' ? 'new-password' : 'off';
    i.spellcheck = false;
    return i;
  };

  // ================= O'quvchi: emailni qo'shish / almashtirish =================
  Oyin.openEmailDialog = (current, done) => {
    const dlg = el('dialog', 'dialog');
    const f = el('form', 'dialog__body');
    f.noValidate = true;
    const head = el('div', 'dialog__head');
    const ic = el('span', 'card__icon');
    ic.append(icon('send'));
    const titles = el('div');
    titles.append(el('h2', '', current ? 'Email' : "Email qo'shish"),
      el('p', '', "Parolni unutsangiz, emailingizga kelgan kod bilan ham kira olasiz"));
    const close = el('button', 'icon-btn icon-btn--sm');
    close.type = 'button';
    close.setAttribute('aria-label', 'Yopish');
    close.append(icon('x'));
    close.addEventListener('click', () => dlg.close());
    head.append(ic, titles, close);

    const email = input('Email', 'email');
    email.autocomplete = 'email';
    email.value = current || '';
    const password = input('Hozirgi parolingiz', 'password');
    password.autocomplete = 'current-password';
    const code = input('Emailga kelgan 6 xonali kod');
    code.inputMode = 'numeric';
    code.maxLength = 6;
    code.autocomplete = 'one-time-code';
    code.hidden = true;
    const note = el('p', 'muted', '');
    note.hidden = true;
    const error = el('p', 'form-error');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const say = (text) => { error.textContent = text; error.hidden = !text; };
    const ok = el('button', 'btn btn--primary btn--block', 'Kod yuborish');
    ok.type = 'submit';
    f.append(head, email, password, note, code, error, ok);
    if (current) {
      f.append(btn("Emailni o'chirish", 'btn--ghost btn--block', () => {
        if (!window.confirm("Email o'chirilsinmi? Keyin faqat login va parol bilan kirasiz.")) return;
        api('/api/me/email', { method: 'DELETE' }).then(() => { dlg.close(); done(); }).catch(fail);
      }));
    }
    let sentTo = '';
    f.addEventListener('input', () => say(''));
    f.addEventListener('submit', async (event) => {
      event.preventDefault();
      ok.disabled = true;
      try {
        if (!sentTo) {
          const to = email.value.trim().toLowerCase();
          await api('/api/me/email', { method: 'POST', body: { email: to, password: password.value.trim() } });
          sentTo = to;
          email.disabled = true;
          password.hidden = true;
          note.textContent = `${to} ga kod yubordik. Kelmasa, «Spam»ni ham qarang.`;
          note.hidden = false;
          code.hidden = false;
          code.focus();
          ok.textContent = 'Tasdiqlash';
        } else {
          await api('/api/me/email/verify', { method: 'POST', body: { email: sentTo, code: code.value } });
          dlg.close();
          done();
        }
      } catch (err) {
        if (!handleAuthError(err)) say(err.message);
      } finally {
        ok.disabled = false;
      }
    });
    dlg.append(f);
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg);
    dlg.showModal();
    email.focus();
  };

  // ================= Owner: Sozlamalar =================
  const STEPS = {
    mail: ["Sayt uchun alohida Gmail oching (o'zingiznikini ishlatmang)", "O'sha Gmail'da «2 bosqichli tasdiqlash»ni yoqing",
      '«App passwords» sahifasida yangi parol yarating — 16 harf chiqadi', "Gmail manzilini va o'sha 16 harfni pastga qo'ying"],
    google: ["Google Cloud'da yangi loyiha oching. Ilova nomi va emailingizni so'raydi, «Audience»da «External»ni tanlang",
      '«Clients» → «Create client» → «Web application»', "«Authorized redirect URIs»ga pastdagi manzilni qo'ying va «Create»ni bosing",
      "Client ID va Client secret'ni darrov pastga qo'ying: secret faqat bir marta ko'rsatiladi",
      "Boshqa odamlar kira olmasa: «Audience» → «Publish app»"],
    github: ['GitHub → Settings → Developer settings → OAuth Apps → New OAuth App', "«Homepage URL»ga sayt manzilini, «Authorization callback URL»ga pastdagi manzilni qo'ying",
      "Client ID'ni oling, «Generate a new client secret»ni bosing va ikkalasini pastga qo'ying"],
  };
  const LINKS = {
    mail: 'https://myaccount.google.com/apppasswords',
    google: 'https://console.developers.google.com/auth/clients',
    github: 'https://github.com/settings/developers',
  };
  const NAMES = { google: 'Google', github: 'GitHub' };
  function steps(id) {
    const ol = el('ol', 'muted steps');
    STEPS[id].forEach((t) => ol.append(el('li', '', t)));
    const a = el('a', 'muted', 'Shu yerdan ochasiz ↗');
    a.href = LINKS[id];
    a.target = '_blank';
    a.rel = 'noopener';
    return [ol, a];
  }

  Oyin.signinSettings = (root) => {
    const c = el('section', 'card school-card');
    const h = el('div', 'school-card__head');
    const i = el('span', 'card__icon');
    i.append(icon('lock'));
    h.append(i, el('h2', '', "Kirish usullari: ro'yxatdan o'tish, email kod, Google, GitHub"));
    c.append(h);
    root.append(c);

    const run = (b, url, method, body) => {
      const old = b.textContent;
      b.disabled = true;
      b.textContent = 'Tekshirilmoqda…';
      return api(url, { method, body }).then((d) => { draw(d); return true; })
        .catch((err) => { b.disabled = false; b.textContent = old; fail(err); });
    };

    function draw(d) {
      [...c.children].slice(1).forEach((x) => x.remove());
      const allow = el('label', 'pick');
      const box = el('input', '');
      box.type = 'checkbox';
      box.checked = d.signup;
      box.addEventListener('change', () => api('/api/signin/signup', { method: 'POST', body: { on: box.checked } }).then(draw).catch(fail));
      allow.append(box, el('span', '', "Yangi odamlar o'zi ro'yxatdan o'ta olsin"));
      const ways = [d.mail.on && 'emailga kod', ...d.oauth.filter((o) => o.on).map((o) => NAMES[o.id])].filter(Boolean);
      c.append(allow, el('p', ways.length ? 'muted' : 'form-error', ways.length
        ? `Hozir ishlaydi: ${ways.join(', ')}. Har yangi akkaunt haqida sizga xabar keladi. Sayt internetda ochiq: begonalar kirsa, shu belgini olib qo'ying.`
        : "Hali hech biri ishlamaydi: pastda kamida Gmail'ni ulang"));
      c.append(el('p', 'muted', `Eski o'quvchilar bu usullar bilan kirishi uchun emaili akkauntiga yozilgan bo'lishi kerak (hozir ${d.with_email} / ${d.users}): o'zi profilida qo'shadi yoki siz «Ism, login va parol» oynasida yozib berasiz. Owner faqat login va parol bilan kiradi.`));

      c.append(el('h3', 'deco-h', '✉️ Emailga kod'));
      if (d.mail.on) {
        c.append(el('p', '', `✅ Xatlar ${d.mail.user} dan yuboriladi`));
        if (d.mail.problem) c.append(el('p', 'form-error', `Oxirgi xat ketmadi: ${d.mail.problem}`));
        const line = el('div', 'btn-line');
        line.append(btn('Sinov xati', 'btn--ghost', (e) => run(e.target, '/api/signin/mail/test', 'POST').then((ok) => ok && window.alert(`Yuborildi: ${d.mail.user} pochtasini tekshiring`))),
          btn('Uzish', 'btn--ghost', (e) => window.confirm("Emailga kod yuborish o'chirilsinmi?") && run(e.target, '/api/signin/mail', 'DELETE')));
        c.append(line);
      } else {
        const user = input('Gmail manzili', 'email');
        const pass = input('App password (16 harf)', 'password');
        c.append(...steps('mail'), user, pass,
          btn('Ulash', 'btn--primary', (e) => run(e.target, '/api/signin/mail', 'POST', { user: user.value, password: pass.value })));
      }

      d.oauth.forEach((o) => {
        const name = NAMES[o.id];
        c.append(el('h3', 'deco-h', `${name} bilan kirish`));
        if (o.on) {
          const line = el('div', 'btn-line');
          line.append(btn('Uzish', 'btn--ghost', (e) => window.confirm(`${name} bilan kirish o'chirilsinmi?`) && run(e.target, `/api/signin/oauth/${o.id}`, 'DELETE')));
          c.append(el('p', '', `✅ Kalit qo'yilgan — kirish sahifasidagi ${name} tugmasi ishlaydi`), line);
          return;
        }
        const back = input('Qaytish manzili');
        back.readOnly = true;
        back.value = o.callback;
        back.addEventListener('focus', () => back.select());
        const id = input(`${name} Client ID`);
        const secret = input(`${name} Client secret`, 'password');
        c.append(...steps(o.id), el('small', 'muted', `Sayt manzili: ${o.site} · qaytish manzili:`), back, id, secret,
          btn('Saqlash', 'btn--primary', (e) => run(e.target, `/api/signin/oauth/${o.id}`, 'POST', { id: id.value, secret: secret.value })));
      });
    }
    api('/api/signin').then(draw).catch(handleAuthError);
  };
})();
