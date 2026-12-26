/* Product Listing Writer — UI, prompt and rendering. */

const LS = { key: 'plw.key', model: 'plw.model', lang: 'plw.lang' };
const LIMITS = { title: 150, bullet: 200, description: 900 };

const I18N = {
  en: {
    title: 'Product Listing Writer',
    tag: 'A name or a photo in, a ready listing out — Arabic and English.',
    settings: 'Settings', save: 'Save', saved: 'Saved',
    key: 'Gemini API key', model: 'Model',
    keyHint: 'Free key from', keyHint2: 'it stays in this browser and is never sent anywhere else.',
    name: 'Product name', details: 'Extra details (optional)', photo: 'Product photo (optional)',
    drop: 'Drop or click', market: 'Marketplace',
    generate: 'Write the listing', working: 'Writing…', reading: 'Reading the photo…',
    needName: 'Type a product name first.', needKey: 'Add your Gemini API key in Settings first.',
    copyAll: 'Copy all', copied: 'Copied',
    foot: 'Nothing is stored on a server. The key and the listings stay in your browser; only the Gemini call itself leaves the page.',
    titleLbl: 'Title', bulletsLbl: 'Bullets', descLbl: 'Description', keywordsLbl: 'Keywords',
    mGeneral: 'General store', mAmazon: 'Amazon', mNoon: 'Noon', mShopify: 'Shopify', mSocial: 'Instagram / Facebook',
    errors: {
      'no-key': 'No API key yet. Open Settings and paste your free Gemini key.',
      'bad-key': 'That key was rejected. Check it at aistudio.google.com/apikey.',
      forbidden: 'This key is not allowed to use this model. Try another model in Settings.',
      'no-model': 'That model is not available for this key. Pick another one in Settings.',
      rate: 'Free-tier limit reached. Wait a minute and try again.',
      server: 'Gemini is having a moment. Try again in a few seconds.',
      network: 'No connection to Gemini. Check your internet and try again.',
      empty: 'The model returned nothing. Try again.',
      parse: 'The reply was not valid JSON. Try again.',
      api: 'The request failed. Try again.'
    }
  },
  ar: {
    title: 'كاتب إعلانات المنتجات',
    tag: 'اسم منتج أو صورة، ويخرج لك إعلان جاهز — بالعربي والإنجليزي.',
    settings: 'الإعدادات', save: 'حفظ', saved: 'تم الحفظ',
    key: 'مفتاح Gemini', model: 'الموديل',
    keyHint: 'مفتاح مجاني من', keyHint2: 'يبقى داخل هذا المتصفح ولا يُرسل إلى أي مكان آخر.',
    name: 'اسم المنتج', details: 'تفاصيل إضافية (اختياري)', photo: 'صورة المنتج (اختياري)',
    drop: 'أفلت أو اضغط', market: 'المنصة',
    generate: 'اكتب الإعلان', working: 'جارٍ الكتابة…', reading: 'جارٍ قراءة الصورة…',
    needName: 'اكتب اسم المنتج أولًا.', needKey: 'أضف مفتاح Gemini من الإعدادات أولًا.',
    copyAll: 'نسخ الكل', copied: 'تم النسخ',
    foot: 'لا شيء يُخزَّن على سيرفر. المفتاح والإعلانات يبقون في متصفحك، ولا يخرج من الصفحة إلا طلب Gemini نفسه.',
    titleLbl: 'العنوان', bulletsLbl: 'نقاط البيع', descLbl: 'الوصف', keywordsLbl: 'كلمات مفتاحية',
    mGeneral: 'متجر إلكتروني', mAmazon: 'أمازون', mNoon: 'نون', mShopify: 'شوبيفاي', mSocial: 'إنستجرام / فيسبوك',
    errors: {
      'no-key': 'لا يوجد مفتاح بعد. افتح الإعدادات وألصق مفتاح Gemini المجاني.',
      'bad-key': 'المفتاح مرفوض. راجعه من aistudio.google.com/apikey.',
      forbidden: 'هذا المفتاح لا يسمح باستخدام هذا الموديل. جرّب موديلًا آخر من الإعدادات.',
      'no-model': 'هذا الموديل غير متاح لهذا المفتاح. اختر غيره من الإعدادات.',
      rate: 'وصلت لحد الاستخدام المجاني. انتظر دقيقة وجرّب تاني.',
      server: 'خدمة Gemini متعثرة الآن. جرّب بعد ثوانٍ.',
      network: 'لا يوجد اتصال بـ Gemini. راجع الإنترنت وجرّب تاني.',
      empty: 'الموديل رجّع ردًا فارغًا. جرّب تاني.',
      parse: 'الرد لم يكن JSON صالحًا. جرّب تاني.',
      api: 'فشل الطلب. جرّب تاني.'
    }
  }
};

