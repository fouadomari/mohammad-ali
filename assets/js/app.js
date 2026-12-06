/* =====================================================================
   App — i18n, rendering from SITE_CONFIG, navigation, reveal, form,
   ambient hero network. Content lives in assets/js/config.js.
   ===================================================================== */
(function () {
  'use strict';
  const C = window.SITE_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- UI strings ---------------- */
  const I18N = {
    ar: {
      skipToContent: 'تخطٍّ إلى المحتوى', navRole: 'رئيس مكتب العلاقات العامة والإعلام',
      navAbout: 'نبذة', navPillars: 'المحاور القيادية', navInitiatives: 'المبادرات والفعاليات',
      navCareer: 'المسيرة المهنية', navMedia: 'الإعلام والتكريمات', navCta: 'تواصل رسمي',
      heroHighlights: 'أبرز المحطات', heroContact: 'التواصل الرسمي', heroCv: 'تحميل السيرة التنفيذية (PDF)',
      portraitCaption: 'رئيس مكتب العلاقات العامة والإعلام', portraitCaption2: 'عمّان',
      pillarsEyebrow: 'Leadership Pillars', pillarsTitle: 'المحاور القيادية',
      pillarsLead: 'أربعة محاور تشكّل جوهر العمل المؤسسي في بناء العلاقات وصون السمعة وتمثيل المجلس.',
      initEyebrow: 'Initiatives & Events', initTitle: 'معرض المبادرات والفعاليات',
      initLead: 'محطات مختارة من المؤتمرات والشراكات والتغطيات الإعلامية، مع الدور والأثر المتحقق.',
      fAll: 'الكل', fConferences: 'مؤتمرات وفعاليات', fPartnerships: 'شراكات واتفاقيات', fMedia: 'تغطيات إعلامية',
      careerEyebrow: 'Career & Qualifications', careerTitle: 'المسيرة المهنية والمؤهلات',
      careerLead: 'المناصب واللجان والخلفية الأكاديمية وبرامج القيادة التنفيذية.',
      mediaEyebrow: 'Media & Honors', mediaTitle: 'الحضور الإعلامي والتكريمات',
      mediaLead: 'لقاءات صحفية وتلفزيونية، ودروع وكتب شكر من وزارات الصحة والمجالس الطبية.',
      mediaSub: 'الحضور الإعلامي', honorsSub: 'التكريمات وكتب الشكر',
      contactEyebrow: 'Official Contact', contactTitle: 'التواصل الرسمي',
      contactLead: 'للدعوات الرسمية والتنسيق الإعلامي والشراكات المؤسسية، يُرجى استخدام النموذج أو قنوات التواصل المعتمدة.',
      lblEmail: 'البريد الرسمي', lblLinkedin: 'الملف المهني على LinkedIn', lblPhone: 'الهاتف', lblOffice: 'المكتب',
      contactNote: 'تُعالَج المراسلات الرسمية خلال أيام العمل، ويتم الرد عبر القنوات المعتمدة للمجلس.',
      fInquiry: 'نوع المراسلة', iqInvite: 'دعوة رسمية', iqMedia: 'تنسيق إعلامي', iqPartner: 'شراكة مؤسسية',
      fName: 'الاسم الكامل', fOrg: 'الجهة / المؤسسة', fEmail: 'البريد الإلكتروني', fPhone: 'رقم الهاتف (اختياري)',
      fSubject: 'الموضوع', fMessage: 'نص المراسلة', fSubmit: 'إرسال المراسلة',
      copyright: 'جميع الحقوق محفوظة', replay: 'إعادة عرض المقدمة', backTop: 'العودة للأعلى',
      m0: 'سنوات الخبرة', m1: 'الدول والوزارات', m2: 'المؤتمرات والفعاليات', m3: 'الشراكات والاتفاقيات',
      // dynamic
      cat_conferences: 'مؤتمرات وفعاليات', cat_partnerships: 'شراكات واتفاقيات', cat_media: 'تغطيات إعلامية',
      role: 'الدور', impact: 'الأثر', imgPlaceholder: 'صورة الفعالية',
      t_role: 'منصب', t_committee: 'لجنة', t_education: 'مؤهل أكاديمي', t_training: 'تدريب تنفيذي',
      mt_tv: 'مقابلة تلفزيونية', mt_press: 'حوار صحفي', mt_radio: 'لقاء إذاعي', mt_podcast: 'بودكاست',
      mediaOpen: 'عرض التغطية',
      sending: 'جارٍ الإرسال…', sent: 'تم استلام مراسلتكم، وسيتم التواصل معكم عبر القنوات الرسمية.',
      invalid: 'يُرجى استكمال الحقول المطلوبة بشكل صحيح.',
      sendFail: 'تعذّر الإرسال حالياً. يمكنكم المراسلة مباشرة عبر البريد الرسمي.',
      cvMissing: 'السيرة التنفيذية غير متاحة حالياً — سيتم إضافتها قريباً.',
    },
    en: {
      skipToContent: 'Skip to content', navRole: 'Head of the Public Relations & Media Office',
      navAbout: 'Profile', navPillars: 'Leadership Pillars', navInitiatives: 'Initiatives & Events',
      navCareer: 'Career', navMedia: 'Media & Honors', navCta: 'Official Contact',
      heroHighlights: 'Key Highlights', heroContact: 'Official Contact', heroCv: 'Download Executive CV (PDF)',
      portraitCaption: 'Head of the Public Relations & Media Office', portraitCaption2: 'Amman',
      pillarsEyebrow: 'المحاور القيادية', pillarsTitle: 'Leadership Pillars',
      pillarsLead: 'Four pillars at the core of building relationships, safeguarding reputation and representing the Board.',
      initEyebrow: 'المبادرات والفعاليات', initTitle: 'Initiatives & Events',
      initLead: 'Selected conferences, partnerships and media coverage — with the role played and the impact achieved.',
      fAll: 'All', fConferences: 'Conferences & Events', fPartnerships: 'Partnerships & Agreements', fMedia: 'Media Coverage',
      careerEyebrow: 'المسيرة المهنية', careerTitle: 'Career & Qualifications',
      careerLead: 'Roles, committees, academic background and executive leadership training.',
      mediaEyebrow: 'الإعلام والتكريمات', mediaTitle: 'Media Appearances & Honors',
      mediaLead: 'Press and TV interviews, plus shields and letters of appreciation from health ministries and medical councils.',
      mediaSub: 'Media Appearances', honorsSub: 'Honors & Letters of Appreciation',
      contactEyebrow: 'التواصل الرسمي', contactTitle: 'Official Contact',
      contactLead: 'For official invitations, media coordination and institutional partnerships, please use the form or the official channels.',
      lblEmail: 'Official email', lblLinkedin: 'LinkedIn profile', lblPhone: 'Phone', lblOffice: 'Office',
      contactNote: 'Official correspondence is handled on working days and answered through the Board’s official channels.',
      fInquiry: 'Inquiry type', iqInvite: 'Official Invitation', iqMedia: 'Media Coordination', iqPartner: 'Institutional Partnership',
      fName: 'Full name', fOrg: 'Organisation', fEmail: 'Email', fPhone: 'Phone (optional)',
      fSubject: 'Subject', fMessage: 'Message', fSubmit: 'Send Message',
      copyright: 'All rights reserved', replay: 'Replay Intro', backTop: 'Back to top',
      m0: 'Years of Experience', m1: 'Countries & Ministries', m2: 'Conferences & Events', m3: 'Partnerships & Agreements',
      cat_conferences: 'Conferences & Events', cat_partnerships: 'Partnerships', cat_media: 'Media Coverage',
      role: 'Role', impact: 'Impact', imgPlaceholder: 'Event image',
      t_role: 'Position', t_committee: 'Committee', t_education: 'Academic', t_training: 'Executive Training',
      mt_tv: 'TV Interview', mt_press: 'Press Interview', mt_radio: 'Radio', mt_podcast: 'Podcast',
      mediaOpen: 'View coverage',
      sending: 'Sending…', sent: 'Your message has been received. We will respond through official channels.',
      invalid: 'Please complete the required fields correctly.',
      sendFail: 'Could not send right now. Please write directly to the official email.',
      cvMissing: 'The executive CV is not available yet — it will be added shortly.',
    },
  };

  /* ---------------- Icons ---------------- */
  const ICONS = {
    diplomacy: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5Z"/></svg>',
    protocol: '<svg viewBox="0 0 24 24"><path d="M5 21V4m0 0h10.5l-1.8 3.5L15.5 11H5"/><path d="M3 21h8"/><path d="M15 21h6M18 21v-6"/><circle cx="18" cy="13.5" r="1.5"/></svg>',
    media: '<svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/></svg>',
    digital: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><circle cx="12" cy="12.5" r="1.6"/><path d="M12 7v4M10.6 13.4 6.6 16.7M13.4 13.4l4 3.3M7 18h10"/></svg>',
    conferences: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4M7 9h10M7 12h6"/></svg>',
    partnerships: '<svg viewBox="0 0 24 24"><path d="M3 8.5 7 6l4 2 2-1 4-1 4 2.5v6l-4 2.5-5 2-6-3-3-2.5Z"/><path d="m11 8-3 3.2c.8.8 2 .8 2.8 0L13 9l4 4"/></svg>',
    mediaCat: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="13" rx="1"/><path d="M7 21h10M10 9.5v5l4.5-2.5L10 9.5Z"/></svg>',
    tv: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="1"/><path d="m8 3 4 3 4-3M8 21h8"/></svg>',
    press: '<svg viewBox="0 0 24 24"><path d="M5 4h12v16H6a2 2 0 0 1-2-2V8h1"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h6M8 12h6M8 16h4"/></svg>',
    radio: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
    podcast: '<svg viewBox="0 0 24 24"><circle cx="12" cy="11" r="2"/><path d="M8.5 14.5a5 5 0 1 1 7 0M6 17a8.5 8.5 0 1 1 12 0M12 13v8"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z"/><path d="m12 8 1.2 2.5 2.8.4-2 2 .5 2.8L12 14.4l-2.5 1.3.5-2.8-2-2 2.8-.4Z"/></svg>',
    letter: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6Z"/><path d="M15 3v4h4M9 11h7M9 14h7M9 17h4"/></svg>',
    award: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.3-1.5 7.2 5-2.5 5 2.5-1.5-7.2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
  };

  /* ---------------- Language ---------------- */
  let lang = 'ar';
  try { const s = localStorage.getItem('lang'); if (s === 'ar' || s === 'en') lang = s; } catch (e) {}
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.ar[k] || k;
  const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[lang] || o.ar || '');
  const get = (path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), C);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function applyLang() {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-bind]').forEach((el) => { el.textContent = L(get(el.dataset.bind)); });
    $$('[data-bind-alt]').forEach((el) => {
      const o = get(el.dataset.bindAlt) || {};
      el.textContent = lang === 'ar' ? o.en : o.ar;
    });
    $$('[data-monogram]').forEach((el) => { el.textContent = L(C.person.monogram); });
    $$('[data-lang]').forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    const portrait = $('#hero-portrait');
    if (portrait) portrait.alt = L(C.person.name);
    document.title = `${L(C.person.name)} — ${L(C.person.title)}`;
    renderAll();
  }

  /* ---------------- Renderers ---------------- */
  function renderContact() {
    const c = C.contact;
    const email = $('#c-email');
    email.href = 'mailto:' + c.email; email.textContent = c.email;
    $('#c-linkedin').href = c.linkedin;
    const phoneRow = $('#c-phone-row');
    if (c.phone) {
      phoneRow.hidden = false;
      $('#c-phone').href = 'tel:' + c.phone.replace(/[^\d+]/g, '');
      $('#c-phone').textContent = c.phone;
    } else phoneRow.hidden = true;
  }

  function renderAll() {
    renderContact();
  }

  /* ---------------- Portrait placeholder (used until ./portrait.jpg is added) ---------------- */
  window.makePortraitPlaceholder = function () {
    const w = 800, h = 1000;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    let gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#22385e'); gr.addColorStop(1, '#0c1830');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    gr = g.createRadialGradient(w * .5, h * .3, 20, w * .5, h * .35, w * .7);
    gr.addColorStop(0, 'rgba(201,168,76,.18)'); gr.addColorStop(1, 'rgba(201,168,76,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // suit
    g.fillStyle = '#121d33';
    g.beginPath(); g.moveTo(60, h); g.bezierCurveTo(80, 760, 210, 690, 330, 650);
    g.lineTo(470, 650); g.bezierCurveTo(590, 690, 720, 760, 740, h); g.closePath(); g.fill();
    // shirt
    g.fillStyle = '#e8ecf2';
    g.beginPath(); g.moveTo(335, 650); g.lineTo(465, 650); g.lineTo(400, 860); g.closePath(); g.fill();
    // lapels
    g.fillStyle = '#1b2944';
    g.beginPath(); g.moveTo(330, 650); g.lineTo(400, 870); g.lineTo(300, 740); g.lineTo(290, 680); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(470, 650); g.lineTo(400, 870); g.lineTo(500, 740); g.lineTo(510, 680); g.closePath(); g.fill();
    // tie
    g.fillStyle = '#b08f3c';
    g.beginPath(); g.moveTo(385, 662); g.lineTo(415, 662); g.lineTo(424, 700); g.lineTo(412, 840); g.lineTo(400, 860); g.lineTo(388, 840); g.lineTo(376, 700); g.closePath(); g.fill();
    // neck
    g.fillStyle = '#b48c6e'; g.fillRect(350, 520, 100, 140);
    // head
    g.fillStyle = '#c99d7e';
    g.beginPath(); g.ellipse(400, 410, 128, 160, 0, 0, Math.PI * 2); g.fill();
    // hair
    g.fillStyle = '#1d1712';
    g.beginPath(); g.ellipse(400, 300, 134, 82, 0, Math.PI, 0); g.lineTo(534, 340); g.quadraticCurveTo(400, 280, 266, 340); g.closePath(); g.fill();
    // features (subtle)
    g.strokeStyle = 'rgba(60,40,30,.55)'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(335, 385); g.lineTo(375, 382); g.moveTo(425, 382); g.lineTo(465, 385); g.stroke();
    g.fillStyle = '#2a1e18';
    g.beginPath(); g.ellipse(355, 410, 10, 6, 0, 0, Math.PI * 2); g.ellipse(445, 410, 10, 6, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(400, 420); g.lineTo(392, 470); g.lineTo(408, 472); g.stroke();
    g.fillStyle = '#2b211b';
    g.beginPath(); g.ellipse(400, 505, 62, 34, 0, 0, Math.PI); g.fill(); // beard hint
    g.strokeStyle = 'rgba(120,60,50,.7)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(375, 505); g.quadraticCurveTo(400, 515, 425, 505); g.stroke();
    return c.toDataURL('image/jpeg', 0.9);
  };

  let placeholderSrc = null;
  window.getPortraitPlaceholder = function () {
    if (!placeholderSrc) placeholderSrc = window.makePortraitPlaceholder();
    return placeholderSrc;
  };

  function setupPortrait() {
    $$('[data-avatar]').forEach((a) => {
      if (C.avatar) a.src = C.avatar;
      a.onerror = () => { a.onerror = null; a.src = window.getPortraitPlaceholder(); };
    });
    const img = $('#hero-portrait');
    if (C.portrait) img.src = C.portrait;
    const fallback = () => { img.onerror = null; img.src = window.getPortraitPlaceholder(); };
    img.onerror = fallback;
    if (img.complete && img.naturalWidth === 0) fallback();

    // gentle hover depth
    const frame = $('#portrait-frame');
    if (reduceMotion || !window.matchMedia('(hover: hover)').matches) return;
    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateZ(0)`;
    });
    frame.addEventListener('pointerleave', () => { frame.style.transform = ''; });
  }

  /* ---------------- Navigation ---------------- */
  function setupNav() {
    const nav = $('#navbar');
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    $$('[data-lang]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      lang = b.dataset.lang;
      try { localStorage.setItem('lang', lang); } catch (e) {}
      applyLang();
    }));

  }

  /* ---------------- Scroll reveal ---------------- */
  function setupReveal() {
    const els = $$('.reveal, .reveal-stagger');
    if (!('IntersectionObserver' in window) || reduceMotion) { els.forEach((e) => e.classList.add('is-visible')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((e) => io.observe(e));
  }

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg; el.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-shown'), 3800);
  }

  /* ---------------- Formal letter for the official inbox ----------------
     The message always reaches the Board in Arabic official-correspondence form:
     addressee, subject, salutation, body, closing, sender block and date. */
  const INQUIRY_AR = {
    'official-invitation': 'دعوة رسمية',
    'media-coordination': 'تنسيق إعلامي',
    'institutional-partnership': 'شراكة مؤسسية',
  };
  function formalLetter(form) {
    const v = (n) => ((form.elements[n] && form.elements[n].value) || '').trim();
    const kind = INQUIRY_AR[(form.querySelector('input[name="inquiry"]:checked') || {}).value] || 'مراسلة رسمية';
    const name = v('name'), org = v('organization'), email = v('email'), phone = v('phone');
    const topic = v('subject'), body = v('message');
    const date = new Date().toLocaleDateString('ar-JO-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
    const P = C.person;
    const subject = `مراسلة رسمية | ${kind} | ${topic} — ${org}`;
    const text = [
      `حضرة ${P.name.ar} المحترم`,
      `${P.title.ar}`,
      '',
      `الموضوع: ${topic}`,
      `نوع المراسلة: ${kind}`,
      '',
      'تحية طيبة وبعد،',
      '',
      body,
      '',
      'وتفضلوا بقبول فائق الاحترام والتقدير،',
      '',
      name,
      org,
      `البريد الإلكتروني: ${email}`,
      phone ? `الهاتف: ${phone}` : null,
      `التاريخ: ${date}`,
    ].filter((x) => x !== null).join('\n');
    return {
      subject, text,
      payload: {
        _subject: subject,
        _replyto: email,
        _template: 'box',
        _captcha: 'false',
        'المراسلة الرسمية': text,
        'نوع المراسلة': kind,
        'الموضوع': topic,
        'مقدّم المراسلة': name,
        'الجهة / المؤسسة': org,
        'البريد الإلكتروني': email,
        'الهاتف': phone || '—',
        'التاريخ': date,
      },
    };
  }

  /* ---------------- Contact form ---------------- */
  function setupForm() {
    const form = $('#contact-form');
    const status = $('#form-status');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.classList.remove('is-error');
      let ok = true;
      $$('input[required], textarea[required]', form).forEach((f) => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (!ok) { status.textContent = t('invalid'); status.classList.add('is-error'); return; }

      const btn = $('button[type="submit"]', form);
      btn.disabled = true; status.textContent = t('sending');
      const letter = formalLetter(form);
      try {
        if (form.elements['bot-field'] && form.elements['bot-field'].value) throw new Error('spam');
        const r = await fetch(C.contact.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(letter.payload),
        });
        const res = await r.json().catch(() => ({}));
        if (!r.ok || String(res.success) !== 'true') throw new Error(res.message || r.status);
        form.reset();
        status.textContent = t('sent');
      } catch (err) {
        // Fallback: open the visitor's mail app with the same formal letter, ready to send.
        const href = `mailto:${C.contact.email}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.text)}`;
        status.innerHTML = `${esc(t('sendFail'))} <a href="${esc(href)}" style="text-decoration:underline">${esc(C.contact.email)}</a>`;
        status.classList.add('is-error');
      } finally { btn.disabled = false; }
    });
    form.addEventListener('input', (e) => e.target.classList && e.target.classList.remove('is-invalid'));
  }

  /* ---------------- Ambient hero network ---------------- */
  function setupAmbient() {
    const canvas = $('#ambient-canvas');
    const ctx = canvas.getContext('2d');
    const hero = $('#about');
    let w, h, dpr, nodes = [], visible = true, raf = 0, running = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, Math.max(26, (w * h) / 26000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12,
        r: Math.random() * 1.1 + 0.6, gold: i % 3 !== 0,
      }));
      if (reduceMotion) draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const maxD = 150, maxD2 = maxD * maxD;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < maxD2) {
            ctx.strokeStyle = `rgba(201,168,76,${(1 - Math.sqrt(d2) / maxD) * 0.13})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      nodes.forEach((n) => {
        ctx.fillStyle = n.gold ? 'rgba(201,168,76,.5)' : 'rgba(150,205,160,.32)';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      });
    }
    function step() {
      nodes.forEach((n) => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
      });
      draw();
      raf = requestAnimationFrame(step);
    }
    function start() { if (running || reduceMotion) return; running = true; raf = requestAnimationFrame(step); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    resize();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { document.hidden || !visible ? stop() : start(); });
    start();
  }

  /* ---------------- Waving Syrian flag (page background) ---------------- */
  // Green / white / black with three red stars, painted once to an offscreen canvas, then drawn
  // each frame in vertical slices displaced by a travelling wave, with light and shade per slice
  // so the folds read. Runs at ~30 fps, pauses when the tab is hidden, static with reduced motion.
  function setupFlagBackground() {
    const canvas = $('#flag-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, dpr, fw, fh, fx, fy, amp, cols, flag, raf = 0, last = 0, running = false;

    function star(g, x, y, R) {
      const r = R * 0.382;
      g.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r : R;
        g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      g.closePath(); g.fill();
    }
    function paint() {
      flag = document.createElement('canvas');
      flag.width = Math.round(fw * dpr); flag.height = Math.round(fh * dpr);
      const g = flag.getContext('2d');
      g.scale(dpr, dpr);
      const sh = fh / 3;
      g.fillStyle = '#007A3D'; g.fillRect(0, 0, fw, sh + 0.5);
      g.fillStyle = '#FFFFFF'; g.fillRect(0, sh, fw, sh + 0.5);
      g.fillStyle = '#0B0B0D'; g.fillRect(0, sh * 2, fw, fh - sh * 2);
      g.fillStyle = '#CE1126';
      [0.24, 0.5, 0.76].forEach((u) => star(g, fw * u, sh * 1.53, sh * 0.4));
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const phone = Math.min(w, h) < 600;
      fw = phone ? Math.min(w * 0.86, h * 0.65 * 1.5)                 // phones (portrait or landscape): modest, fully on screen
         : w < h ? w * 0.94 : Math.min(w * 1.0, h * 1.38, 1700);        // tablets / desktop: large, 3:2
      fh = fw * 2 / 3;
      fx = (w - fw) / 2; fy = (h - fh) / 2;
      amp = fh * 0.045;
      cols = Math.ceil(fw / 3);                          // ~3px strips → no visible steps
      paint();
      draw(performance.now());
    }
    // Cloth-like wave: two travelling sines, anchored at the hoist (left edge),
    // growing toward the fly; shading follows the slope so folds read as light/shadow.
    function wave(u, t) {
      const k = Math.pow(u, 0.85);                       // hoist stays almost still
      const a = u * 7.2 - t * 0.0019, b = u * 12.5 - t * 0.0031 + 1.3;
      return {
        dy: amp * k * (Math.sin(a) + 0.32 * Math.sin(b)),
        dx: amp * 0.35 * k * Math.cos(a),                  // slight horizontal ripple
        slope: k * (Math.cos(a) + 0.55 * Math.cos(b)),
      };
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const sw = fw / cols, ssw = flag.width / cols;
      for (let i = 0; i < cols; i++) {
        const u = i / (cols - 1);
        const { dy, dx } = wave(u, t);
        ctx.drawImage(flag, i * ssw, 0, ssw + 0.6, flag.height, fx + i * sw + dx, fy + dy, sw + 0.8, fh);
      }
      // smooth light/shadow across the folds, clipped to the cloth
      const grad = ctx.createLinearGradient(fx, 0, fx + fw, 0);
      const STOPS = 48;
      for (let s = 0; s <= STOPS; s++) {
        const u = s / STOPS, v = wave(u, t).slope;
        grad.addColorStop(u, v > 0 ? `rgba(255,255,255,${(v * 0.16).toFixed(3)})` : `rgba(0,0,0,${(-v * 0.3).toFixed(3)})`);
      }
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = grad;
      ctx.fillRect(fx - amp, fy - amp * 2, fw + amp * 2, fh + amp * 4);
      ctx.globalCompositeOperation = 'source-over';
    }
    function loop(t) {
      if (!running) return;
      if (t - last > 30) { last = t; draw(t); }
      raf = requestAnimationFrame(loop);
    }
    function start() { if (running || reduceMotion) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    resize();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
    requestAnimationFrame(() => canvas.classList.add('is-on'));
  }

  /* ---------------- Boot ---------------- */
  // intro.js fires intro:done when it starts handing over (or right away when it is skipped
  // for reduced motion); the hero then animates in under the fading overlay.
  function siteReady() { document.body.classList.add('site-ready'); }
  window.addEventListener('intro:done', siteReady);
  if (!document.getElementById('intro')) siteReady();

  $('#year').textContent = new Date().getFullYear();
  applyLang();
  setupPortrait();
  setupNav();
  setupReveal();
  setupForm();
  setupAmbient();
  setupFlagBackground();

})();
