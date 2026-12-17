/* Koborebi light: page behaviour. Vanilla JS, no dependencies. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;

  /* Still mode: stops every moving thing, remembers the choice, follows the OS setting */
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const btn = $('#still');
  let saved = null; try { saved = localStorage.getItem('koborebi-still'); } catch {}
  let still = saved === '1' || (saved === null && mq.matches);
  function apply() {
    window.KoborebiStill = still;
    root.classList.toggle('still-mode', still);
    btn.setAttribute('aria-pressed', String(still));
    $('.still-label', btn).textContent = still ? 'Play motion' : 'Pause motion';
    btn.setAttribute('aria-label', still ? 'Play motion' : 'Pause motion');
    window.KoborebiLightRedraw?.();
  }
  btn.addEventListener('click', () => { still = !still; try { localStorage.setItem('koborebi-still', still ? '1' : '0'); } catch {} apply(); });
  mq.addEventListener?.('change', e => { if (e.matches) { still = true; apply(); } });
  apply();

  /* Nav */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const menuBtn = $('#menu-btn'), menu = $('#menu');
  const setMenu = open => { menuBtn.setAttribute('aria-expanded', String(open)); menu.classList.toggle('open', open); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  /* Models: placeholder names, prices and ids */
  const LEAF = {
    wakaba: 'M6 40 C8 22 22 8 42 6 C40 26 28 40 8 42 Z M8 42 L40 8',
    icho: 'M24 42 L24 26 M24 26 C14 26 6 18 6 10 C12 6 20 8 24 14 C28 8 36 6 42 10 C42 18 34 26 24 26 Z',
    nara: 'M24 44 L24 8 M24 8 C30 10 30 14 27 16 C33 18 33 22 28 24 C34 26 33 31 28 32 C32 35 30 40 24 40 C18 40 16 35 20 32 C15 31 14 26 20 24 C15 22 15 18 21 16 C18 14 18 10 24 8 Z',
    sakura: 'M24 44 L24 34 M24 34 C14 32 8 22 12 10 C18 6 26 6 32 10 C38 20 34 32 24 34 Z M24 34 L22 12',
    katsura: 'M24 44 L24 34 M24 34 C12 34 6 24 8 16 C10 9 17 7 24 12 C31 7 38 9 40 16 C42 24 36 34 24 34 Z',
    buna: 'M24 44 L24 38 M24 38 C16 34 12 24 14 14 C16 8 20 5 24 4 C28 5 32 8 34 14 C36 24 32 34 24 38 Z M24 38 L24 6',
    kaede: 'M24 44 L24 30 M24 30 L10 34 L14 26 L4 20 L14 18 L12 8 L20 14 L24 4 L28 14 L36 8 L34 18 L44 20 L34 26 L38 34 Z'
  };
  const MODELS = [
    { sp: 'wakaba', name: 'Wakaba', jp: '若葉', id: 'wakaba-70b', caps: ['chat'], note: 'Our main chat model. Long memory, quick to the first word.', price: '$0.60 per 1M tokens' },
    { sp: 'icho', name: 'Icho', jp: '銀杏', id: 'icho-embed-v2', caps: ['embed'], note: 'Turns text into vectors for search. Reads up to 8k tokens.', price: '$0.02 per 1M tokens' },
    { sp: 'nara', name: 'Nara', jp: '楢', id: 'nara-code-34b', caps: ['code', 'chat'], note: 'Writes and fixes code. Trained on openly licensed sources.', price: '$0.40 per 1M tokens' },
    { sp: 'sakura', name: 'Sakura', jp: '桜', id: 'sakura-vision-11b', caps: ['vision', 'chat'], note: 'Reads photos, charts and handwriting along with text.', price: '$0.35 per 1M tokens' },
    { sp: 'katsura', name: 'Katsura', jp: '桂', id: 'katsura-voice-1', caps: ['audio'], note: 'Listens and talks back. Starts speaking in under 300 ms.', price: '$0.006 per minute' },
    { sp: 'buna', name: 'Buna', jp: '橅', id: 'buna-rerank-v1', caps: ['embed'], note: 'Sorts search results so the best passage comes first.', price: '$0.05 per 1k searches' },
    { sp: 'kaede', name: 'Kaede', jp: '楓', id: 'kaede-3b', caps: ['chat'], note: 'Small and fast. Good for sorting, tagging and phones.', price: '$0.05 per 1M tokens' }
  ];
  const CAP = { chat: 'Chat', code: 'Code', vision: 'Images', embed: 'Search', audio: 'Speech' };
  const list = $('#cards');
  MODELS.forEach(m => {
    const li = document.createElement('li');
    li.className = 'card'; li.dataset.caps = m.caps.join(' ');
    li.innerHTML = `<div class="card-top"><svg class="leaf" viewBox="0 0 48 48" aria-hidden="true"><path d="${LEAF[m.sp]}" fill="#A9C25A" fill-opacity=".35" stroke="#3F6B2F" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg><span class="jp" lang="ja">${m.jp}</span></div>
      <h3>${m.name}</h3><code>${m.id}</code><p>${m.note}</p>
      <div class="card-foot"><span class="pills">${m.caps.map(c => `<span class="pill">${CAP[c]}</span>`).join('')}</span><span class="price">${m.price}</span></div>`;
    list.appendChild(li);
  });
  const own = document.createElement('li');
  own.className = 'card card-own'; own.dataset.caps = 'chat code vision embed audio';
  own.innerHTML = `<div class="card-top"><svg class="leaf" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 44 V20 M24 20 C24 12 30 8 38 8 C38 16 32 20 24 20 Z M24 28 C24 22 18 18 10 18 C10 25 16 28 24 28 Z" fill="none" stroke="#3F6B2F" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
    <h3>Your own model</h3><code>bring your weights</code><p>Upload a fine-tune or your own model and we serve it the same way, on the same API.</p>
    <div class="card-foot"><a class="price" href="#key">Talk to us about it</a></div>`;
  list.appendChild(own);
  $('#cap').addEventListener('change', e => {
    const v = e.target.value; let n = 0;
    $$('.card:not(.card-own)', list).forEach(li => { const show = v === 'all' || li.dataset.caps.split(' ').includes(v); li.hidden = !show; if (show) n++; });
    $('#count-live').textContent = v === 'all' ? 'Showing all 7' : `Showing ${n} of 7`;
  });

  /* Sample answer, word by word */
  const out = $('#answer-out'), text = out.textContent;
  function play() {
    if (still) { out.textContent = text; return; }
    out.innerHTML = text.split(/(\s+)/).map((t, i) => /\s/.test(t) ? t : `<span class="tok" style="animation-delay:${i * 45}ms">${t}</span>`).join('');
  }
  $('#replay').addEventListener('click', play);
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: .5 });
  io.observe(out);

  /* Copy */
  $$('.copy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#' + b.dataset.copy).innerText); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select and copy'; }
    setTimeout(() => (b.textContent = 'Copy'), 1800);
  }));

  /* Key form */
  $('#keyform').addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email'), err = $('#email-err'), status = $('#form-status');
    if (!email.checkValidity() || !email.value) {
      err.hidden = false; email.setAttribute('aria-invalid', 'true'); email.focus(); status.textContent = ''; return;
    }
    err.hidden = true; email.removeAttribute('aria-invalid');
    status.textContent = `Thanks. In the real product a key would go to ${email.value}.`;
  });
})();