const $ = (id) => document.getElementById(id);
const el = {
  settings: $('settings'), settingsBtn: $('settingsBtn'), settingsLabel: $('settingsLabel'),
  apiKey: $('apiKey'), model: $('model'), save: $('saveSettings'), saveNote: $('saveNote'),
  name: $('name'), details: $('details'), market: $('market'),
  drop: $('drop'), photo: $('photo'), thumb: $('thumb'), dropText: $('dropText'),
  go: $('go'), status: $('status'), error: $('error'),
  results: $('results'),
  arTitle: $('arTitle'), arBullets: $('arBullets'), arDescription: $('arDescription'), arKeywords: $('arKeywords'),
  enTitle: $('enTitle'), enBullets: $('enBullets'), enDescription: $('enDescription'), enKeywords: $('enKeywords'),
  langBtn: $('langBtn')
};

let lang = 'en';
let image = null;
let lastResult = null;

const t = () => I18N[lang];

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('appTitle').textContent = dict.title;
  $('appTag').textContent = dict.tag;
  el.settingsLabel.textContent = dict.settings;
  $('lblKey').textContent = dict.key;
  $('lblModel').textContent = dict.model;
  $('keyHint').textContent = dict.keyHint;
  $('keyHint2').textContent = dict.keyHint2;
  $('lblName').textContent = dict.name;
  $('lblDetails').textContent = dict.details;
  $('lblPhoto').textContent = dict.photo;
  $('lblMarket').textContent = dict.market;
  $('foot').textContent = dict.foot;
  el.dropText.textContent = dict.drop;
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (dict[key]) node.textContent = dict[key];
  });
  document.querySelectorAll('.copyAll').forEach((btn) => { btn.textContent = dict.copyAll; });
  el.langBtn.textContent = lang === 'en' ? 'ع' : 'EN';
  if (!el.go.disabled) el.go.textContent = dict.generate;
  document.title = dict.title;
}

function fillModels() {
  el.model.innerHTML = '';
  Gemini.MODELS.forEach((id) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = id;
    el.model.appendChild(option);
  });
  el.model.value = localStorage.getItem(LS.model) || Gemini.DEFAULT_MODEL;
}

function loadSettings() {
  el.apiKey.value = localStorage.getItem(LS.key) || '';
  if (!el.settings.hidden) return;
  el.settings.hidden = !el.apiKey.value ? false : true;
  el.settingsBtn.setAttribute('aria-expanded', String(!el.settings.hidden));
}

function saveSettings() {
  localStorage.setItem(LS.key, el.apiKey.value.trim());
  localStorage.setItem(LS.model, el.model.value);
  el.saveNote.textContent = t().saved;
  setTimeout(() => { el.saveNote.textContent = ''; }, 1600);
}

function showError(message) {
  el.error.hidden = !message;
  el.error.textContent = message || '';
}

async function fileToImage(file) {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return null;
  const max = 1024;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, width, height);
  if (bitmap.close) bitmap.close();
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  return { dataUrl: dataUrl, base64: dataUrl.split(',')[1], mimeType: 'image/jpeg' };
}

