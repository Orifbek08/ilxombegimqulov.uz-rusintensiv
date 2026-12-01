(() => {
  'use strict';

  /* =========================================================
     SOZLAMALAR — sana, kontaktlar, ariza manzili
     ========================================================= */
  const CONFIG = {
    eventStart: '2027-01-29T10:00:00+03:00',      // 1-kun (Moskva vaqti)
    eventEnd:   '2027-01-31T20:00:00+03:00',      // 3-kun tugashi
    leadEndpoint: '/rusintensiv/api/lead',        // netlify.toml shu manzilni funksiyaga ulaydi
    telegram:  'https://t.me/Ilxombegimkulov',
    whatsapp:  'https://wa.me/998909696624',
    instagram: 'https://www.instagram.com/ilxom.begimkulov',
    phone:     '+998 55 503 61 00',
    metrikaId: null                               // Yandex.Metrika raqami bo‘lsa, masalan 12345678
  };

  /* ---------- matnlar: ruscha va o‘zbekcha (kirill) ---------- */
  const LANG = (document.documentElement.lang || 'ru').startsWith('uz') ? 'uz' : 'ru';
  const ruPlural = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };
  const T = {
    ru: {
      days: (n) => ruPlural(n, 'день', 'дня', 'дней'),
      hours: (n) => `${n} ${ruPlural(n, 'час', 'часа', 'часов')}`,
      short: (n) => `до старта ${n} ${ruPlural(n, 'день', 'дня', 'дней')}`,
      today: 'старт сегодня',
      started: 'интенсив идёт',
      over: 'интенсив прошёл',
      nameErr: 'Напишите ваше имя',
      phoneErr: 'Напишите номер полностью, например +7 900 123-45-67',
      sending: 'Отправляем…',
      submit: 'Записаться',
      fail: (tg) => `Заявка не отправилась. Проверьте интернет и попробуйте ещё раз или <a href="${tg}" target="_blank" rel="noopener">напишите в Telegram</a>.`,
      video: 'Видео-отзыв'
    },
    uz: {
      days: () => 'кун',
      hours: (n) => `${n} соат`,
      short: (n) => `бошланишига ${n} кун`,
      today: 'бугун бошланади',
      started: 'интенсив кетмоқда',
      over: 'интенсив ўтди',
      nameErr: 'Исмингизни ёзинг',
      phoneErr: 'Рақамни тўлиқ ёзинг, масалан +7 900 123-45-67',
      sending: 'Юборилмоқда…',
      submit: 'Ёзилиш',
      fail: (tg) => `Ариза юборилмади. Интернетни текшириб қайта уриниб кўринг ёки <a href="${tg}" target="_blank" rel="noopener">Telegram’да ёзинг</a>.`,
      video: 'Видео-фикр'
    }
  }[LANG];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- kontakt havolalari (CONFIG dan) ---------- */
  $$('[data-tg]').forEach(a => { a.href = CONFIG.telegram; });
  $$('[data-wa]').forEach(a => { a.href = CONFIG.whatsapp; });
  $$('[data-ig]').forEach(a => { a.href = CONFIG.instagram; });
  $$('[data-phone]').forEach(a => { a.href = 'tel:' + CONFIG.phone.replace(/[^\d+]/g, ''); a.textContent = CONFIG.phone; });

  // til almashtirganda shu bo‘limda qolish (#hash ni saqlaymiz)
  $$('[data-lang-link]').forEach(a => a.addEventListener('click', () => {
    if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash;
  }));

  /* ---------- teskari sanoq ---------- */
  const start = new Date(CONFIG.eventStart).getTime();
  const end = new Date(CONFIG.eventEnd).getTime();
  const cd = $('[data-cd]'), cdUnit = $('[data-cd-unit]'), cdShort = $('[data-cd-short]');
  function tick() {
    const now = Date.now(), diff = start - now;
    if (diff > 0) {
      const d = Math.floor(diff / 864e5);
      if (d >= 1) {
        cd.textContent = d; cdUnit.textContent = T.days(d);
        if (cdShort) cdShort.textContent = T.short(d);
      } else {
        const h = Math.max(1, Math.ceil(diff / 36e5));
        cd.textContent = ''; cdUnit.textContent = T.hours(h);
        if (cdShort) cdShort.textContent = T.today;
      }
    } else {
      const txt = now < end ? T.started : T.over;
      if (cd.isConnected) cd.parentElement.textContent = txt;
      if (cdShort) cdShort.textContent = txt;
    }
  }
  tick();
  setInterval(tick, 60000);

  /* ---------- telefondagi doimiy tugma ---------- */
  const sticky = $('[data-sticky]');
  if (sticky && 'IntersectionObserver' in window) {
    let heroGone = false, finalIn = false;
    const btn = $('button', sticky);
    const upd = () => {
      const on = heroGone && !finalIn;
      sticky.classList.toggle('on', on);
      sticky.setAttribute('aria-hidden', on ? 'false' : 'true');
      btn.tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }).observe($('#hero-cta'));
    new IntersectionObserver(([e]) => { finalIn = e.isIntersecting; upd(); }).observe($('.final'));
  }

  /* ---------- video fikrlar (YouTube, bosilganda yuklanadi) ---------- */
  $$('.yt').forEach(el => el.addEventListener('click', () => {
    if (el.classList.contains('playing')) return;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${el.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.title = T.video;
    el.innerHTML = '';
    el.appendChild(f);
    el.classList.add('playing');
  }));

  /* ---------- yozilish formasi ---------- */
  const modal = $('#lead-modal');
  const form = $('#lead-form');
  const done = $('#lead-done');
  const submitBtn = $('[data-submit]', form);
  const formError = $('[data-form-error]', form);
  const F = {
    name: form.elements.namedItem('name'),
    phone: form.elements.namedItem('phone'),
    business: form.elements.namedItem('business'),
    tariff: form.elements.namedItem('tariff'),
    company: form.elements.namedItem('company')
  };

  // reklama belgilari (UTM) — sahifalar orasida saqlanadi
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const utm = {};
  try {
    const qs = new URLSearchParams(location.search);
    const saved = JSON.parse(sessionStorage.getItem('utm') || '{}');
    UTM_KEYS.forEach(k => { utm[k] = qs.get(k) || saved[k] || ''; });
    sessionStorage.setItem('utm', JSON.stringify(utm));
  } catch (_) { UTM_KEYS.forEach(k => { utm[k] = ''; }); }

  function openForm(tariff) {
    if (tariff) F.tariff.value = tariff;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    setTimeout(() => (form.hidden ? $('a', done) : F.name).focus(), 50);
  }
  function closeForm() {
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  }
  $$('[data-open]').forEach(b => b.addEventListener('click', () => openForm(b.dataset.open)));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeForm));
  modal.addEventListener('click', e => { if (e.target === modal) closeForm(); });
  modal.addEventListener('close', () => {
    if (!done.hidden) { form.reset(); form.hidden = false; done.hidden = true; }
  });

  const setErr = (k, msg) => {
    F[k].closest('.field').classList.toggle('bad', !!msg);
    $(`[data-err="${k}"]`, form).textContent = msg || '';
    F[k].setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  F.phone.addEventListener('input', () => {
    const v = F.phone.value.replace(/[^\d+()\-\s]/g, '');
    if (v !== F.phone.value) F.phone.value = v;
    setErr('phone', '');
  });
  F.name.addEventListener('input', () => setErr('name', ''));

  function validate() {
    const name = F.name.value.trim();
    const digits = F.phone.value.replace(/\D/g, '');
    const nameOk = name.length >= 2, phoneOk = digits.length >= 9 && digits.length <= 15;
    setErr('name', nameOk ? '' : T.nameErr);
    setErr('phone', phoneOk ? '' : T.phoneErr);
    if (!nameOk) F.name.focus(); else if (!phoneOk) F.phone.focus();
    return nameOk && phoneOk;
  }

  function showDone() {
    form.hidden = true; done.hidden = false; $('a', done).focus();
    try {
      if (window.fbq) window.fbq('track', 'Lead');
      if (window.ym && CONFIG.metrikaId) window.ym(CONFIG.metrikaId, 'reachGoal', 'lead');
    } catch (_) { /* analitika bo‘lmasa ham forma ishlaydi */ }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.hidden = true;
    if (!validate()) return;
    if (F.company.value) { showDone(); return; }   // spam bot

    const payload = {
      name: F.name.value.trim(),
      phone: F.phone.value.trim(),
      business: F.business.value.trim(),
      tariff: F.tariff.value,
      lang: LANG,
      page: location.href,
      referrer: document.referrer || '',
      ...utm
    };
    submitBtn.disabled = true; submitBtn.textContent = T.sending;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(CONFIG.leadEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl.signal
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      showDone();
    } catch (_) {
      formError.innerHTML = T.fail(CONFIG.telegram);
      formError.hidden = false;
    } finally {
      clearTimeout(timer); submitBtn.disabled = false; submitBtn.textContent = T.submit;
    }
  });
})();
