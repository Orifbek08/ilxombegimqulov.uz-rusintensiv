(() => {
  'use strict';

  /* =========================================================
     SOZLAMALAR — kontaktlar va sana shu yerda o‘zgartiriladi
     ========================================================= */
  const CONFIG = {
    eventStart: '2027-01-29T10:00:00+03:00',   // 1-kun boshlanishi (Moskva vaqti)
    eventEnd:   '2027-01-31T19:00:00+03:00',   // 3-kun tugashi
    leadEndpoint: '/api/lead',                 // ariza yuboriladigan manzil (api/lead.js)
    telegram:  'https://t.me/USERNAME',        // TODO: menejer yoki kanal Telegrami
    instagram: 'https://instagram.com/USERNAME', // TODO
    phone:     '+7 900 000-00-00',             // TODO: menejer telefoni
    metrikaId: null                            // Yandex.Metrika raqami (bo‘lsa), masalan 12345678
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- kontakt havolalari ---------- */
  $$('[data-tg]').forEach(a => { a.href = CONFIG.telegram; });
  $$('[data-ig]').forEach(a => { a.href = CONFIG.instagram; });
  $$('[data-phone]').forEach(a => {
    a.href = 'tel:' + CONFIG.phone.replace(/[^\d+]/g, '');
    a.textContent = CONFIG.phone;
  });

  /* ---------- yuqori panel soyasi ---------- */
  const topbar = $('.topbar');
  const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- teskari sanoq ---------- */
  const start = new Date(CONFIG.eventStart).getTime();
  const end = new Date(CONFIG.eventEnd).getTime();
  const elDays = $('[data-cd-days]');
  const elRest = $('[data-cd-rest]');
  const elCount = $('[data-countdown]');
  const elLabel = $('.ticket__label');
  const elShort = $('[data-cd-short]');

  function tick() {
    const now = Date.now();
    const diff = start - now;
    if (diff > 0) {
      const d = Math.floor(diff / 864e5);
      const h = Math.floor(diff % 864e5 / 36e5);
      const m = Math.floor(diff % 36e5 / 6e4);
      if (d > 0) {
        elDays.textContent = d;
        elRest.textContent = `${h} soat ${m} daqiqa`;
        if (elShort) elShort.textContent = `Boshlanishiga ${d} kun`;
      } else {
        elCount.textContent = `${h} soat`;
        elRest.textContent = `${m} daqiqa`;
        if (elShort) elShort.textContent = `Bugun boshlanadi`;
      }
    } else if (now < end) {
      elLabel.textContent = 'Intensiv';
      elCount.textContent = 'boshlandi';
      elRest.textContent = '29–31 yanvar';
      if (elShort) elShort.textContent = 'Intensiv boshlandi';
    } else {
      elLabel.textContent = 'Intensiv';
      elCount.textContent = 'o‘tdi';
      elRest.textContent = 'Keyingisini kuting';
      if (elShort) elShort.textContent = '';
    }
  }
  tick();
  setInterval(tick, 30000);

  /* ---------- telefondagi doimiy tugma ---------- */
  const sticky = $('[data-sticky]');
  const heroCta = $('#hero-cta');
  const finalSec = $('.final');
  if (sticky && 'IntersectionObserver' in window) {
    let heroGone = false, finalIn = false;
    const stickyBtn = $('button', sticky);
    const update = () => {
      const show = heroGone && !finalIn;
      sticky.classList.toggle('is-visible', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      stickyBtn.tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(([e]) => {
      heroGone = !e.isIntersecting && e.boundingClientRect.top < 0;
      update();
    }).observe(heroCta);
    new IntersectionObserver(([e]) => { finalIn = e.isIntersecting; update(); }).observe(finalSec);
  }

  /* ---------- video fikrlar ----------
     data-video ga quyidagilardan birini yozing:
       • YouTube havolasi yoki ID (youtube.com/shorts/..., youtu.be/...)
       • o‘z faylingiz: assets/video/otziv-1.mp4  (Rossiyada eng ishonchli variant)
       • VK Video yoki Rutube embed havolasi (iframe src)
     data-poster — videoning muqova rasmi (ixtiyoriy) */
  const ytId = (v) => {
    const m = v.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/);
    if (m) return m[1];
    return /^[\w-]{11}$/.test(v) ? v : null;
  };

  $$('.review').forEach((card, i) => {
    const src = (card.dataset.video || '').trim();
    const btn = $('.review__play', card);
    const yt = src ? ytId(src) : null;
    const poster = card.dataset.poster || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '');

    if (!src) {
      card.classList.add('is-empty');
      btn.disabled = true;
      btn.setAttribute('aria-label', `${i + 1}-video tez orada qo‘shiladi`);
      return;
    }
    if (poster) card.style.backgroundImage = `url("${poster}")`;

    btn.addEventListener('click', () => {
      let el;
      if (yt) {
        el = document.createElement('iframe');
        el.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&playsinline=1&rel=0`;
        el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        el.allowFullscreen = true;
        el.title = 'O‘quvchi fikri';
      } else if (/\.(mp4|webm|mov)(\?|$)/i.test(src)) {
        el = document.createElement('video');
        el.src = src;
        el.controls = true;
        el.autoplay = true;
        el.playsInline = true;
        if (poster) el.poster = poster;
      } else {
        el = document.createElement('iframe');
        el.src = src;
        el.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        el.allowFullscreen = true;
        el.title = 'O‘quvchi fikri';
      }
      card.appendChild(el);
      card.classList.add('is-playing');
    });
  });

  /* ---------- yozilish formasi ---------- */
  const modal = $('#lead-modal');
  const form = $('#lead-form');
  const done = $('#lead-done');
  const submitBtn = $('[data-submit]', form);
  const formError = $('[data-form-error]', form);
  // forma maydonlari (F.name — formaning o‘z xossasi, shuning uchun namedItem ishlatamiz)
  const F = {
    name: form.elements.namedItem('name'),
    phone: form.elements.namedItem('phone'),
    business: form.elements.namedItem('business'),
    tariff: form.elements.namedItem('tariff'),
    company: form.elements.namedItem('company')
  };

  // UTM belgilarini saqlab qolamiz (reklama qayerdan kelganini bilish uchun)
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const utm = {};
  try {
    const qs = new URLSearchParams(location.search);
    const saved = JSON.parse(sessionStorage.getItem('utm') || '{}');
    UTM_KEYS.forEach(k => { utm[k] = qs.get(k) || saved[k] || ''; });
    sessionStorage.setItem('utm', JSON.stringify(utm));
  } catch (_) {
    UTM_KEYS.forEach(k => { utm[k] = ''; });
  }

  function openForm(tariff) {
    if (tariff) F.tariff.value = tariff;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    setTimeout(() => (form.hidden ? $('a, button', done) : F.name).focus(), 50);
  }

  function closeForm() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  }

  $$('[data-open-form]').forEach(b => b.addEventListener('click', () => openForm(b.dataset.openForm)));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeForm));
  modal.addEventListener('click', (e) => { if (e.target === modal) closeForm(); });
  modal.addEventListener('close', () => {
    if (!done.hidden) {           // keyingi ochilishda forma toza bo‘lsin
      form.reset();
      form.hidden = false;
      done.hidden = true;
    }
  });

  const setErr = (name, msg) => {
    const field = F[name].closest('.field');
    field.classList.toggle('is-invalid', !!msg);
    $(`[data-err="${name}"]`, form).textContent = msg || '';
    F[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  F.phone.addEventListener('input', () => {
    const v = F.phone.value.replace(/[^\d+()\-\s]/g, '');
    if (v !== F.phone.value) F.phone.value = v;
    if (F.phone.closest('.is-invalid')) setErr('phone', '');
  });
  F.name.addEventListener('input', () => { if (F.name.closest('.is-invalid')) setErr('name', ''); });

  function validate() {
    let ok = true;
    const name = F.name.value.trim();
    const digits = F.phone.value.replace(/\D/g, '');
    if (name.length < 2) { setErr('name', 'Ismingizni yozing'); ok = false; } else setErr('name', '');
    if (digits.length < 9 || digits.length > 15) { setErr('phone', 'Telefon raqamini to‘liq yozing, masalan +7 900 123-45-67'); ok = false; } else setErr('phone', '');
    if (!ok) (name.length < 2 ? F.name : F.phone).focus();
    return ok;
  }

  function showDone() {
    form.hidden = true;
    done.hidden = false;
    $('a', done).focus();
    try {
      if (window.fbq) window.fbq('track', 'Lead');
      if (window.ym && CONFIG.metrikaId) window.ym(CONFIG.metrikaId, 'reachGoal', 'lead');
    } catch (_) { /* analitika bo‘lmasa ham forma ishlayveradi */ }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.hidden = true;
    if (!validate()) return;

    // spam bot to‘ldirgan bo‘lsa, jim “qabul qilamiz”
    if (F.company.value) { showDone(); return; }

    const payload = {
      name: F.name.value.trim(),
      phone: F.phone.value.trim(),
      business: F.business.value.trim(),
      tariff: F.tariff.value,
      page: location.href,
      referrer: document.referrer || '',
      ...utm
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Yuborilmoqda…';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);

    try {
      const res = await fetch(CONFIG.leadEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      showDone();
    } catch (err) {
      formError.innerHTML = `Ariza yuborilmadi. Internetni tekshirib qayta urinib ko‘ring yoki <a href="${CONFIG.telegram}" target="_blank" rel="noopener">Telegramdan yozing</a>.`;
      formError.hidden = false;
    } finally {
      clearTimeout(timer);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Yozilish';
    }
  });
})();
