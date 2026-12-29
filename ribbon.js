'use strict';

/* The XLBooster ribbon: click a group to read what it does and watch its video.
   Runs after script.js and uses its $, $$ and lang. Without it the ribbon is a plain picture.
   x and w are the group's position in the 1910px wide screenshot. */
const RIBBON_WIDTH = 1910;
/* tools: [name on the ribbon, English, Hindi, example before, example after] */
const groups = [
  { x: 10, w: 94, name: 'XLBooster', video: 'w1bf_jnAXkQ', secs: 69,
    en: 'An Excel add-in that puts repetitive office work on one ribbon tab. The Basic plan is free; Pro tools need a paid plan.',
    hi: 'एक Excel ऐड-इन, जो दफ़्तर का दोहराव वाला काम एक ही रिबन टैब पर लाता है। Basic प्लान मुफ़्त है, Pro टूल पेड प्लान में हैं।' },
  { x: 105, w: 91, name: 'Workbook Index', video: 'x6nYvfTBD8o', secs: 313,
    en: 'Move around a large workbook without hunting through sheet tabs.',
    hi: 'बड़ी वर्कबुक में शीट ढूँढने की परेशानी ख़त्म।',
    tools: [['Generate Sheet Index', 'a clickable list of all sheets', 'सभी शीटों की लिस्ट, क्लिक करते ही शीट खुलती है', '24 sheets', '1 clickable list'],
      ['Generate Sheet Gallery', 'sheet previews you can click', 'हर शीट का प्रीव्यू, जिस पर क्लिक कर सकते हैं', 'Sheet names', 'Sheet previews'],
      ['Add Back Buttons', 'a button on every sheet that returns to the index', 'हर शीट पर इंडेक्स में लौटने का बटन', 'Any sheet', 'Back to the index']] },
  { x: 197, w: 79, name: 'Ask ChatGPT', video: 'af1ZqJU6ccA', secs: 148,
    en: 'Ask a question about the selected cells and get the answer inside Excel.',
    hi: 'चुने हुए सेल के बारे में सवाल पूछें, जवाब Excel के अंदर ही मिलता है।' },
  { x: 277, w: 76, name: 'AI Tools', video: 'DfGVs2HkMQc', secs: 851,
    en: 'AI help for the formulas and comments you write every day.',
    hi: 'रोज़ के फ़ॉर्मूले और कमेंट लिखने में AI की मदद।',
    tools: [['AI Formula Generator', 'writes a formula from your description', 'आपके बताने पर फ़ॉर्मूला लिखता है', 'Total sales of Jaipur', '=SUMIFS(…)'],
      ['AI Formula Explainer', 'explains a formula step by step', 'फ़ॉर्मूला एक-एक स्टेप में समझाता है', '=VLOOKUP(…)', 'Step-by-step answer'],
      ['AI Formula Error Detector', 'finds and explains mistakes', 'गलती ढूँढकर उसका कारण बताता है', '#N/A', 'The reason and a fix'],
      ['AI Python Script Generator', 'writes a Python script for your data', 'आपके डेटा के लिए Python स्क्रिप्ट लिखता है', 'Your request', 'script.py'],
      ['AI Comment Generator', 'adds comments to selected cells', 'चुने हुए सेल पर कमेंट जोड़ता है', 'Selected cells', 'Cells with notes'],
      ['AI Settings', 'choose the AI you want to work with', 'अपनी पसंद का AI चुनें', 'Your choice', 'Used by every AI tool']] },
  { x: 354, w: 97, name: 'AI Function Builder', video: 'urAGKqYTF5c', secs: 990,
    en: 'Describe the logic in plain words and get your own Excel function.',
    hi: 'आसान शब्दों में लॉजिक बताएँ और अपना खुद का Excel फ़ंक्शन पाएँ।',
    tools: [['VBA Function Builder', 'creates a VBA function for you', 'आपके लिए VBA फ़ंक्शन बनाता है', 'Your own rule', '=MyFunction(A2)'],
      ['Lambda Function Builder', 'creates a LAMBDA function for you', 'आपके लिए LAMBDA फ़ंक्शन बनाता है', 'Your own rule', '=LAMBDA(…)']] },
  { x: 452, w: 159, name: 'Visual', video: '_vQiyOe13XI', secs: 767,
    en: 'Mark, clean and read a sheet faster.',
    hi: 'शीट पर निशान लगाना, उसे साफ़ करना और पढ़ना तेज़ करता है।',
    tools: [['Highlights', 'colour boxes, circles, tickmarks and notes on cells', 'सेल पर रंगीन बॉक्स, गोले, टिकमार्क और नोट', 'Plain cells', 'Marked cells'],
      ['Data Utilities', 'QR codes and barcodes, extra spaces, blanks, checkboxes and swapping cells', 'QR कोड और बारकोड, फ़ालतू स्पेस, ख़ाली सेल, चेकबॉक्स और सेल की अदला-बदली', 'A web link', 'QR code'],
      ['Focus Cell', 'highlights the active row and column', 'चालू सेल की रो और कॉलम को हाइलाइट करता है', 'Lost in a big table', 'Row and column lit up']] },
  { x: 612, w: 179, name: 'Control', video: 'aT5Dr7m1D34', secs: 938,
    en: 'Correct entries, tidy sheets and safe workbooks.',
    hi: 'सही एंट्री, व्यवस्थित शीट और सुरक्षित वर्कबुक।',
    tools: [['Validation Tools', 'blocks duplicates and checks email, phone, GST, Aadhaar, PIN and dates', 'डुप्लीकेट रोकता है और ईमेल, फ़ोन, GST, आधार, PIN व तारीख जाँचता है', 'The same ID twice', 'Entry blocked'],
      ['Sheet Manager', 'imports, sorts, hides and cleans sheets, splits names and lets a dropdown take many choices', 'शीट इम्पोर्ट, सॉर्ट, छिपाना और साफ़ करना, नाम अलग करना और ड्रॉपडाउन में कई विकल्प चुनना', 'One template', '12 monthly sheets'],
      ['Protection', 'locks sheets, formulas or selected cells and makes a backup', 'शीट, फ़ॉर्मूला या चुने हुए सेल लॉक करता है और बैकअप बनाता है', 'Open formulas', 'Locked formulas']] },
  { x: 792, w: 100, name: 'All XL Formulas', video: 'qYP9fzKxMGQ', secs: 786,
    en: 'Ready-made formulas for everyday office work.',
    hi: 'दफ़्तर के रोज़ के काम के लिए तैयार फ़ॉर्मूले।',
    tools: [['Text', 'extract emails, numbers or links, and clean messy text', 'ईमेल, नंबर या लिंक निकालना और बिगड़ा टेक्स्ट साफ़ करना', 'Call Riya 98765 43210', '98765 43210'],
      ['Business', 'GST, EMI, profit margin, and amounts in words', 'GST, EMI, प्रॉफ़िट मार्जिन और रकम शब्दों में', '1250', 'One Thousand Two Hundred Fifty'],
      ['Dates', 'exact age, financial year, working days and shift hours', 'सही उम्र, वित्तीय वर्ष, वर्किंग डे और शिफ़्ट के घंटे', '15-Aug-2026', '2026-27'],
      ['Colour', 'sum or count cells by their colour', 'रंग के हिसाब से सेल जोड़ना या गिनना', 'Green cells', 'Their total']] },
  { x: 893, w: 104, name: 'File Automation', video: '6F73I1Che7s', secs: 1941,
    en: 'Work on a whole folder of files at once.',
    hi: 'पूरे फ़ोल्डर की फ़ाइलों पर एक साथ काम करें।',
    tools: [['Append Workbooks', 'stacks the data of many files into one sheet', 'कई फ़ाइलों का डेटा एक शीट में जोड़ता है', '50 Excel files', '1 sheet'],
      ['Workbooks to Sheet', 'brings many workbooks into one file', 'कई वर्कबुक को एक फ़ाइल में लाता है', '10 workbooks', '1 file'],
      ['Sheet and PDF Splitter', 'saves every sheet as its own Excel file or PDF', 'हर शीट को अलग Excel फ़ाइल या PDF में सेव करता है', '1 file, 12 sheets', '12 files'],
      ['Documents to PDF', 'converts a folder of Word files', 'Word फ़ाइलों का पूरा फ़ोल्डर PDF में बदलता है', 'A folder of Word files', 'PDF files'],
      ['Search Files', 'finds files inside a folder', 'फ़ोल्डर के अंदर फ़ाइल ढूँढता है', 'Part of a name', 'Matching files'],
      ['Compress Images', 'makes image files smaller', 'इमेज फ़ाइल का साइज़ छोटा करता है', 'Large photos', 'Smaller photos']] },
  { x: 998, w: 98, name: 'Code Automation', video: 'u7pOfVyLayE', secs: 917,
    en: 'Turns selected Excel data into code or a file for other tools.',
    hi: 'चुने हुए Excel डेटा को दूसरे टूल के लिए कोड या फ़ाइल में बदलता है।',
    tools: [['Create Pandas DataFrame', 'a Python script with your data', 'आपके डेटा वाली Python स्क्रिप्ट', 'Selected range', '.py file'],
      ['Create Jupyter Notebook', 'a ready notebook file', 'तैयार नोटबुक फ़ाइल', 'Selected range', '.ipynb file'],
      ['Generate SQL Script', 'your data as an SQL script', 'आपका डेटा SQL स्क्रिप्ट में', 'Selected range', '.sql file'],
      ['Export as JSON', 'saves the data as JSON', 'डेटा को JSON में सेव करता है', 'Selected range', '.json file']] },
  { x: 1097, w: 107, name: 'Email Automation', video: 'rMu8mslaASY', secs: 2066,
    en: 'Bulk email and documents, straight from a sheet.',
    hi: 'शीट से ही एक साथ कई ईमेल और डॉक्युमेंट।',
    tools: [['Gmail Sender Pro', 'sends bulk emails from Gmail', 'Gmail से एक साथ कई ईमेल भेजता है', '200 addresses', '200 emails'],
      ['Outlook Sender Pro', 'sends bulk emails from Outlook', 'Outlook से एक साथ कई ईमेल भेजता है', 'A contact list', 'Personal emails'],
      ['Payment Reminder Pro', 'reminder emails with an invoice table and UPI QR code', 'इनवॉइस टेबल और UPI QR कोड के साथ पेमेंट रिमाइंडर ईमेल', 'A list of dues', 'Reminder emails'],
      ['PDFs from Word Template', 'fills a Word template from each row', 'हर रो के डेटा से Word टेम्पलेट भरता है', '1 template, 200 rows', '200 PDFs'],
      ['Outlook Received Data', 'saves received emails and attachments', 'आए हुए ईमेल और अटैचमेंट सेव करता है', 'Inbox', 'Excel list'],
      ['Outlook Sent Data', 'saves the emails you have sent', 'भेजे हुए ईमेल की जानकारी सेव करता है', 'Sent items', 'Excel list']] },
  { x: 1205, w: 96, name: 'Data Manager', video: 'Xwng82NvdaQ', secs: 1402,
    en: 'Search, split and protect large tables.',
    hi: 'बड़ी टेबल में खोजना, उसे बाँटना और सुरक्षित रखना।',
    tools: [['Smart Data Exporter', 'splits data by a column into separate PDFs or Excel files', 'कॉलम के हिसाब से डेटा को अलग PDF या Excel फ़ाइलों में बाँटता है', '1 master sheet', 'A file for each branch'],
      ['Smart Filter', 'a search box that shows results as you type', 'टाइप करते ही नतीजे दिखाने वाला सर्च बॉक्स', 'Type “jai”', 'Jaipur rows'],
      ['Smart Masking', 'hides mobile, email, Aadhaar and PAN details', 'मोबाइल, ईमेल, आधार और PAN की जानकारी छिपाता है', '98765 43210', '•••••• 3210'],
      ['Dependent Dropdown', 'pick a region and see only its cities', 'राज्य चुनें, तो सिर्फ़ उसी के शहर दिखें', 'Rajasthan', 'Jaipur, Kota, Sikar'],
      ['Smart Highlighter', 'marks the values you are looking for', 'जो वैल्यू आप ढूँढ रहे हैं, उन्हें हाइलाइट करता है', 'A search word', 'Highlighted cells'],
      ['Unpivot Table', 'turns month columns into rows', 'महीनों के कॉलम को रो में बदलता है', 'Jan | Feb | Mar', 'Month, Value']] },
  { x: 1302, w: 72, name: 'Smart Tools', video: 'CZewgGAn5pI', secs: 1170,
    en: 'Everyday helpers for files, data and numbers.',
    hi: 'फ़ाइल, डेटा और नंबर के रोज़ के काम के टूल।',
    tools: [['Auto File Organizer', 'sorts files into folders by category', 'फ़ाइलों को कैटेगरी के फ़ोल्डर में लगाता है', 'A messy folder', 'Sorted folders'],
      ['Smart Data Cleaner', 'cleans messy data', 'बिगड़ा हुआ डेटा साफ़ करता है', 'Riya    Sharma', 'Riya Sharma'],
      ['Smart Web Table', 'turns your data into a table for the web', 'आपके डेटा को वेब टेबल में बदलता है', 'Excel range', 'Web table'],
      ['Smart Number Formats', 'shows big numbers as K, M, Lakh or Crore', 'बड़े नंबर K, M, लाख या करोड़ में दिखाता है', '12,50,000', '12.5 Lakh']] },
  { x: 1375, w: 76, name: 'Smart Visual', video: 'Sy3TUBEhkqE', secs: 1415,
    en: 'Charts, maps and dashboards from your data.',
    hi: 'आपके डेटा से चार्ट, मैप और डैशबोर्ड।',
    tools: [['Power Dashboard', 'builds a web or Excel dashboard from a range', 'रेंज से वेब या Excel डैशबोर्ड बनाता है', 'Raw data', 'Dashboard'],
      ['Smart Chart', 'builds professional charts', 'प्रोफ़ेशनल चार्ट बनाता है', 'A table', 'Chart'],
      ['Smart Map', 'shows your table on a live map inside Excel', 'आपकी टेबल को Excel के अंदर लाइव मैप पर दिखाता है', 'A list of cities', 'Map'],
      ['Smart Icons', '1000 icons in any colour', '1000 आइकन, किसी भी रंग में', 'A plain sheet', 'A sheet with icons']] },
  { x: 1452, w: 76, name: 'Pro Tools', video: 'ZfHrp4Xym-E', secs: 1802,
    en: 'Bulk documents made from an Excel list.',
    hi: 'Excel की लिस्ट से एक साथ कई डॉक्युमेंट।',
    tools: [['Certificate Maker', 'fills your template and generates the certificates', 'आपके टेम्पलेट से सर्टिफ़िकेट बनाता है', 'Names in Excel', 'Certificates'],
      ['ID Card Generator', 'student or employee ID cards in bulk', 'एक साथ कई स्टूडेंट या एम्प्लॉई ID कार्ड', 'Student list', 'ID cards'],
      ['Smart File Path Matcher', 'finds the file for each name or ID and adds a link', 'हर नाम या ID की फ़ाइल ढूँढकर लिंक जोड़ता है', 'ID 1042', 'Link to its file']] },
  { x: 1529, w: 76, name: 'Date Picker', video: '6YHgE6cxKWM', secs: 202,
    en: 'Pick a date or time instead of typing it.',
    hi: 'तारीख या समय टाइप करने की जगह चुनें।',
    tools: [['Pick Date, Pick Time', 'opens next to the active cell', 'चालू सेल के पास ही खुलता है', 'One click', '29-Dec-2026'],
      ['Quick insert', "today's date or the current time", 'आज की तारीख या अभी का समय', 'One click', "Today's date"],
      ['Format settings', 'your own date and time format', 'तारीख और समय का अपना फ़ॉर्मैट', '29-12-2026', '29 Dec 2026']] },
  { x: 1606, w: 78, name: 'Updates', video: 'Wf_2ML1EcuA', secs: 85,
    en: "What's New lists the tools added in each version, and Version Info shows the one you have.",
    hi: "What's New में हर वर्शन के नए टूल दिखते हैं और Version Info में आपका मौजूदा वर्शन।" },
  { x: 1685, w: 72, name: 'Help', video: 'Wf_2ML1EcuA', secs: 85,
    en: 'Tutorials and support in one place.',
    hi: 'ट्यूटोरियल और मदद एक ही जगह।' }
];
const clock = s => {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, two = n => String(n).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
};
// YouTube is loaded only when someone presses play.
function playIn(button, video, title) {
  const frame = Object.assign(document.createElement('iframe'), { src: `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0`, title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin' });
  button.replaceWith(frame);
  frame.focus({ preventScroll: true });
}

const ribbonUi = {
  en: { hint: 'Click a group on the ribbon to see what it does and watch its video.', play: 'Play video', open: 'Open on YouTube', plans: 'See plans on xlbooster.com', prev: 'Previous group', next: 'Next group', to: 'becomes' },
  hi: { hint: 'रिबन के किसी भी ग्रुप पर क्लिक करें: उसकी जानकारी और डेमो वीडियो खुल जाएगा।', play: 'वीडियो चलाएँ', open: 'YouTube पर देखें', plans: 'xlbooster.com पर प्लान देखें', prev: 'पिछला ग्रुप', next: 'अगला ग्रुप', to: 'से बनता है' }
};

{
  const ribbon = $('.ribbon'), strip = $('.ribbon-strip'), panel = $('#ribbonInfo'), hint = $('#ribbonHint');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.16, 1, .3, 1)';
  const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
  let current = 0;

  // One frame slides between the groups, like the selection on a worksheet.
  const marker = make('span', { className: 'marker' });
  marker.setAttribute('aria-hidden', 'true');
  strip.append(marker);

  const spots = groups.map((g, i) => {
    const b = make('button', { type: 'button', className: 'spot' });
    b.style.left = `${g.x / RIBBON_WIDTH * 100}%`;
    b.style.width = `${g.w / RIBBON_WIDTH * 100}%`;
    b.setAttribute('aria-label', g.name);
    b.setAttribute('aria-controls', 'ribbonInfo');
    b.addEventListener('click', () => go(i));
    strip.append(b);
    return b;
  });
  ribbon.addEventListener('keydown', e => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(wrap(current + by));
    spots[current].focus({ preventScroll: true });
  });

  const wrap = i => (i + groups.length) % groups.length;
  const stepper = (cls, by) => {
    const b = make('button', { type: 'button', className: `step ${cls}` });
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    b.addEventListener('click', () => go(wrap(current + by)));
    return b;
  };
  const prev = stepper('back', -1), next = stepper('', 1), place = make('span', { className: 'place' });
  $('.ribbon-bar').append(make('div', { className: 'steppers' }, place, prev, next));

  function go(i) {
    const way = Math.sign(i - current) || 1;
    current = i;
    show(way);
    // On a phone the ribbon is wider than the screen: keep the chosen group in view.
    const b = spots[i];
    ribbon.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - ribbon.clientWidth / 2, behavior: still.matches ? 'auto' : 'smooth' });
  }

  function player(g) {
    const label = `${ribbonUi[lang].play}: ${g.name}, ${clock(g.secs)}`;
    const button = make('button', { type: 'button', className: 'play' },
      make('img', { src: `https://i.ytimg.com/vi/${g.video}/hqdefault.jpg`, alt: '', width: 480, height: 360 }),
      make('span', { className: 'play-mark' }), make('span', { className: 'play-time', textContent: clock(g.secs) }));
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => playIn(button, g.video, g.name));
    return make('div', { className: 'ribbon-video' }, button);
  }

  function tool([name, en, hi, before, after]) {
    const arrow = make('span', { className: 'arrow' });
    arrow.setAttribute('role', 'img');
    arrow.setAttribute('aria-label', ribbonUi[lang].to);
    return make('li', {}, make('h5', { textContent: name }), make('p', { textContent: lang === 'hi' ? hi : en }),
      make('div', { className: 'sample', lang: 'en' }, make('span', { textContent: before }), arrow, make('b', { textContent: after })));
  }

  // way: 1 = moving right along the ribbon, -1 = left, 0 = no animation
  function show(way) {
    const g = groups[current], words = ribbonUi[lang], before = panel.offsetHeight;
    marker.style.left = spots[current].style.left;
    marker.style.width = spots[current].style.width;
    spots.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)));
    hint.textContent = words.hint;
    place.textContent = `${current + 1} / ${groups.length}`;
    prev.setAttribute('aria-label', words.prev);
    next.setAttribute('aria-label', words.next);

    // The heading shows the group itself, cut from the real ribbon.
    const tile = make('span', { className: 'tile' });
    tile.style.width = `${g.w}px`;
    tile.style.backgroundPosition = `${-g.x}px -42px`;
    const text = make('div', { className: 'stage-text' }, tile, make('h4', { textContent: g.name }), make('p', { textContent: g[lang] }),
      make('a', { href: g.video ? `https://www.youtube.com/watch?v=${g.video}` : 'https://xlbooster.com/index#pricing', target: '_blank', rel: 'noopener', textContent: g.video ? words.open : words.plans }));
    const stage = make('div', { className: 'stage' }, text, ...(g.video ? [player(g)] : []));
    const tools = make('ul', { className: `toolset of-${g.tools?.length}` }, ...(g.tools || []).map(tool));
    panel.replaceChildren(stage, ...(g.tools ? [tools] : []));

    const after = panel.offsetHeight;
    if (way && !still.matches) {
      const enter = (el, from, delay, duration = 520) => el.animate([{ opacity: 0, ...from }, { opacity: 1, transform: 'none' }], { duration, delay, easing: ease, fill: 'backwards' });
      [...text.children].forEach((el, i) => enter(el, { transform: `translateX(${way * 36}px)` }, i * 45));
      $('.ribbon-video', stage)?.animate([{ clipPath: `inset(0 ${way > 0 ? '0 0 100%' : '100% 0 0'} round 10px)` }, { clipPath: 'inset(0 0 0 0 round 10px)' }], { duration: 700, easing: ease });
      [...tools.children].forEach((li, i) => {
        enter(li, { transform: 'translateY(16px)' }, 120 + i * 50);
        // the result appears a moment after what it was made from
        $('b', li).animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, delay: 420 + i * 70, easing: ease, fill: 'backwards' });
      });
      if (before && before !== after) panel.animate([{ height: `${before}px` }, { height: `${after}px` }], { duration: 520, easing: ease });
    }
    // true = wait until any scrolling has stopped, so the page never jumps
    if (before && before !== after) setTimeout(() => window.ScrollTrigger?.refresh(true), 560);
  }

  document.addEventListener('langchange', () => show(0));
  $('#ribbonBox').classList.add('live');
  show(0);
}

/* The main video: the rocket lifts off (style.css), then the film opens over the page. */
{
  const link = $('#xlbDemo'), film = $('#film'), frame = $('.film-frame', film), launch = $('.launch');
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    launch.classList.add('go');
    setTimeout(() => {
      const spot = document.createElement('span');
      frame.replaceChildren(spot);
      film.showModal();
      playIn(spot, 'Zykv4eaVzcQ', 'XLBooster Masterclass');
    }, calm ? 0 : 850);
  });
  $('.shut', film).addEventListener('click', () => film.close());
  film.addEventListener('click', e => { if (e.target === film) film.close(); });
  film.addEventListener('close', () => { frame.replaceChildren(); launch.classList.remove('go'); });
}
