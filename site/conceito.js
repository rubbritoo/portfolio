// Abertura: os painéis nascem no centro e correm para os dois lados. Com a rolagem, os mesmos
// painéis se encaixam e viram a parede de fundo.
(function () {
  // ---------- peças da parede ----------
  const PECAS = [
    'adornie-0099', 'archflow-0023', 'domo-0039', 'olimpo-01', 'archflow-0005', 'softwell-004',
    'kohler-0177', 'archflow-0012', 'euromax-01', 'villahaus-0063', 'archflow-0045',
    'kohler-03', 'archflow-0010', 'softwell-0319', 'domo-0042', 'euromax-07', 'maker5-03',
    'compuwise-0103', 'livemax-0116-p01', 'denfa-0122',
  ];

  // ---------- elementos e estado ----------
  const palco = document.querySelector('.palco');
  const tela = palco.querySelector('canvas');
  const espaco = document.querySelector('.espaco');

  const frase = palco.querySelector('.frase');
  const botaoPausa = palco.querySelector('.pausa');
  const gl = tela.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });

  // celular e tablet: o desfoque é feito na própria placa de vídeo, em tamanho pequeno; o
  // filtro do CSS trava o Safari
  const aparelhoDeToque = matchMedia('(max-width:760px),(pointer:coarse)').matches;

  // guarda o último valor escrito: só mexe na página quando ele muda
  const ultimoValor = {};

  function aplicaSeMudou(elemento, propriedade, valor) {
    if (ultimoValor[propriedade] === valor) {
      return;
    }

    ultimoValor[propriedade] = valor;
    if (propriedade[0] === '-') {
      elemento.style.setProperty(propriedade, valor);
    } else {
      elemento.style[propriedade.split('.').pop()] = valor;
    }
  }

  if (!gl) {
    document.documentElement.classList.add('sem-gl');
    return;
  }

  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const TOTAL = PECAS.length;
  const POR_LADO = TOTAL / 2;
  let largura;
  let altura;
  let densidade;
  let fluxo = 0;
  let deriva = 0;
  let quadroAnterior = 0;
  let emMovimento = !semMovimento;
  let inicioEntrada = 0;
  let entrada = semMovimento || window.DIRETO ? 1 : 0;
  let opacidadeTitulo = entrada;
  let pedido = 0;
  let visivel = true;
  let imagensProntas = 0;
  let resolucao = 0;

  // posição e altura por casa, em fração da largura, medidas no vídeo de referência
  const POSICOES = [0, 0, 0.038, 0.0904, 0.158, 0.240, 0.3356, 0.435, 0.535, 0.635, 0.735, 0.835];

  const ALTURAS = [
    0.026, 0.034, 0.046, 0.0676, 0.110, 0.172, 0.258, 0.363, 0.49, 0.64, 0.80, 0.98,
  ];

  // ---------- contas de apoio ----------
  function limita(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }

  function suave(x) {
    return x * x * x * (x * (6 * x - 15) + 10);
  }

  function mistura(a, b, quanto) {
    return a + (b - a) * quanto;
  }

  // lê uma tabela de pontos em qualquer posição, com curva suave entre eles (Catmull-Rom)
  function interpola(tabela, posicao) {
    posicao = Math.max(0, Math.min(tabela.length - 1.001, posicao));
    const i = Math.floor(posicao);
    const fracao = posicao - i;
    const p0 = tabela[Math.max(0, i - 1)];
    const p1 = tabela[i];
    const p2 = tabela[i + 1];
    const p3 = tabela[Math.min(tabela.length - 1, i + 2)];

    return Math.max(
      0,
      p1
        + 0.5 * fracao * (p2 - p0 + fracao * (2 * p0 - 5 * p1 + 4 * p2 - p3 + fracao * (3 * (p1 - p2) + p3 - p0)))
    );
  }

  // ---------- WebGL: cada peça é um retângulo que se curva e recebe a imagem ----------
  // uT = painel (x, largura, altura, largura da casa); uG = curvatura e lado; uP = card (centro x,
  // centro y, largura, altura); uM = quanto já encaixou na parede e ângulo; uV = tamanho da tela
  const SHADER_FORMA = `#version 300 es
    in vec2 a;
    uniform vec4 uT;
    uniform vec2 uG;
    uniform vec4 uP;
    uniform vec3 uM;
    uniform vec2 uV;
    out vec2 v;

    void main() {
      float s = a.x, d = uG.y > 0. ? s : 1. - s;
      float h = uT.z * (1. + uG.x * pow(d * uT.y / uT.w, 1.25));
      vec2 painel = vec2(uG.y * (uT.x + d * uT.y), (a.y - .5) * h);

      vec2 r = (a - .5) * uP.zw;
      float c = cos(uM.y), k = sin(uM.y);
      vec2 card = uP.xy + vec2(r.x * c - r.y * k, r.x * k + r.y * c);

      vec2 p = mix(painel, card, uM.x);
      v = a;
      gl_Position = vec4(p.x * 2. / uV.x, -p.y * 2. / uV.y, 0, 1);
    }`;

  // uI = imagem; uS = tamanho da peça; uC = corte da imagem; uR = raio do canto; uO = opacidade
  const SHADER_COR = `#version 300 es
    precision highp float;
    in vec2 v;
    uniform sampler2D uI;
    uniform vec2 uS;
    uniform vec2 uC;
    uniform float uR, uO;
    out vec4 o;

    void main() {
      vec2 q = abs((v - .5) * uS) - uS * .5 + uR;
      float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uR;
      float f = max(fwidth(d), .0001);
      float m = clamp(.5 - d / f, 0., 1.) * uO;
      vec3 c = texture(uI, (v - .5) * uC + .5).rgb;
      o = vec4(c * m, m);
    }`;

  function compila(tipo, codigo) {
    const shader = gl.createShader(tipo);
    gl.shaderSource(shader, codigo);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
    }

    return shader;
  }

  const programa = gl.createProgram();
  gl.attachShader(programa, compila(gl.VERTEX_SHADER, SHADER_FORMA));
  gl.attachShader(programa, compila(gl.FRAGMENT_SHADER, SHADER_COR));
  gl.linkProgram(programa);
  gl.useProgram(programa);
  const uniformes = {};

  ['uT', 'uG', 'uP', 'uM', 'uV', 'uS', 'uC', 'uR', 'uO'].forEach(function (nome) {
    uniformes[nome] = gl.getUniformLocation(programa, nome);
  });

  const malha = [];
  const FAIXAS = 24;

  for (let i = 0; i <= FAIXAS; i++) {
    malha.push(i / FAIXAS, 0, i / FAIXAS, 1);
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(malha), gl.STATIC_DRAW);
  const atributoA = gl.getAttribLocation(programa, 'a');
  gl.enableVertexAttribArray(atributoA);
  gl.vertexAttribPointer(atributoA, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const anisotropia = gl.getExtension('EXT_texture_filter_anisotropic');

  const texturas = PECAS.map(function (nome) {
    const textura = gl.createTexture();
    const imagem = new Image();

    imagem.onload = imagem.onerror = function () {
      if (imagem.naturalWidth) {
        gl.bindTexture(gl.TEXTURE_2D, textura);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagem);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (anisotropia) {
          gl.texParameterf(gl.TEXTURE_2D, anisotropia.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        }
      }

      imagensProntas++;
      pedeQuadro();
    };

    imagem.src = (document.documentElement.lang === 'en' ? '../' : '') + 'arte/banner/'
      + (innerWidth < 761 ? 'm/' : '') + nome + '.webp';

    return textura;
  });

  // desfoque em duas passadas, só no celular
  const BORRAO_FORMA = `#version 300 es
    in vec2 a;
    out vec2 v;

    void main() {
      v = a;
      gl_Position = vec4(a * 2. - 1., 0, 1);
    }`;

  const BORRAO_COR = `#version 300 es
    precision highp float;
    in vec2 v;
    uniform sampler2D uI;
    uniform vec2 uD;
    out vec4 o;

    void main() {
      vec4 s = vec4(0);
      float t = 0.;
      for (int i = -8; i <= 8; i++) {
        float f = float(i), w = exp(-.0488 * f * f);
        s += texture(uI, v + uD * f) * w;
        t += w;
      }
      o = s / t;
    }`;

  let programaBorrao = null;
  const uniformesBorrao = {};
  let alvosBorrao = {};

  function preparaBorrao() {
    programaBorrao = gl.createProgram();

    gl.attachShader(programaBorrao, compila(gl.VERTEX_SHADER, BORRAO_FORMA));
    gl.attachShader(programaBorrao, compila(gl.FRAGMENT_SHADER, BORRAO_COR));

    gl.bindAttribLocation(programaBorrao, atributoA, 'a');
    gl.linkProgram(programaBorrao);
    uniformesBorrao.imagem = gl.getUniformLocation(programaBorrao, 'uI');
    uniformesBorrao.direcao = gl.getUniformLocation(programaBorrao, 'uD');
  }

  function alvoBorrao(escala) {
    if (alvosBorrao[escala]) {
      return alvosBorrao[escala];
    }

    const larguraAlvo = Math.max(1, Math.round(largura * escala));
    const alturaAlvo = Math.max(1, Math.round(altura * escala));

    return alvosBorrao[escala] = {
      largura: larguraAlvo,
      altura: alturaAlvo,
      memorias: [0, 1].map(function () {
        const textura = gl.createTexture();
        const memoria = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, textura);

        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          larguraAlvo,
          alturaAlvo,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null
        );

        [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ].forEach(function (parametro) {
          gl.texParameteri(gl.TEXTURE_2D, parametro[0], parametro[1]);
        });

        gl.bindFramebuffer(gl.FRAMEBUFFER, memoria);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
        return { textura: textura, memorias: memoria };
      }),
    };
  }

  function desfoca(alvo, sigma) {
    const passo = sigma * 2.5 / 8;
    gl.useProgram(programaBorrao);
    gl.disable(gl.BLEND);
    gl.uniform1i(uniformesBorrao.imagem, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, alvo.memorias[1].memorias);
    gl.bindTexture(gl.TEXTURE_2D, alvo.memorias[0].textura);
    gl.uniform2f(uniformesBorrao.direcao, passo / largura, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (FAIXAS + 1) * 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.bindTexture(gl.TEXTURE_2D, alvo.memorias[1].textura);
    gl.uniform2f(uniformesBorrao.direcao, 0, passo / altura);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, (FAIXAS + 1) * 2);
    gl.enable(gl.BLEND);
    gl.useProgram(programa);
  }

  function mede() {
    for (const escala in alvosBorrao) {
      alvosBorrao[escala].memorias.forEach(function (par) {
        gl.deleteTexture(par.textura);
        gl.deleteFramebuffer(par.memorias);
      });
    }

    alvosBorrao = {};
    largura = palco.clientWidth;
    altura = palco.clientHeight;
    densidade = Math.min(2, devicePixelRatio || 1);
    resolucao = 0;
    gl.uniform2f(uniformes.uV, largura, altura);
  }

  // ---------- desenho de um quadro ----------
  function desenha() {
    const y = scrollY;
    const percurso = espaco.offsetHeight;
    let progresso = limita((y - altura * 0.1) / (percurso * 0.86));
    if (semMovimento) {
      progresso = progresso > 0.4 ? 1 : 0;
    }

    const foco = limita((y - percurso * 0.92) / (altura * 0.7));
    const estadoSites = window.tomSites ? window.tomSites(altura) : { cor: 0, veu: 0 };
    const corCobre = estadoSites.cor;
    const veu = Math.max(0.58 * foco, estadoSites.veu);

    // com a cor do site cobrindo tudo, a parede de trás não precisa ser desenhada
    aplicaSeMudou(tela, 'tela.visibility', corCobre >= 1 ? 'hidden' : '');

    // fundo desfocado: com o desfoque completo, desenha em resolução menor para pesar menos
    const novaResolucao = foco >= 1 && !aparelhoDeToque ? 0.35 : densidade;
    const sigma = foco * Math.min(46, largura * 0.05);
    let alvo = null;
    if (novaResolucao !== resolucao) {
      resolucao = novaResolucao;
      tela.width = Math.round(largura * novaResolucao);
      tela.height = Math.round(altura * novaResolucao);
      gl.viewport(0, 0, tela.width, tela.height);
    }

    if (!aparelhoDeToque) {
      aplicaSeMudou(tela, 'tela.filter', foco > 0 ? 'blur(' + sigma.toFixed(1) + 'px)' : '');
    }

    aplicaSeMudou(
      tela,
      'tela.transform',
      foco > 0 ? 'scale(' + (1 + foco * 0.12).toFixed(4) + ')' : ''
    );

    // medidas dos dois estados: painéis correndo e parede de cards
    const base = Math.min(Math.max(largura, altura * 1.25), altura * 1.9);
    const entradaSuave = 1 - Math.pow(1 - entrada, 4);
    const abertura = mistura(0.03, 1, entradaSuave);
    const colunas = largura < 761 ? 3 : 5;
    const VAO = 16;
    const larguraCard = (largura * (largura < 761 ? 1.5 : 1.24) - VAO * (colunas - 1)) / colunas;
    const alturaCard = larguraCard * 1.25;
    const linhas = Math.ceil(TOTAL / colunas);
    const angulo = -10 * Math.PI / 180;
    const cosseno = Math.cos(angulo);
    const seno = Math.sin(angulo);
    const ordem = [];

    // de trás para a frente: os maiores cobrem os menores
    for (let i = 0; i < TOTAL; i++) {
      const lado = i < POR_LADO ? 1 : -1;
      const casa = i % POR_LADO;
      const posicao = ((casa + fluxo / 750 - (1 - entradaSuave) * 5) % POR_LADO + POR_LADO) % POR_LADO;
      ordem.push([posicao, i, lado]);
    }

    ordem.sort(function (a, b) {
      return a[0] - b[0];
    });

    if (corCobre < 1) {
      if (aparelhoDeToque && sigma > 0.3) {
        if (!programaBorrao) {
          preparaBorrao();
        }

        gl.useProgram(programa);
        alvo = alvoBorrao(sigma < 3 ? 1 : sigma < 8 ? 0.5 : sigma < 20 ? 0.25 : 0.125);
        gl.bindFramebuffer(gl.FRAMEBUFFER, alvo.memorias[0].memorias);
        gl.viewport(0, 0, alvo.largura, alvo.altura);
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (imagensProntas >= TOTAL) {
        ordem.forEach(function (item) {
          const posicao = item[0];
          const indice = item[1];
          const coluna = indice % colunas;
          const linha = Math.floor(indice / colunas);
          const encaixe = suave(limita((progresso - (indice * 7 % TOTAL) / TOTAL * 0.2) / 0.8));
          const inicioX = interpola(POSICOES, posicao) * base * abertura;
          const larguraCasa = Math.max(1, interpola(POSICOES, posicao + 1) * base * abertura - inicioX);
          const alturaPainel = interpola(ALTURAS, posicao) * base * abertura;
          const encolhe = mistura(1, 0.7, limita((posicao - 3) / 2.5));

          const larguraPainel = Math.max(
            larguraCasa * 1.03,
            Math.min(alturaPainel * 0.8 * encolhe, larguraCasa * 2)
          );

          const curvatura = Math.min(0.13, Math.max(0, posicao - 3) * 0.037);
          const centroX = (coluna - (colunas - 1) / 2) * (larguraCard + VAO);

          const centroY = (linha - (linhas - 1) / 2) * (alturaCard + VAO)
            + (coluna % 2 ? 1 : -1) * (alturaCard + VAO) / 4
            + Math.sin(deriva * 0.00016 + coluna * 1.9) * 22 * encaixe;

          const proporcao = larguraPainel / (alturaPainel * encolhe);
          let corteX = 1;
          let corteY = 1;
          if (proporcao > 0.8) {
            corteY = 0.8 / proporcao;
          } else {
            corteX = proporcao / 0.8;
          }

          corteX = mistura(corteX, 1, encaixe);
          corteY = mistura(corteY, 1, encaixe);
          gl.bindTexture(gl.TEXTURE_2D, texturas[indice]);
          gl.uniform4f(uniformes.uT, inicioX, larguraPainel, alturaPainel, larguraCasa);
          gl.uniform2f(uniformes.uG, curvatura, item[2]);

          gl.uniform4f(
            uniformes.uP,
            centroX * cosseno - centroY * seno,
            centroX * seno + centroY * cosseno,
            larguraCard,
            alturaCard
          );

          gl.uniform3f(uniformes.uM, encaixe, angulo, 0);

          gl.uniform2f(
            uniformes.uS,
            mistura(larguraPainel, larguraCard, encaixe),
            mistura(alturaPainel, alturaCard, encaixe)
          );

          gl.uniform2f(uniformes.uC, corteX, corteY);
          gl.uniform1f(uniformes.uR, mistura(Math.min(10, alturaPainel * 0.035), 14, encaixe));
          gl.uniform1f(uniformes.uO, 1);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, (FAIXAS + 1) * 2);
        });
      }

      if (alvo) {
        desfoca(alvo, sigma);
      }
    }

    const escurece = suave(limita((progresso - 0.12) / 0.4));
    const opacidadeFrase = limita(opacidadeTitulo) * (1 - limita(progresso / 0.16));
    aplicaSeMudou(palco, '--p', escurece.toFixed(3));
    aplicaSeMudou(palco, '--q', veu.toFixed(3));
    palco.classList.toggle('escura', escurece > 0.5);
    palco.classList.toggle('parede', progresso > 0.9 && veu < 0.2);
    aplicaSeMudou(frase, 'frase.opacity', String(opacidadeFrase));
    if (opacidadeFrase > 0) {
      frase.classList.add('viu');
    }

    aplicaSeMudou(frase, 'frase.visibility', opacidadeFrase ? '' : 'hidden');
    aplicaSeMudou(botaoPausa, 'bot.visibility', veu > 0.6 ? 'hidden' : '');
  }

  // ---------- animação e eventos ----------
  function quadro(agora) {
    pedido = 0;
    const intervalo = Math.min(50, agora - (quadroAnterior || agora));
    quadroAnterior = agora;

    // o título não espera as imagens: aparece no primeiro instante, e os painéis entram quando
    // chegam
    if (opacidadeTitulo < 1) {
      opacidadeTitulo = Math.min(1, opacidadeTitulo + intervalo / 450);
    }

    if (imagensProntas >= TOTAL && entrada < 1) {
      inicioEntrada = inicioEntrada || agora;
      entrada = limita((agora - inicioEntrada) / 1500);
    }

    // o fluxo para quando a parede começa a se formar, para nenhum painel saltar
    if (emMovimento) {
      if (scrollY < altura * 0.1) {
        fluxo += intervalo;
      }

      deriva += intervalo;
    }

    desenha();
    if (visivel && (emMovimento || entrada < 1 || opacidadeTitulo < 1)) {
      pedido = requestAnimationFrame(quadro);
    }
  }

  window.pintaPalco = desenha;

  function pedeQuadro() {
    if (!pedido) {
      pedido = requestAnimationFrame(quadro);
    }
  }

  mede();
  pedeQuadro();
  addEventListener('scroll', pedeQuadro, { passive: true });

  // a barra do Safari some e volta durante a rolagem: só refaz se o palco mudou de tamanho
  addEventListener('resize', function () {
    if (palco.clientWidth === largura && palco.clientHeight === altura) {
      return;
    }

    mede();
    pedeQuadro();
  });

  new IntersectionObserver(function (entradas) {
    visivel = entradas[0].isIntersecting;
    quadroAnterior = 0;
    if (visivel) {
      pedeQuadro();
    }
  }).observe(palco);

  botaoPausa.addEventListener('click', function () {
    emMovimento = !emMovimento;
    quadroAnterior = 0;
    botaoPausa.toggleAttribute('data-off', !emMovimento);

    botaoPausa.setAttribute(
      'aria-label',
      document.documentElement.lang === 'en'
        ? (emMovimento ? 'Pause motion' : 'Play motion')
        : emMovimento ? 'Pausar o movimento' : 'Reproduzir o movimento'
    );

    pedeQuadro();
  });
})();
