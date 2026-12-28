/* Página da Nuvem de Açúcar: a rolagem move um único estado (S) e a cena é desenhada a partir dele. */
(function () {
  const { Mascote, el, forma, COR, CHAO, PASSADA, pe, suave, faixa } = window.Nuvem;
  const P = window.PECAS, { clamp, interpolate: mix } = gsap.utils;
  gsap.registerPlugin(ScrollTrigger);
  const raiz = document.documentElement, cena = document.getElementById('cena');
  const CICLOS = 11, DIST = CICLOS * PASSADA, CENTRO = 905;

  /* ---------- montagem da cena ---------- */
  const defs = el('defs', cena);
  const clip = el('path', el('clipPath', defs, { id: 'recorte-ceu' }), {});
  const mundo = el('g', cena);
  const ceu = el('g', mundo, { 'clip-path': 'url(#recorte-ceu)' });
  const azul = el('rect', ceu, { fill: COR.azul });
  const longe = [[0.1, -40, 0.42], [0.42, -330, 0.3], [0.68, 60, 0.36], [0.95, -260, 0.46]].map(([t, y, k]) => {
    const g = el('g', ceu); forma(g, P.corpo[1], '#6fa5d7'); return { g, t, y, k };
  });
  const chao = el('path', mundo, { fill: COR.creme, stroke: COR.azul, 'stroke-width': 14, 'stroke-linejoin': 'round' });
  const gLetras = el('g', mundo);
  const CAIXA = { n: [413, 637, 1302, -14], u: [645, 812, 1274, 0], v: [815, 977, 1274, 0], e: [979, 1140, 1276, 0], m: [1143, 1374, 1292, 10] };
  const letras = P.letras.map((l, i) => {
    const g = el('g', gLetras, { class: 'letra' }); forma(g, l.d, COR.azul); forma(g, l.b, COR.pessego);
    const b = i < 5 ? CAIXA[l.n] : null, L = { g, v: 0, p: 0, alvo: 0, caixa: b };
    g.addEventListener('click', () => { L.v += 26; acorda(); });
    return L;
  });
  const selo = el('g', gLetras); forma(selo, P.de[0], COR.caramelo); forma(selo, P.de[1], COR.creme);
  const nuvem = new Mascote(mundo);
  const rolando = nuvem.novoCookie(mundo);
  const farelos = [];
  for (let i = 0; i < 30; i++) {
    const r = 9 + (i * 7 % 11);
    farelos.push({ n: el('path', mundo, { fill: i % 6 === 5 ? '#000' : COR.caramelo, d: `M${-r} ${-r * .4}L${r * .3} ${-r}L${r} ${r * .2}L${-r * .2} ${r}Z` }),
      m: Math.floor(i / 6), vx: -190 + (i % 6) * 76, vy: -170 - (i * 53 % 130), g: i * 71 });
  }
  requestAnimationFrame(() => letras.slice(5).forEach(L => { // segunda linha: eixo na base de cada letra
    const b = L.g.getBBox(); L.caixa2 = [b.x + b.width / 2, b.y + b.height];
  }));

  const S = { passos: 0, y: 0, amassa: 0, cam: 0, zoom: 1, tapete: 0, fim: 0, braco: 0, giro: 0, cookie: 1, abre: 0, humor: 1,
    olhar: 0, rola: 0, pega: 0, m0: 0, m1: 0, m2: 0, m3: 0, m4: 0 };
  let W = 0, H = 0, V = null;

  /* ---------- câmera ---------- */
  function mede() {
    W = cena.clientWidth; H = cena.clientHeight;
    const parada = raiz.classList.contains('parada'), retrato = !parada && (W <= 760 || W <= H);
    let logo, anda;
    if (parada) { const s = Math.min(W / 1050, H / 1260); logo = { s, cx: W / 2, cy: H / 2 + s * 205 }; anda = logo; }
    else if (retrato) {
      const base = f => f.offsetTop + f.offsetHeight, textos = [...document.querySelectorAll('.fala')];
      const topo = base(textos[0]) + 14, livre = H - topo - 20, s = Math.min(W * 0.9 / 1020, livre / 1240);
      logo = { s, cx: W / 2, cy: topo + 825 * s + (livre - 1240 * s) / 2 };
      const sa = Math.min(W * 0.74 / 800, (H * 0.87 - Math.max(...textos.slice(1, 4).map(base)) - 16) / 1010); anda = { s: sa, cx: W * 0.5, cy: H * 0.87 };
    } else {
      const s = Math.min((H - 100) / 1240, W * 0.5 / 1030);
      logo = { s, cx: W * 0.69, cy: 70 + (H - 90 - 1240 * s) / 2 + 825 * s };
      const sa = Math.min(H * 0.62 / 860, W * 0.44 / 800); anda = { s: sa, cx: W * 0.69, cy: H * 0.82 };
    }
    const smin = Math.min(logo.s, anda.s);
    V = { retrato, logo, anda, a: CENTRO + (W - logo.cx) / smin + 160, b: DIST + CENTRO - logo.cx / smin - 160 };
    if (V.b < V.a + 900) V.b = V.a + 900;
    // borda do céu em gomos, como o contorno da nuvem
    let d = `M${V.a} -4000`; const passo = 330;
    for (let y = -4000; y < 3200; y += passo) d += `A${passo * .56} ${passo * .56} 0 0 0 ${V.a} ${y + passo}`;
    d += `L${V.b} 3290`;
    for (let y = 3290; y > -3900; y -= passo) d += `A${passo * .56} ${passo * .56} 0 0 0 ${V.b} ${y - passo}`;
    clip.setAttribute('d', d + 'Z');
    for (const [k, v] of Object.entries({ x: V.a - 400, y: -4000, width: V.b - V.a + 800, height: 8000 })) azul.setAttribute(k, v);
  }

  /* ---------- desenho ---------- */
  function solo(x, carga) {
    const off = S.passos > CICLOS / 2 ? DIST : 0;
    for (const L of letras) if (L.caixa) {
      const [a, b, , top] = L.caixa;
      if (x > a + off - 6 && x < b + off + 4) return top + L.p * 24 * Math.min(1, carga * 2);
    }
    return 0;
  }
  function desenha() {
    if (!V) return;
    const wx = S.passos * PASSADA, olho = Math.max(0, wx), k = S.cam; // na chegada a câmera espera por ela
    const s = mix(V.logo.s, V.anda.s, k) * S.zoom, cx = mix(V.logo.cx, V.anda.cx, k), cy = mix(V.logo.cy, V.anda.cy, k);
    mundo.setAttribute('transform', `translate(${cx} ${cy}) scale(${s}) translate(${-(CENTRO + olho)} ${-CHAO})`);
    const esq = CENTRO + olho - cx / s, dir = CENTRO + olho + (W - cx) / s;
    gLetras.setAttribute('transform', `translate(${S.passos > CICLOS / 2 ? DIST : 0} 0)`);
    // o chão chega até o pé dela e, no fim, sai pela esquerda
    const x0 = Math.max(mix(Math.max(dir + 80, 1420), 1420, S.tapete), Math.min(esq - 200, wx));
    const x1 = mix(DIST + 380, Math.min(esq - 80, DIST + 380), S.fim), fundo = CHAO + (H - cy) / s + 200;
    chao.style.display = S.tapete > 0 && x1 > x0 && x1 > esq - 20 ? '' : 'none';
    chao.setAttribute('d', `M${x0} ${fundo}V${CHAO + 68}Q${x0} ${CHAO + 7} ${x0 + 62} ${CHAO + 7}H${x1 - 62}Q${x1} ${CHAO + 7} ${x1} ${CHAO + 68}V${fundo}Z`);
    ceu.style.display = dir > V.a - 250 && esq < V.b + 250 ? '' : 'none';
    longe.forEach(n => {
      const base = mix(V.a, V.b, n.t), x = base + (wx + CENTRO - base) * 0.35;
      n.g.setAttribute('transform', `translate(${x} ${V.retrato ? Math.max(n.y + 330, 210) : n.y + 330}) scale(${n.k}) translate(-905 -600)`);
    });
    // peso de cada pé sobre as letras
    const off = S.passos > CICLOS / 2 ? DIST : 0, f = ((S.passos % 1) + 1) % 1;
    const pes = S.y < -4 ? [] : [pe(f), pe((f + 0.5) % 1)];
    for (const L of letras) {
      if (L.caixa) {
        const [a, b] = L.caixa; L.alvo = 0;
        for (const q of pes) { const x = q.x + wx - off; if (x > a - 6 && x < b + 4) L.alvo = Math.max(L.alvo, q.carga); }
      }
      const c = L.caixa ? [(L.caixa[0] + L.caixa[1]) / 2, L.caixa[2]] : L.caixa2;
      if (c) L.g.setAttribute('transform', `translate(${c}) scale(${1 + L.p * 0.055} ${1 - L.p * 0.135}) translate(${-c[0]} ${-c[1]})`);
    }
    const w = (S.passos * 0.55 % 1 + 1) % 1, pisca = 1 - Math.abs(clamp(0.86, 0.94, w) - 0.9) / 0.04;
    nuvem.pose({ passos: S.passos, x: wx, y: S.y, amassa: S.amassa, braco: S.braco, giroCookie: S.giro, cookie: S.cookie,
      abre: S.abre, humor: S.humor, olhar: S.olhar, pisca, solo: S.y < -4 ? null : solo });
    // cookie novo: rola no chão e salta para a mão
    const vis = S.rola > 0 && S.pega < 1; rolando.style.display = vis ? '' : 'none';
    if (vis) {
      const rx = mix(dir - wx + 200, 1360, S.rola), px = mix(rx, 1167, S.pega);
      const py = mix(CHAO - 149, 760, S.pega) - 230 * Math.sin(Math.PI * S.pega);
      const g = (px - 1167) / 149 * 180 / Math.PI * (1 - S.pega);
      rolando.setAttribute('transform', `translate(${px + wx - 1167} ${py - 760}) rotate(${g} 1167 760)`);
    }
    farelos.forEach(q => {
      const t = S['m' + q.m], on = t > 0 && t < 1; q.n.style.display = on ? '' : 'none';
      if (on) q.n.setAttribute('transform', `translate(${1010 + wx + q.vx * t} ${Math.min(CHAO - 4, 655 + q.vy * t + 900 * t * t)}) rotate(${q.g + 300 * t}) scale(${1 - t * t * .5})`);
    });
  }

  /* ---------- mola das letras: só roda enquanto algo se mexe ---------- */
  let ativo = false;
  function quadro(_, dt) {
    const h = Math.min(dt, 34) / 1000; let vivo = false;
    for (const L of letras) {
      for (let i = 0; i < 2; i++) { L.v += ((L.alvo - L.p) * 520 - L.v * 17) * h / 2; L.p += L.v * h / 2; }
      if (Math.abs(L.v) > 0.004 || Math.abs(L.alvo - L.p) > 0.002) vivo = true; else { L.p = L.alvo; L.v = 0; }
    }
    desenha();
    if (!vivo) { ativo = false; gsap.ticker.remove(quadro); }
  }
  function acorda() { if (raiz.classList.contains('parada')) return; if (!ativo) { ativo = true; gsap.ticker.add(quadro); } }

  /* ---------- roteiro da rolagem ---------- */
  function roteiro() {
    const t = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: acorda });
    const fala = (n, a, b) => {
      const q = `[data-fala="${n}"]`;
      if (n) t.fromTo(q, { opacity: 0 }, { opacity: 1, duration: 0.3 }, a);
      if (b) t.to(q, { opacity: 0, duration: 0.3 }, b);
    };
    // 1. sai do logo
    fala(0, 0, 0.1);
    t.fromTo(S, { passos: 0 }, { passos: 5, duration: 5, immediateRender: false }, 0)
      .to(S, { tapete: 1, duration: 0.45, ease: 'power2.out' }, 0.02)
      .to(S, { cam: 1, duration: 1.4, ease: 'sine.inOut' }, 0.1);
    fala(1, 3.2, 4.8);
    // 2. quatro mordidas
    t.to(S, { zoom: 1.2, duration: 0.6, ease: 'sine.inOut' }, 5);
    fala(2, 5.1, 9.2);
    for (let i = 0; i < 4; i++) mordida(5.3 + i, i, i === 3 ? 5 : i + 2, i < 3 ? 0.35 : 0);
    t.set(S, { giro: 0 }, 9.4).to(S, { zoom: 1, duration: 0.6, ease: 'sine.inOut' }, 9.2)
      .to(S, { humor: 0, duration: 0.3 }, 9.3);
    // 3. outro cookie
    t.to(S, { passos: 7, duration: 2 }, 9.7).to(S, { olhar: 12, duration: 0.4 }, 10.4);
    fala(3, 9.9, 13.5);
    t.to(S, { rola: 1, duration: 1.5, ease: 'power1.out' }, 10.5)
      .to(S, { pega: 1, duration: 0.5 }, 12).to(S, { humor: 1, duration: 0.2 }, 12.2)
      .set(S, { cookie: 0 }, 12.5).to(S, { olhar: 0, duration: 0.3 }, 12.5);
    mordida(12.65, 4, 1, 0); t.to(S, { giro: 0, duration: 0.4, ease: 'sine.inOut' }, 13.2);
    // 4. volta para o logo
    t.to(S, { passos: 11, duration: 4 }, 13.6)
      .to(S, { cam: 0, duration: 1.4, ease: 'sine.inOut' }, 16)
      .to(S, { fim: 1, duration: 1, ease: 'power1.in' }, 16.5);
    fala(4, 17, 0);
    t.to({}, { duration: 1.4 }, 17.6);
    return t;

    function mordida(em, i, vira, volta) {
      t.to(S, { braco: 1, giro: -95, duration: 0.3, ease: 'sine.inOut' }, em)
        .to(S, { abre: 1, duration: 0.15 }, em + 0.15)
        .set(S, { cookie: vira }, em + 0.36)
        .to(S, { abre: 0, duration: 0.06 }, em + 0.34)
        .fromTo(S, { ['m' + i]: 0 }, { ['m' + i]: 1, duration: 0.6, immediateRender: false }, em + 0.36)
        .to(S, { braco: volta, duration: 0.3, ease: 'sine.inOut' }, em + 0.5);
    }
  }

  /* chegada: cai sobre o "n" e o "u" e dá meio passo até a pose do logo */
  function chegada() {
    const t = gsap.timeline({ onUpdate: acorda, delay: 0.25 });
    t.fromTo(S, { passos: -0.5, y: -1500 }, { y: 0, duration: 0.55, ease: 'power2.in' })
      .add(() => { letras[0].v = 16; letras[1].v = 16; letras[2].v = 7; })
      .fromTo(S, { amassa: 0.2 }, { amassa: 0, duration: 0.7, ease: 'elastic.out(1,.45)', immediateRender: false })
      .to(S, { passos: 0, duration: 0.75, ease: 'sine.inOut' }, '-=.15');
    return t;
  }

  /* ---------- por dentro do passo ---------- */
  function esteira() {
    const svg = document.getElementById('esteira'); svg.setAttribute('viewBox', '400 240 1100 1000');
    const solo = el('g', svg);
    el('path', solo, { d: 'M300 1115H1600', stroke: '#000', 'stroke-width': 6, fill: 'none' });
    const marcas = el('path', solo, { stroke: '#000', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' });
    const m = new Mascote(svg), ossos = el('g', svg);
    let tr = ''; for (let i = 0; i <= 80; i++) { const q = pe(i / 80 % 1).perna; tr += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
    const trilha = el('path', ossos, { d: tr + 'Z', fill: 'none', stroke: '#000', 'stroke-width': 4, 'stroke-dasharray': '2 12', 'stroke-linecap': 'round' });
    const osso = () => ({ l: el('path', ossos, { fill: 'none', stroke: '#000', 'stroke-width': 6, 'stroke-linejoin': 'round' }),
      p: [0, 1, 2].map(() => el('circle', ossos, { r: 12, fill: '#fff', stroke: '#000', 'stroke-width': 6 })) });
    const A = osso(), B = osso();
    const chk = document.getElementById('articulacoes'), rit = document.getElementById('ritmo'), val = document.getElementById('ritmo-valor'), bt = document.getElementById('parar');
    let fase = 0, andando = false, naTela = false, querAndar = !raiz.classList.contains('parada');
    function pinta() {
      const r = m.pose({ passos: fase, x: 0, cookie: 1 });
      [[A, r.perto], [B, r.longe]].forEach(([o, j]) => {
        const meio = [0, 1].map(i => (j.q[i] + 2 * j.c[i] + j.f[i]) / 4), pts = [j.q, meio, j.f];
        o.l.setAttribute('d', 'M' + pts.join('L')); o.p.forEach((c, i) => { c.setAttribute('cx', pts[i][0]); c.setAttribute('cy', pts[i][1]); });
      });
      const off = (fase * PASSADA) % (PASSADA / 4); let d = '';
      for (let x = 300 - off; x < 1700; x += PASSADA / 4) d += `M${x} 1136V1160`;
      marcas.setAttribute('d', d);
    }
    const anda = (_, dt) => { fase += rit.value / 2 / 60 * Math.min(dt, 50) / 1000; pinta(); };
    function acerta() {
      const deve = querAndar && naTela;
      if (deve !== andando) { andando = deve; gsap.ticker[deve ? 'add' : 'remove'](anda); }
      bt.textContent = querAndar ? 'Parar a caminhada' : 'Retomar a caminhada';
    }
    chk.addEventListener('change', () => { ossos.style.display = chk.checked ? '' : 'none'; });
    ossos.style.display = chk.checked ? '' : 'none';
    const texto = () => { val.textContent = rit.value + ' passos por minuto'; rit.setAttribute('aria-valuetext', val.textContent); };
    rit.addEventListener('input', texto); texto();
    bt.addEventListener('click', () => { querAndar = !querAndar; acerta(); });
    document.getElementById('controles').addEventListener('submit', e => e.preventDefault());
    new IntersectionObserver(e => { naTela = e[0].isIntersecting; acerta(); }).observe(svg);
    fase = 0.12; pinta(); acerta();
  }

  /* ---------- início ---------- */
  const PARADO = { ...S };
  const mm = gsap.matchMedia();
  mm.add({ anda: '(prefers-reduced-motion: no-preference)', parada: '(prefers-reduced-motion: reduce)' }, ctx => {
    const reduz = ctx.conditions.parada;
    raiz.classList.toggle('parada', reduz); raiz.classList.toggle('anda', !reduz);
    Object.assign(S, PARADO); mede(); desenha();
    let soltar = () => {};
    if (!reduz) {
      let intro = window.scrollY < 10 && !location.hash ? chegada() : null;
      if (intro) { S.passos = -0.5; S.y = -1500; desenha(); }
      const t = roteiro();
      const st = ScrollTrigger.create({ trigger: '#historia', start: 'top top', end: 'bottom bottom', animation: t, scrub: 0.5,
        onUpdate: () => { if (intro) { intro.progress(1).kill(); intro = null; Object.assign(S, { y: 0, amassa: 0 }); t.invalidate(); t.render(t.time(), false, true); } } });
      soltar = () => { st.kill(); intro && intro.kill(); };
      window.nuvem = { roteiro: t, quadro };
    }
    const ajusta = () => { mede(); desenha(); };
    window.addEventListener('resize', ajusta);
    document.fonts.ready.then(ajusta);
    return () => { window.removeEventListener('resize', ajusta); soltar(); };
  });
  esteira();
})();
