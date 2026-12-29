'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: the choice lasts for this visit */ } }
};

/* ---------- content ---------- */
const GH = 'https://github.com/DataAnalystSachin/';
const PBI = 'https://app.powerbi.com/view?r=';
const TENANT = 'IiwidCI6ImRiMzhiMzkwLTAyODMtNGQ1Yy04ODlhLTQxYjg2YjY0OWUyMSJ9';

const dashboards = [
  { img: 'zomato', repo: 'Zomato-dashboard', id: 'eyJrIjoiOTg0MjcxY2EtYzdkMy00NWJmLWEwZmUtZDM5NzRmNTkzMTcz',
    en: ['Zomato Sales', 'Orders, revenue, user growth and ratings across Indian cities.'],
    hi: ['ज़ोमैटो सेल्स', 'भारतीय शहरों में ऑर्डर, कमाई, यूज़र ग्रोथ और रेटिंग।'] },
  { img: 'ott', repo: 'All-in-One-OTT-Dashboard', id: 'eyJrIjoiN2Q0OTJkYjEtNTM0MC00ZTk4LWFjMjItMDI2YzZmOTA1YWYw',
    en: ['All-in-One OTT', 'Prime Video, Netflix and JioHotstar compared in one report.'],
    hi: ['ऑल-इन-वन OTT', 'Prime Video, Netflix और JioHotstar की तुलना एक ही रिपोर्ट में।'] },
  { img: 'hospital', repo: 'Hospital-Dashboard', id: 'eyJrIjoiNzU1NjI2OTEtNWM4Mi00YzUwLTlkZmYtN2NiYTNjM2U0N2U1',
    en: ['Hospital', 'Patient visits, admissions and waiting time by department.'],
    hi: ['हॉस्पिटल', 'मरीज़ों की विज़िट, भर्ती और हर विभाग का इंतज़ार का समय।'] },
  { img: 'ro-ko', repo: 'Ro-ko-dashboard', id: 'eyJrIjoiMjE4MzYzYTUtNDU2MC00NjRiLWI5M2YtNTg5Y2QxNTlkOWVl', page: '&pageName=3900c94180a93aee62ce',
    en: ['Ro-Ko Cricket', 'The careers of Rohit Sharma and Virat Kohli, side by side.'],
    hi: ['रो-को क्रिकेट', 'रोहित शर्मा और विराट कोहली के करियर की तुलना।'] },
  { img: 'instamart', repo: 'Swiggy-Instamart-Sales-Dashboard', id: 'eyJrIjoiZTk4MWM1NjktM2ZjOC00ZmVlLWEzZWMtYzM3OGE4MGE4NmNj',
    en: ['Swiggy Instamart', 'Grocery sales by category, shop size and city tier.'],
    hi: ['स्विगी इंस्टामार्ट', 'कैटेगरी, दुकान के आकार और शहर के हिसाब से किराना बिक्री।'] },
  { img: 'car-sales', repo: 'Car-Sales-Dashboard', id: 'eyJrIjoiOWZiMDBiYmYtMDM5Ni00NzlhLWJlYmMtNmI5Y2E2Nzk2NWJh',
    en: ['Car Sales', 'Sales, budget, service costs and year-over-year growth.'],
    hi: ['कार सेल्स', 'बिक्री, बजट, सर्विस खर्च और साल-दर-साल ग्रोथ।'] },
  { img: 'health', repo: 'Health-Dashboard', id: 'eyJrIjoiOTE5NmFiM2QtNDExZS00YzI5LWFhZjktNDFjZTAyOTAzMGUw',
    en: ['Health Tracker', 'Heart rate, steps, calories and exercise in one health score.'],
    hi: ['हेल्थ ट्रैकर', 'हार्ट रेट, कदम, कैलोरी और एक्सरसाइज़ एक हेल्थ स्कोर में।'] }
];

/* English lives in the HTML; messages used only by script are here. */
const ui = {
  en: { live: 'Open live report', code: 'GitHub', sending: 'Sending…', sent: 'Thank you. Your message has been sent.', failed: 'The message could not be sent. Please try again, or message me on LinkedIn.' },
  hi: { live: 'लाइव रिपोर्ट खोलें', code: 'GitHub', sending: 'भेजा जा रहा है…', sent: 'धन्यवाद। आपका संदेश पहुँच गया है।', failed: 'संदेश नहीं भेजा जा सका। दोबारा कोशिश करें या LinkedIn पर संदेश भेजें।' }
};