function setImage(file) {
  if (!file || !file.type.startsWith('image/')) return;
  fileToImage(file).then((result) => {
    if (!result) return;
    image = result;
    el.thumb.src = result.dataUrl;
    el.thumb.hidden = false;
    el.drop.classList.add('hasImage');
  });
}

function buildPrompt({ name, details, market, hasImage }) {
  const lines = [];
  lines.push('أنت كاتب إعلانات محترف للمتاجر الإلكترونية في مصر والخليج، وتكتب نصوصًا تُقرأ بسرعة وتبيع بدون مبالغة.');
  lines.push('');
  lines.push(`اكتب بيانات إعلان منتج جاهزة للنشر على: ${market}.`);
  lines.push('');
  lines.push('بيانات المنتج:');
  lines.push(`- الاسم: ${name}`);
  if (details) lines.push(`- تفاصيل إضافية: ${details}`);
  if (hasImage) lines.push('- صورة المنتج مرفقة: استخدم ما تراه فيها فقط (الشكل، اللون، الخامة، عدد القطع). لا تخترع ما لا يظهر.');
  lines.push('');
  lines.push('القواعد:');
  lines.push('- العنوان: بين 60 و150 حرفًا، يبدأ باسم المنتج ثم أهم ميزة ثم الفئة. بلا كلمات مبالغ فيها ولا إيموجي.');
  lines.push('- خمس نقاط بيع، كل نقطة سطر واحد لا يزيد عن 180 حرفًا، تبدأ بفائدة ملموسة لا بكلمة «يتميز» أو «مثالي».');
  lines.push('- الوصف: من 3 إلى 5 جمل (400–700 حرف)، يذكر الاستخدام اليومي والجمهور، وينتهي بدعوة لطيفة للشراء.');
  lines.push('- كلمات مفتاحية: من 8 إلى 12 كلمة بحث حقيقية يستخدمها المشتري، لا حشو.');
  lines.push('- العربية: فصحى مبسطة واضحة (مصرية الطابع)، والإنجليزية: طبيعية للسوق وليست ترجمة حرفية.');
  lines.push('');
  lines.push('أعد JSON فقط، بدون أي نص قبله أو بعده، بهذا الشكل:');
  lines.push('{"ar":{"title":"","bullets":["","","","",""],"description":"","keywords":[""]},"en":{"title":"","bullets":["","","","",""],"description":"","keywords":[""]}}');
  return lines.join('\n');
}

function normalizeSide(side) {
  if (!side || typeof side !== 'object') return null;
  const bullets = Array.isArray(side.bullets) ? side.bullets.filter(Boolean).slice(0, 5) : [];
  return {
    title: String(side.title || '').trim(),
    bullets: bullets.map((b) => String(b).replace(/^[-•*]\s*/, '').trim()),
    description: String(side.description || '').trim(),
    keywords: Array.isArray(side.keywords) ? side.keywords.filter(Boolean).map(String).slice(0, 12) : []
  };
}

function renderSide(side, prefix) {
  const titleEl = el[prefix + 'Title'];
  const bulletsEl = el[prefix + 'Bullets'];
  const descEl = el[prefix + 'Description'];
  const keywordsEl = el[prefix + 'Keywords'];
  titleEl.textContent = side.title;
  descEl.textContent = side.description;
  bulletsEl.innerHTML = '';
  side.bullets.forEach((bullet) => {
    const li = document.createElement('li');
    li.textContent = bullet;
    bulletsEl.appendChild(li);
  });
  keywordsEl.innerHTML = '';
  side.keywords.forEach((word) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = word;
    keywordsEl.appendChild(chip);
  });
  document.querySelectorAll('[data-count]').forEach((node) => {
    const path = node.getAttribute('data-count').split('.');
    if (path[0] !== prefix) return;
    const value = side[path[1]] || '';
    const limit = path[1] === 'title' ? LIMITS.title : LIMITS.description;
    node.textContent = value.length + ' / ' + limit;
    node.classList.toggle('over', value.length > limit);
  });
}

