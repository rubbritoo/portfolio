// Vidro dos botões: escolhe as peças, entorta o fundo na beirada (só Chrome e Edge, com mouse)
// e troca o tom do topo conforme o que passa atrás.
(function () {
  const raiz = document.documentElement;

  const acha = function (seletor) {
    return document.querySelector(seletor);
  };

  const achaTodos = function (seletor) {
    return [].slice.call(document.querySelectorAll(seletor));
  };

  // ---------- quais peças são de vidro ----------
  // sobre cor lisa
  achaTodos('.aro-seta,.barra .pausa,.mostra .pausa,.lado-nomes .pausa').forEach(function (peca) {
    peca.classList.add('liso');
  });

  // sobre imagem: em tela larga menu e filtros são duas peças lado a lado; em tela estreita,
  // uma caixa só
  const menu = acha('body>header .menu');
  const acoes = acha('body>header .acoes');
  const filtros = acha('.sair .escolhe');
  const topo = acha('body>header');

  let pecasFixas = [acoes, acha('body>header .lingua')].filter(Boolean).concat(
    achaTodos(
      '.palco>.pausa,.filme .pausa,.para-previa,body>.sair,main .troca-modo:not(.sair *)'
    )
  );

  function alternaPecas(caixa, partes, consulta) {
    if (!caixa) {
      return;
    }

    const media = matchMedia(consulta);

    const aplica = function () {
      caixa.classList.toggle('vd', !media.matches);

      partes.forEach(function (parte) {
        parte.classList.toggle('vd', media.matches);
      });

      refazLentes();
    };

    media.addEventListener('change', aplica);

    partes.concat(caixa).forEach(function (parte) {
      observadas.push(parte);
    });

    aplica();
  }

  var observadas = [];

  // lente: mapa de deslocamento do tamanho da peça; perto da borda, cada ponto busca a imagem
  // mais para dentro
  const temLente = /Chrom(e|ium)\//.test(navigator.userAgent)
    && matchMedia('(hover:hover) and (pointer:fine)').matches;

  let svg = null;
  const lentesProntas = {};
  raiz.classList.toggle('lentes', temLente);

  function criaLente(largura, altura, raio) {
    const id = 'lente-' + largura + '-' + altura + '-' + raio;
    if (lentesProntas[id]) {
      return id;
    }

    lentesProntas[id] = 1;
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', 0);
      svg.setAttribute('height', 0);
      svg.setAttribute('aria-hidden', 'true');
      svg.style.position = 'absolute';
      document.body.appendChild(svg);
    }

    const canvas = document.createElement('canvas');
    const contexto = canvas.getContext('2d');
    const mapa = contexto.createImageData(largura, altura);
    const pixels = mapa.data;
    const FAIXA = Math.min(16, altura / 2);
    const DESVIO = 40;
    canvas.width = largura;
    canvas.height = altura;

    for (let y = 0, i = 0; y < altura; y++) {
      for (let x = 0; x < largura; x++, i += 4) {
        const dx = x + 0.5 - largura / 2;
        const dy = y + 0.5 - altura / 2;
        const foraX = Math.abs(dx) - largura / 2 + raio;
        const foraY = Math.abs(dy) - altura / 2 + raio;
        const cantoX = Math.max(foraX, 0);
        const cantoY = Math.max(foraY, 0);
        const distancia = Math.hypot(cantoX, cantoY);
        const dentro = raio - distancia - Math.min(Math.max(foraX, foraY), 0);
        let normalX = 0;
        let normalY = 0;
        if (distancia > 0) {
          normalX = cantoX / distancia * Math.sign(dx);
          normalY = cantoY / distancia * Math.sign(dy);
        } else if (foraX > foraY) {
          normalX = Math.sign(dx);
        } else {
          normalY = Math.sign(dy);
        }

        const proximidade = Math.max(0, Math.min(1, 1 - dentro / FAIXA));
        const forca = proximidade * proximidade * 0.5;
        pixels[i] = 127.5 - normalX * forca * 255;
        pixels[i + 1] = 127.5 - normalY * forca * 255;
        pixels[i + 2] = 128;
        pixels[i + 3] = 255;
      }
    }

    contexto.putImageData(mapa, 0, 0);

    svg.insertAdjacentHTML(
      'beforeend',
      '<filter id="' + id + '" x="0" y="0" width="' + largura + '" height="' + altura
        + '" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="'
        + canvas.toDataURL() + '" x="0" y="0" width="' + largura + '" height="' + altura
        + '" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="'
        + DESVIO + '" xChannelSelector="R" yChannelSelector="G"/></filter>'
    );

    return id;
  }

  function refazLentes() {
    if (!temLente) {
      return;
    }

    observadas.forEach(function (peca) {
      if (!peca.classList.contains('vd')) {
        return;
      }

      const largura = peca.offsetWidth;
      const altura = peca.offsetHeight;
      if (!largura || !altura) {
        return;
      }

      peca.style.setProperty(
        '--lente',
        'url(#' + criaLente(largura, altura, Math.min(22, altura / 2, largura / 2)) + ')'
      );
    });
  }

  pecasFixas = pecasFixas.filter(Boolean);

  pecasFixas.forEach(function (peca) {
    peca.classList.add('vd');
    observadas.push(peca);
  });

  if (menu) {
    alternaPecas(
      menu,
      [menu.querySelector('summary'), menu.querySelector('nav')],
      '(min-width:901px)'
    );
  }

  if (filtros) {
    alternaPecas(
      filtros,
      [filtros.querySelector('.abre-filtros'), filtros.querySelector('.opcoes')],
      '(min-width:1240px)'
    );
  }

  // durante a animação de altura o tamanho muda a cada quadro: a lente só é refeita quando ele
  // para
  let temporizador = 0;

  const observador = new ResizeObserver(function () {
    clearTimeout(temporizador);
    temporizador = setTimeout(refazLentes, 120);
  });

  observadas.forEach(function (peca) {
    observador.observe(peca);
  });

  // troca de página: o topo só tem nome enquanto ela acontece
  const marcaChegada = function () {
    setTimeout(
      function () {
        raiz.classList.add('chegou');
      },
      900
    );
  };

  marcaChegada();

  addEventListener('pageswap', function (evento) {
    if (evento.viewTransition) {
      raiz.classList.remove('chegou');
    }
  });

  addEventListener('pageshow', function (evento) {
    if (evento.persisted) {
      marcaChegada();
    }
  });

  // tom do topo: luz média do que está atrás dele
  // ---------- tom do topo ----------
  if (!topo) {
    return;
  }

  // na galeria o topo fica claro como os controles de baixo, sem piscar a cada peça que passa
  if (topo.classList.contains('novo-topo')) {
    topo.dataset.tom = 'claro';
    return;
  }

  const amostrador = document.createElement('canvas');
  const contextoAmostra = amostrador.getContext('2d', { willReadFrequently: true });
  const amostrasGuardadas = new WeakMap();
  amostrador.width = amostrador.height = 8;

  function corDoPonto(elemento, x, y) {
    // o 3D da abertura não é lido ponto a ponto: a leitura para a placa de vídeo no meio da
    // rolagem
    if (elemento.tagName === 'CANVAS'
      && elemento.parentElement.classList.contains('palco')) {
      return elemento.parentElement.classList.contains('escura')
        ? [24, 24, 24, 1]
        : [232, 232, 232, 1];
    }

    const caixa = elemento.getBoundingClientRect();
    const coluna = Math.max(0, Math.min(7, Math.floor((x - caixa.left) / caixa.width * 8)));
    const linha = Math.max(0, Math.min(7, Math.floor((y - caixa.top) / caixa.height * 8)));
    let pixels = amostrasGuardadas.get(elemento);
    if (!pixels) {
      if (elemento.tagName === 'IMG' && (!elemento.complete || !elemento.naturalWidth)) {
        return null;
      }

      try {
        contextoAmostra.clearRect(0, 0, 8, 8);
        contextoAmostra.drawImage(elemento, 0, 0, 8, 8);
        pixels = contextoAmostra.getImageData(0, 0, 8, 8).data;
      } catch (erro) {
        return null;
      }

      if (elemento.tagName === 'IMG') {
        amostrasGuardadas.set(elemento, pixels);
      }
    }

    const indice = (linha * 8 + coluna) * 4;

    return [
      pixels[indice],
      pixels[indice + 1],
      pixels[indice + 2],
      pixels[indice + 3] / 255,
    ];
  }

  function leCor(texto) {
    const numeros = texto.match(/[\d.]+/g);

    return numeros
      ? [
        +numeros[0],
        +numeros[1],
        +numeros[2],
        numeros[3] === undefined ? 1 : +numeros[3],
      ]
      : null;
  }

  function luzNoPonto(x, y) {
    let total = 0;
    let resta = 1;

    const soma = function (cor, opacidade) {
      if (!cor) {
        return;
      }

      const peso = cor[3] * opacidade * resta;
      total += (cor[0] * 0.21 + cor[1] * 0.72 + cor[2] * 0.07) * peso;
      resta -= peso;
    };

    const fundoMarcas = acha('.campanhas .fundo');

    // as marcas deixam o clique passar, então o ponteiro não as enxerga: confere à parte
    if (fundoMarcas && getComputedStyle(fundoMarcas).visibility === 'visible') {
      const caixa = fundoMarcas.getBoundingClientRect();
      if (caixa.top <= y && caixa.bottom > y) {
        soma(leCor(getComputedStyle(fundoMarcas).backgroundColor), 1);
      }
    }

    const elementos = resta < 0.05 ? [] : document.elementsFromPoint(x, y);

    for (let i = 0; i < elementos.length && resta > 0.05; i++) {
      const elemento = elementos[i];
      if (topo.contains(elemento)) {
        continue;
      }

      if (elemento.closest('.previa')) {
        soma([225, 225, 225, 1], 1);
        break;
      }

      const estilo = getComputedStyle(elemento);
      const opacidade = +estilo.opacity;
      if (opacidade < 0.02 || estilo.visibility !== 'visible') {
        continue;
      }

      if (/^(IMG|CANVAS|VIDEO)$/.test(elemento.tagName)) {
        soma(corDoPonto(elemento, x, y), opacidade);
      }

      soma(leCor(estilo.backgroundColor), opacidade);
    }

    return total + 232 * Math.max(0, resta);
  }

  let tom = '';
  let ultimaMedida = 0;
  let pedido = 0;
  let conferencias = [];

  function atualizaTom() {
    ultimaMedida = performance.now();
    pedido = 0;
    const caixaMenu = menu ? menu.getBoundingClientRect() : topo.getBoundingClientRect();
    const caixaAcoes = (acoes || topo).getBoundingClientRect();
    const y = caixaMenu.top + 22;

    const media = [
      caixaMenu.left + 20,
      caixaMenu.left + caixaMenu.width * 0.5,
      caixaMenu.right - 20,
      caixaAcoes.left + 16,
      caixaAcoes.right - 16,
    ].map(function (x) {
      return luzNoPonto(x, y);
    }).reduce(function (p, q) {
      return p + q;
    }) / 5;

    const novoTom = media > 150
      ? 'claro'
      : media < 118 ? 'escuro' : tom || (media > 134 ? 'claro' : 'escuro');

    if (novoTom !== tom) {
      tom = novoTom;
      topo.dataset.tom = novoTom;
    }
  }

  function pedeMedida() {
    if (!pedido) {
      pedido = setTimeout(atualizaTom, Math.max(0, 140 - (performance.now() - ultimaMedida)));
    }

    conferencias.forEach(clearTimeout);

    conferencias = [350, 1000].map(function (atraso) {
      return setTimeout(atualizaTom, atraso);
    });
  }

  addEventListener('scroll', pedeMedida, { passive: true });
  addEventListener('resize', pedeMedida);
  addEventListener('load', pedeMedida);
  addEventListener('click', pedeMedida);
  pedeMedida();
})();