const hindi = {
  skip: 'सीधे सामग्री पर जाएँ',
  navProducts: 'प्रोडक्ट', navDashboards: 'डैशबोर्ड', navSkills: 'स्किल्स', navJourney: 'सफ़र', navContact: 'संपर्क',
  heroTitle: 'मैं Excel के रोज़ के काम को एक-क्लिक टूल में बदलता हूँ।',
  heroLead: 'मैं सचिन जांगिड़ हूँ, राजस्थान से एक Excel ऑटोमेशन डेवलपर। Skill Course में Excel ऐड-इन XLBooster पर काम करता हूँ। Windows ऐप PDF Editor Pro भी मैंने बनाया है।',
  heroCta: 'मेरा काम देखें', resume: 'रेज़्यूमे डाउनलोड करें', nowAt: 'Excel ऑटोमेशन डेवलपर,', nowOn: 'XLBooster पर काम जारी',
  productsTitle: 'जिन प्रोडक्ट पर मैं काम करता हूँ',
  xlbText: 'Excel ऑपरेटर, MIS एग्ज़ीक्यूटिव और डेटा एनालिस्ट के लिए एक Excel ऐड-इन। यह शीट और रिपोर्ट एक्सपोर्ट करता है, शीट इंडेक्स बनाता है और रोज़ का दोहराव वाला काम बिना फ़ॉर्मूला या VBA के करता है।',
  xlbCredit: 'Skill Course में Founder और CEO <strong>सतीश धवले सर</strong> के मार्गदर्शन में XLBooster के डेवलपमेंट पर काम करता हूँ।',
  xlbVisit: 'xlbooster.com देखें', watchDemo: 'डेमो वीडियो देखें', masterclass: 'पूरी मास्टरक्लास',
  f1t: 'वर्कबुक इंडेक्स', f1: 'वर्कबुक की शीटों का इंडेक्स एक क्लिक में बनाता है।',
  f2t: 'ऑटोमेशन', f2: 'फ़ाइल, कोड और ईमेल ऑटोमेशन, सीधे रिबन से।',
  f3t: 'AI टूल', f3: 'Excel के अंदर ही ChatGPT से पूछें और AI से फ़ंक्शन बनाएँ।',
  f4t: 'एक्सपोर्ट', f4: 'शीट और रिपोर्ट को PDF या Excel फ़ाइल में सेव करता है।',
  f5t: 'डेटा कंट्रोल', f5: 'वैलिडेशन, प्रोटेक्शन, शीट मैनेजमेंट और डुप्लीकेट की रोकथाम।',
  f6t: 'मुफ़्त शुरुआत', f6: 'Basic प्लान मुफ़्त है, Pro टूल पेड प्लान में हैं।',
  pdfText: 'PDF देखने, एडिट करने, साइन करने, बदलने और सुरक्षित करने का EXE आधारित Windows ऐप। इसमें OCR है और Screen Text भी, जो स्क्रीन पर कहीं से भी टेक्स्ट कॉपी करता है। फ़ाइलें यूज़र के कंप्यूटर पर ही रहती हैं।',
  pdfCredit: 'मेरा अपना प्रोजेक्ट, ओपन-सोर्स PDF टेक्नोलॉजी पर बना।', pdfAsk: 'डेमो के लिए पूछें',
  dashTitle: 'Power BI डैशबोर्ड', dashSub: 'हर रिपोर्ट लाइव है। खोलिए और फ़िल्टर खुद चलाकर देखिए।',
  skillsTitle: 'मैं किन टूल्स पर काम करता हूँ',
  skExcel: 'एडवांस फ़ॉर्मूले, पिवट टेबल, रिपोर्टिंग और मैक्रो से ऑटोमेशन', skBi: 'इंटरैक्टिव डैशबोर्ड, DAX और डेटा मॉडलिंग',
  skPq: 'डेटा साफ़ करना, जोड़ना और सही रूप में लाना', skSql: 'डेटा निकालना और क्वेरी लिखना',
  skPy: 'डेटा पर काम और रोज़ के कामों का ऑटोमेशन', skAi: 'AI टूल्स से तेज़ रिपोर्ट, डॉक्युमेंट और प्रेज़ेंटेशन',
  journeyTitle: 'सफ़र', present: 'वर्तमान', oneYear: '1 साल', course: 'कोर्स',
  jSkillT: 'Excel ऑटोमेशन डेवलपर, Skill Course', jSkill: 'Skill Course के Founder और CEO सतीश धवले सर के मार्गदर्शन में Excel ऑटोमेशन पर, खासकर XLBooster पर काम करता हूँ।',
  jTeachT: 'कंप्यूटर टीचर, मंथन संस्थान, चिड़ावा', jTeach: 'Excel, Power Query, Word, PowerPoint, SQL, Python और Tally Prime पढ़ाया, खासकर डेटा साफ़ करना और रिपोर्ट बनाना।',
  jCourseT: 'कम्प्लीट डेटा एनालिटिक्स कोर्स, skillcourse.in', jCourse: 'Excel, Power BI, SQL, Power Query और Python की प्रैक्टिकल ट्रेनिंग।',
  jBaT: 'बैचलर ऑफ़ आर्ट्स', jBa: 'चिड़ावा कॉलेज, चिड़ावा',
  contactTitle: 'अपना Excel का काम ऑटोमेट करें', contactSub: 'Excel ऑटोमेशन, टूल या डेमो चाहिए? मुझे संदेश भेजिए।',
  jarvis: 'मेरे AI असिस्टेंट JARVIS से पूछें',
  fName: 'पूरा नाम', fEmail: 'ईमेल', fPhone: 'मोबाइल नंबर (वैकल्पिक)', fSubject: 'विषय', fMessage: 'संदेश', send: 'संदेश भेजें', backTop: 'ऊपर जाएँ'
};

