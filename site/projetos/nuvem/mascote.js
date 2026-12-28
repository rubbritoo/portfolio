/* Mascote da Nuvem de Açúcar: desenho em peças e pose calculada por estado.
   As coordenadas são as do logo original, em um quadro de 1800 x 1800. */
(function () {
  const P = window.PECAS, NS = 'http://www.w3.org/2000/svg';
  const COR = { azul: '#4a8dcb', creme: '#f4ede1', caramelo: '#d59e5a', pessego: '#fde4d2' };
  const CHAO = 1108, PASSADA = 736, TRACO = 13;
  const { clamp, interpolate: mix } = gsap.utils;
  const RAD = Math.PI / 180;

  function el(tag, pai, attrs) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(n);
    return n;
  }
  const forma = (pai, d, fill) => el('path', pai, { d, fill, 'fill-rule': 'evenodd' });
  function gira(x, y, cx, cy, graus) {
    const c = Math.cos(graus * RAD), s = Math.sin(graus * RAD);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  const suave = t => t * t * (3 - 2 * t);
  const faixa = (a, b, v) => clamp(0, 1, (v - a) / (b - a));

  /* Dois desenhos de tênis, os mesmos do logo: um para o calcanhar que chega,
     outro para a ponta que empurra o chão. */
  const FRENTE = { perna: [1013, 996], calcanhar: [1000, 1106], ponta: [1172, 1030], plano: 24 };
  const TRAS = { perna: [771, 955], ponta: [806, 1110] };
  const PUXA = [0, 0, 20, 62, 118];       // o pedaço que sobra fica junto da mão
  const SOLA = 178, X0 = 905;

  /* Pose de um pé para a fase f (0 a 1), em coordenadas relativas ao corpo parado.
     Até 0,5 o pé está no chão e recua na mesma medida em que o corpo avança. */
  function pe(f) {
    const cal = 100 - PASSADA * f;             // posição do calcanhar no chão
    if (f < 0.5) {
      if (f < 0.41) {
        const chega = suave(faixa(0, 0.09, f)), sobe = suave(faixa(0.3, 0.41, f));
        let giro = FRENTE.plano * chega, dx = X0 + cal - FRENTE.calcanhar[0], dy = -7 * chega;
        let perna = gira(...FRENTE.perna, ...FRENTE.calcanhar, giro).map((v, i) => v + (i ? dy : dx));
        let pivo = [FRENTE.calcanhar[0] + dx, CHAO], extra = 0;
        if (sobe > 0) {
          extra = sobe * 26; pivo = [FRENTE.calcanhar[0] + dx + SOLA - 14, CHAO];
          perna = gira(...perna, ...pivo, extra);
        }
        return { arte: 'frente', perna, carga: chega, x: pivo[0],
          tf: `rotate(${extra} ${pivo}) translate(${dx} ${dy}) rotate(${giro} ${FRENTE.calcanhar})` };
      }
      const r = -20 * (1 - suave(faixa(0.41, 0.5, f))), dx = X0 + cal + 175 - TRAS.ponta[0];
      const perna = gira(...TRAS.perna, ...TRAS.ponta, r); perna[0] += dx; perna[1] += r * 0.9;
      return { arte: 'tras', perna, carga: 1 - faixa(0.42, 0.5, f), x: TRAS.ponta[0] + dx,
        tf: `translate(${dx} ${r * 0.9}) rotate(${r} ${TRAS.ponta})` };
    }
    const u = (f - 0.5) * 2, k = suave(u);
    const x = mix(TRAS.perna[0], FRENTE.perna[0], k);
    const y = mix(TRAS.perna[1], FRENTE.perna[1], k) - 46 * Math.sin(Math.PI * u);
    if (u < 0.36) {
      const r = 16 * Math.sin(Math.PI * u / 0.72);
      return { arte: 'tras', perna: [x, y], carga: 0, x,
        tf: `translate(${x - TRAS.perna[0]} ${y - TRAS.perna[1]}) rotate(${r} ${TRAS.perna})` };
    }
    const r = 58 * (1 - suave(faixa(0.36, 1, u)));
    return { arte: 'frente', perna: [x, y], carga: 0, x,
      tf: `translate(${x - FRENTE.perna[0]} ${y - FRENTE.perna[1]}) rotate(${r} ${FRENTE.perna})` };
  }

  function Mascote(pai) {
    const raiz = el('g', pai);
    const perna = (grupo) => {
      const g = el('g', grupo);
      const arte = {};
      const tenis = (nome) => { const t = el('g', g); forma(t, P[nome][0], COR.azul); forma(t, P[nome][1], COR.creme); return t; };
      arte.tras = tenis('tenisTras');
      const fora = el('path', g, { fill: 'none', stroke: COR.azul, 'stroke-width': 58 + TRACO * 2, 'stroke-linecap': 'round' });
      const capa = el('path', g, { fill: 'none', stroke: COR.creme, 'stroke-width': 58, 'stroke-linecap': 'round' });
      arte.frente = tenis('tenisFrente');
      return { arte, fora, capa };
    };
    const corpoTudo = el('g', raiz);
    const gLonge = el('g', raiz); raiz.insertBefore(gLonge, corpoTudo);
    const longe = perna(gLonge);
    forma(corpoTudo, P.corpo[0], COR.azul); forma(corpoTudo, P.corpo[1], COR.creme);
    const gPerto = el('g', raiz), perto = perna(gPerto);
    const frente = el('g', raiz);
    const olhos = ['olhoE', 'olhoD'].map((n, i) => {
      const g = el('g', frente); forma(g, P[n], '#000');
      const b = el('ellipse', g, { cx: P.brilho[i][0], cy: P.brilho[i][1], rx: 7, ry: 9, fill: COR.creme });
      return { g, b, cx: i ? 1024 : 856 };
    });
    const boca = forma(frente, P.boca, '#000');
    const aberta = el('ellipse', frente, { cx: 944, cy: 640, rx: 30, ry: 34, fill: '#000' });
    const bracoFundo = el('path', frente, { fill: COR.creme });
    const linha = { fill: 'none', stroke: COR.azul, 'stroke-width': TRACO + 1, 'stroke-linecap': 'round' };
    const cima = el('path', frente, linha), baixo = el('path', frente, linha);
    const gMao = el('g', frente), gCookie = el('g', gMao);
    const estados = P.cookie.map(c => cookie(gCookie, c));
    forma(gMao, P.mao[0], COR.azul); forma(gMao, P.mao[1], COR.creme);

    function cookie(paiC, c) {
      const g = el('g', paiC); forma(g, c[0], COR.azul); forma(g, c[1], COR.caramelo); forma(g, c[2], '#000'); return g;
    }
    function desenhaPerna(L, p, quadril, by) {
      const q = [quadril, 868 + by], f = p.perna;
      const dx = f[0] - q[0], dy = f[1] - q[1], d = Math.hypot(dx, dy) || 1;
      const dobra = 0.7 * Math.sqrt(Math.max(0, 135 * 135 - d * d));
      const c = [(q[0] + f[0]) / 2 + dy / d * dobra, (q[1] + f[1]) / 2 - dx / d * dobra];
      L.fora.setAttribute('d', `M${q}Q${c} ${f}`);
      L.capa.setAttribute('d', `M${q[0]} ${q[1] - 34}L${q}Q${c} ${f}`);
      for (const n in L.arte) L.arte[n].style.display = n === p.arte ? '' : 'none';
      L.arte[p.arte].setAttribute('transform', p.tf);
      return { q, c, f };
    }

    /* e: passos (ciclos), x, y, amassa, braco 0-1, giroCookie, cookie (0 a 4, 5 = nenhum),
       abre 0-1, humor 0-1, pisca 0-1, olhar px, solo(x) => quanto o chão cede */
    this.raiz = raiz;
    this.novoCookie = (paiC) => cookie(paiC, P.cookie[0]);
    this.pose = function (e) {
      const f = ((e.passos % 1) + 1) % 1;
      const a = pe((f + 0.5) % 1), b = pe(f);
      const solo = e.solo || (() => 0), wx = e.x || 0;
      const sa = solo(a.x + wx, a.carga), sb = solo(b.x + wx, b.carga);
      const desce = (p, s) => { p.perna = [p.perna[0], p.perna[1] + s]; p.tf = `translate(0 ${s}) ` + p.tf; };
      desce(a, sa); desce(b, sb);
      const onda = (1 - Math.cos(4 * Math.PI * f)) / 2;
      const by = -15 * onda + (sa * a.carga + sb * b.carga) / Math.max(1, a.carga + b.carga) + (e.agacha || 0);
      const quad = p => 910 + 66 * clamp(-1, 1, (p.perna[0] - 900) / 118);
      const ea = desenhaPerna(perto, a, quad(a), by), eb = desenhaPerna(longe, b, quad(b), by);
      const balanco = 1.6 * Math.sin(2 * Math.PI * f), am = e.amassa || 0;
      const tCorpo = `translate(0 ${by}) rotate(${balanco} 905 870) translate(905 870) scale(${1 + am * 0.6} ${1 - am}) translate(-905 -870)`;
      corpoTudo.setAttribute('transform', tCorpo); frente.setAttribute('transform', tCorpo);
      const q = clamp(0.06, 1, 1 - (e.pisca || 0)), ol = e.olhar || 0;
      olhos.forEach(o => {
        o.g.setAttribute('transform', `translate(${o.cx + ol} 557) scale(1 ${q}) translate(${-o.cx} -557)`);
        o.b.setAttribute('cx', (o.cx === 856 ? 873 : 1039) + ol * 0.5);
      });
      const ab = e.abre || 0, h = e.humor === undefined ? 1 : e.humor;
      boca.style.display = ab > 0.15 ? 'none' : ''; aberta.style.display = ab > 0.15 ? '' : 'none';
      aberta.setAttribute('ry', 8 + 30 * ab);
      boca.setAttribute('transform', `translate(944 640) scale(${0.72 + 0.28 * h} ${0.3 + 0.7 * h}) translate(-944 -640)`);
      const n = Math.round(e.cookie === undefined ? 1 : e.cookie);
      const br = e.braco || 0, bal = 2.2 * Math.sin(4 * Math.PI * f);
      const mx = -78 * br, my = -46 * br + bal * 3;
      gMao.setAttribute('transform', `translate(${mx} ${my}) rotate(${-8 * br + bal} 1045 815)`);
      gCookie.setAttribute('transform', `translate(${-(PUXA[n] || 0) * Math.abs(e.giroCookie || 0) / 95} 0) rotate(${e.giroCookie || 0} 1167 760)`);
      const s1 = [817, 736], f1 = [998 + mx, 793 + my], c1 = [882 + mx * 0.6, 798 + my * 0.5];
      const s2 = [792, 820], f2 = [1012 + mx, 877 + my], c2 = [890 + mx * 0.5, 888 + my * 0.6];
      cima.setAttribute('d', `M${s1}Q${c1} ${f1}`); baixo.setAttribute('d', `M${s2}Q${c2} ${f2}`);
      bracoFundo.setAttribute('d', `M${s1}Q${c1} ${f1}L${f2}Q${c2} ${s2}Z`);
      estados.forEach((g, i) => { g.style.display = i === n ? '' : 'none'; });
      raiz.setAttribute('transform', `translate(${wx} ${e.y || 0})`);
      return { perto: { ...ea, pe: a }, longe: { ...eb, pe: b } };
    };
  }

  window.Nuvem = { Mascote, el, forma, COR, CHAO, PASSADA, pe, suave, faixa };
})();
