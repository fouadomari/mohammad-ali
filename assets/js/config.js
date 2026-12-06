/* =====================================================================
   SITE CONFIG — كل البيانات القابلة للتعديل في مكان واحد
   ---------------------------------------------------------------------
   • Replace ./portrait.jpg (project root) with the official portrait.
     Recommended: vertical 4:5, at least 1000×1250px, face in upper third.
   • Replace ./cv.pdf with the executive CV.
   • Every text field is bilingual: { ar: "...", en: "..." }.
   • The contact details below are the official ones (email, LinkedIn, phone, office).
   ===================================================================== */
window.SITE_CONFIG = {
  /* ---------- Assets ---------- */
  portrait: "./portrait.jpg",
  avatar: "./portrait-avatar.jpg", // square face crop used in the contact card and footer
  cv: "./cv.pdf",

  /* ---------- Identity ---------- */
  person: {
    name: { ar: "أ. محمد علي أومري", en: "Mr. Mohammad Ali Omari" },
    title: {
      ar: "رئيس مكتب العلاقات العامة والإعلام — المجلس العربي للاختصاصات الصحية",
      en: "Head of the Public Relations & Media Office — Arab Board of Health Specializations",
    },
    organization: { ar: "المجلس العربي للاختصاصات الصحية", en: "Arab Board of Health Specializations" },
    location: { ar: "عمّان، الأردن — نطاق إقليمي عربي", en: "Amman, Jordan — Regional / Arab World" },
    monogram: { ar: "م.ع", en: "M.O" },
  },

  /* ---------- Contact ---------- */
  contact: {
    email: "public_relation@arab-board.org",  // official email
    linkedin: "https://www.linkedin.com/in/mohammad-omari-953284322",
    phone: "+962 78 988 2733",                 // personal mobile ("" to hide)
    // Contact-form delivery: api/contact.js (Vercel) relays to FormSubmit. Every message is emailed to `formEmail` as a formal
    // letter (the official `email` above stays the one shown on the page). The very first
    // submission sends a one-time activation link to that inbox; delivery starts once clicked.
    formEmail: "mohammadaliomari30@gmail.com",
    formEndpoint: "/api/contact",               // Vercel function (api/contact.js) relays to formEmail
    office: { ar: "مقر المجلس — شارع بهجت التلهوني، عمّان، الأردن", en: "Board Headquarters — Bahjat Al-Talhouni St., Amman, Jordan" },
  },

  /* ---------- Intro animation ----------
     Syrian flag -> portrait -> council logo (assets/js/intro.js). Its node data and cut-out
     images are generated offline from assets/src/portrait.jpg and assets/src/logo.png:
       python tools/build_intro_nodes.py --preview preview.png
     Set enabled: false to open straight on the page. */
  intro: {
    enabled: true,
  },
};