/* ---------- cards ---------- */
$('#cards').innerHTML = dashboards.map((d, i) => {
  const url = PBI + d.id + TENANT + (d.page || '');
  return `<article class="card reveal" data-i="${i}">
    <a class="pic" href="${url}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="assets/projects/${d.img}.jpg" width="1280" height="720" loading="lazy" alt=""></a>
    <div class="body"><h3></h3><p></p><div class="go">
      <a class="live" href="${url}" target="_blank" rel="noopener"></a>
      <a class="code" href="${GH + d.repo}" target="_blank" rel="noopener"></a></div></div></article>`;
}).join('');

/* ---------- language ---------- */
let lang = 'en';
const english = {};
$$('[data-i18n]').forEach(el => { english[el.dataset.i18n] = el.textContent; });
$$('[data-i18n-html]').forEach(el => { english[el.dataset.i18nHtml] = el.innerHTML; });

function setLanguage(next) {
  lang = next === 'hi' ? 'hi' : 'en';
  const words = lang === 'hi' ? hindi : english;
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => { el.textContent = words[el.dataset.i18n] ?? english[el.dataset.i18n]; });
  // Only our own strings above reach innerHTML, never visitor input.
  $$('[data-i18n-html]').forEach(el => { el.innerHTML = words[el.dataset.i18nHtml] ?? english[el.dataset.i18nHtml]; });
  $$('.card').forEach(card => {
    const d = dashboards[card.dataset.i];
    [$('h3', card).textContent, $('p', card).textContent] = d[lang];
    $('.live', card).textContent = ui[lang].live;
    $('.code', card).textContent = ui[lang].code;
    $('.live', card).setAttribute('aria-label', `${ui[lang].live}: ${d[lang][0]}`);
    $('.code', card).setAttribute('aria-label', `${ui[lang].code}: ${d[lang][0]}`);
  });
  const b = $('#lang');
  b.textContent = lang === 'hi' ? 'English' : 'हिंदी';
  b.lang = lang === 'hi' ? 'en' : 'hi';
  b.setAttribute('aria-label', lang === 'hi' ? 'View in English' : 'हिंदी में देखें');
}
setLanguage(store.get('lang'));
// Turns the page over to its new look, where the browser supports it. how: 'cells' or 'rows' (style.css).
function turn(how, apply) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  document.documentElement.dataset.turn = how;
  document.startViewTransition(apply);
}
$('#lang').addEventListener('click', () => turn('rows', () => {
  setLanguage(lang === 'hi' ? 'en' : 'hi');
  store.set('lang', lang);
  document.dispatchEvent(new Event('langchange'));
}));

/* ---------- theme, menu ---------- */
$('#theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  turn('cells', () => {
    document.documentElement.dataset.theme = next;
    document.dispatchEvent(new Event('themechange'));
  });
  store.set('theme', next);
});

const nav = $('#nav'), menu = $('#menu');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

/* ---------- scroll: current section and reveal ---------- */
document.addEventListener('click', e => {
  if (!e.target.closest('a[href^="#"]')) return;
  document.documentElement.classList.add('glide');
  setTimeout(() => document.documentElement.classList.remove('glide'), 300);
});
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  $$('a', nav).forEach(a => {
    if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}), { rootMargin: '-40% 0px -55% 0px' });
$$('main > [id]').forEach(s => spy.observe(s));

const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -6% 0px' });
$$('.product, .steps li').forEach(el => el.classList.add('reveal'));
$$('.reveal').forEach(el => seen.observe(el));

/* ---------- formula bar ---------- */
const formulas = ['=DEVELOP("XLBooster")', '=AUTOMATE("Excel reports")', '=CREATE("PDF Editor Pro")', '=BUILD("Power BI dashboards")'];
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const out = $('#typed');
  let n = 0, at = formulas[0].length, erasing = true;
  const tick = () => {
    at += erasing ? -1 : 1;
    out.textContent = formulas[n].slice(0, at);
    let wait = erasing ? 22 : 55;
    if (erasing && at <= 1) { erasing = false; n = (n + 1) % formulas.length; wait = 250; }
    else if (!erasing && at >= formulas[n].length) { erasing = true; wait = 2400; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 2400);
}

/* ---------- image viewer ---------- */
const viewer = $('#viewer');
document.addEventListener('click', e => {
  const z = e.target.closest('.zoom');
  if (!z) return;
  $('#viewerImg').src = z.dataset.full;
  $('#viewerImg').alt = $('img', z).alt;
  viewer.showModal();
});
$('#viewerClose').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

/* ---------- contact form ---------- */
$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.currentTarget, status = $('#status'), button = $('button', form);
  button.disabled = true;
  status.textContent = ui[lang].sending;
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || res.status);
    form.reset();
    status.textContent = ui[lang].sent;
    document.dispatchEvent(new Event('sent'));
  } catch (err) {
    console.error('contact form:', err);
    status.textContent = ui[lang].failed;
  } finally {
    button.disabled = false;
  }
});

$('#year').textContent = new Date().getFullYear();