function sideToText(side) {
  return [side.title, '', ...side.bullets.map((b) => '• ' + b), '', side.description, '', side.keywords.join(', ')].join('\n');
}

function copyText(text, button) {
  const done = () => {
    if (!button) return;
    const original = button.textContent;
    button.textContent = t().copied;
    setTimeout(() => { button.textContent = original; }, 1200);
  };
  const fallback = () => {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    try { document.execCommand('copy'); } catch (_) { /* nothing else to try */ }
    helper.remove();
    done();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(fallback);
  } else {
    fallback();
  }
}

async function generate() {
  showError('');
  const name = el.name.value.trim();
  if (!name) {
    showError(t().needName);
    el.name.focus();
    return;
  }
  const key = (el.apiKey.value || localStorage.getItem(LS.key) || '').trim();
  if (!key) {
    showError(t().needKey);
    el.settings.hidden = false;
    el.apiKey.focus();
    return;
  }

  el.go.disabled = true;
  el.go.textContent = image ? t().reading : t().working;
  el.status.textContent = '';
  const started = Date.now();

  try {
    const text = await Gemini.generate({
      key: key,
      model: el.model.value,
      prompt: buildPrompt({ name: name, details: el.details.value.trim(), market: el.market.value, hasImage: Boolean(image) }),
      image: image,
      temperature: 0.75,
      maxTokens: 2600
    });
    const parsed = Gemini.parseJson(text);
    if (!parsed) throw Object.assign(new Error('parse'), { code: 'parse' });
    const ar = normalizeSide(parsed.ar);
    const en = normalizeSide(parsed.en);
    if (!ar && !en) throw Object.assign(new Error('parse'), { code: 'parse' });

    lastResult = { ar: ar, en: en };
    if (ar) renderSide(ar, 'ar');
    if (en) renderSide(en, 'en');
    el.results.hidden = false;
    el.status.textContent = ((Date.now() - started) / 1000).toFixed(1) + 's';
    el.results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    const code = error && error.code ? error.code : 'api';
    showError(t().errors[code] || t().errors.api);
  } finally {
    el.go.disabled = false;
    el.go.textContent = t().generate;
  }
}

el.settingsBtn.addEventListener('click', () => {
  el.settings.hidden = !el.settings.hidden;
  el.settingsBtn.setAttribute('aria-expanded', String(!el.settings.hidden));
});
el.save.addEventListener('click', saveSettings);
el.langBtn.addEventListener('click', () => {
  lang = lang === 'en' ? 'ar' : 'en';
  localStorage.setItem(LS.lang, lang);
  applyLanguage();
});
el.go.addEventListener('click', generate);
el.name.addEventListener('keydown', (event) => { if (event.key === 'Enter') generate(); });

el.drop.addEventListener('click', () => el.photo.click());
el.drop.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); el.photo.click(); }
});
el.photo.addEventListener('change', () => { setImage(el.photo.files[0]); el.photo.value = ''; });
['dragenter', 'dragover'].forEach((name) => el.drop.addEventListener(name, (event) => {
  event.preventDefault();
  el.drop.classList.add('over');
}));
['dragleave', 'drop'].forEach((name) => el.drop.addEventListener(name, (event) => {
  event.preventDefault();
  el.drop.classList.remove('over');
}));
el.drop.addEventListener('drop', (event) => {
  if (event.dataTransfer && event.dataTransfer.files[0]) setImage(event.dataTransfer.files[0]);
});

document.querySelectorAll('.copyAll').forEach((button) => {
  button.addEventListener('click', () => {
    if (!lastResult) return;
    const side = lastResult[button.getAttribute('data-lang')];
    if (side) copyText(sideToText(side), button);
  });
});

lang = localStorage.getItem(LS.lang) === 'ar' ? 'ar' : 'en';
fillModels();
applyLanguage();
loadSettings();
