// Sites como slides: o palco fica parado; a rolagem, o botão ou as setas do teclado trocam cor,
// texto e aparelhos de uma vez. Três dos dez sites: ILUMI, ARQTL e Lastrea, sempre os mesmos no
// celular e no computador. Depois deles, um convite com os que faltam.
(function () {
  const emIngles = document.documentElement.lang === 'en';

  const traduz = function (pt, en) {
    return emIngles ? en : pt;
  };

  // ---------- elementos ----------
  const secao = document.querySelector('.sites');
  const trecho = secao.querySelector('.trecho');
  const mesa = secao.querySelector('.mesa');
  const slides = [].slice.call(mesa.querySelectorAll('.slide'));
  const fraseInicial = mesa.querySelector('.inicio');
  const fraseFinal = mesa.querySelector('.final');
  const contador = mesa.querySelector('.conta');
  const botaoPausa = mesa.querySelector('.pausa');

  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // medidas em alturas de tela: rolagem da frase de abertura, de cada site e do final
  const SITES_NA_INICIAL = 3;
  const ENTRADA = 0.2;
  const POR_SITE = 0.7;
  let leitura = 0.3;
  let zoom = 1.9;
  let sobra = 0.85;
  let saida = semMovimento ? 0.45 : leitura + zoom + sobra;
  let atual = -2;
  let corCobreTudo = false;
  let temporizador = 0;

  // celular e tablet: cada site é um painel preso (position:sticky) e o próximo sobe por cima
  // dele. Quem rola é o aparelho; aqui nada segura nem corrige a rolagem. PASSO = altura de um
  // painel mais a pausa antes de o próximo aparecer (.12, igual à margem no css).
  // PAUSA_DA_FRASE = quanto "Alguns dos sites..." fica parada, em telas de rolagem: 0.7 passava
  // rápido, 1.3 demorava. O css e o alinhamento de cenas.js leem este valor de --pausa-frase.
  const emPilha = !semMovimento && matchMedia('(max-width:760px),(pointer:coarse)').matches;
  const PASSO = 1.12;
  const PAUSA_DA_FRASE = 0.9;
  const ESPERA = 1 + PAUSA_DA_FRASE;
  secao.style.setProperty('--pausa-frase', PAUSA_DA_FRASE);
  if (emPilha) {
    leitura = 0.2;
    zoom = 1.3;
    sobra = 1;
    saida = leitura + zoom + sobra;
  }

  // VH = 100vh medido na página. innerHeight muda quando a barra do Safari some, e aí o site
  // trocava fora de hora
  // ---------- medida da tela ----------
  const regua = document.createElement('div');
  let alturaTela = 0;
  let larguraTela = 0;
  regua.style.cssText = 'position:absolute;top:0;width:0;height:100vh;visibility:hidden;pointer-events:none';
  document.body.appendChild(regua);

  function mudouTela() {
    const altura = regua.offsetHeight || document.documentElement.clientHeight;
    const largura = document.documentElement.clientWidth;
    if (altura === alturaTela && largura === larguraTela) {
      return false;
    }

    alturaTela = altura;
    larguraTela = largura;
    return true;
  }

  mudouTela();

  // ---------- ordem dos sites ----------
  for (let i = slides.length - 1; i > 0; i--) {
    const sorteado = Math.floor(Math.random() * (i + 1));
    const slide = slides[i];
    slides[i] = slides[sorteado];
    slides[sorteado] = slide;
  }

  // na mesma visita a ordem não muda: quem abre um projeto e volta encontra o mesmo site
  try {
    const ordem = (sessionStorage.ordemSites || '').split(',');
    if (ordem.length === slides.length) {
      slides.sort(function (a, b) {
        return ordem.indexOf(a.dataset.n) - ordem.indexOf(b.dataset.n);
      });
    } else {
      sessionStorage.ordemSites = slides.map(function (slide) {
        return slide.dataset.n;
      }).join(',');
    }
  } catch (e) {}

  const peso = { ilumi: 0, arqtl: 1, lastrea: 2, adriana: 9 };

  slides.sort(function (a, b) {
    const pesoA = peso[a.dataset.n];
    const pesoB = peso[b.dataset.n];
    return (pesoA === undefined ? 5 : pesoA) - (pesoB === undefined ? 5 : pesoB);
  });

  slides.push(
    criaConvite(
      slides.splice(SITES_NA_INICIAL).map(function (slide) {
        slide.remove();
        return slide;
      })
    )
  );

  // ---------- slide "Outros sites" ----------
  // os que faltam: nomes que levam ao projeto; apontar um nome põe o site dele na tela do
  // navegador
  function criaConvite(restantes) {
    const convite = document.createElement('article');

    const quantos = traduz(
        [
          '', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
        ],
        [
          '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
        ]
      )[restantes.length]
      || restantes.length;

    convite.className = 'slide outros clara';
    convite.dataset.cor = '#e8e8e8';
    convite.dataset.n = 'outros';

    convite.innerHTML = [
      '<div class="txt">',
      '<h3><span>' + traduz(
        'Outros ' + quantos + ' sites',
        quantos.charAt(0).toUpperCase() + quantos.slice(1) + ' other websites'
      ) + '</span></h3>',
      '<ul></ul>',
      '<div class="botoes">',
      '<a class="botao claro" href="todos">' + traduz('Ver todos os sites', 'See all websites') + '</a>',
      '<button type="button" class="botao prox"></button>',
      '</div></div>',
      '<div class="disp">',
      '<div class="navegador">',
      '<div class="topo-nav" aria-hidden="true"><i></i><span></span></div>',
      '<div class="tela"></div>',
      '</div>',
      '<a class="toque" tabindex="-1" aria-hidden="true"></a>',
      '</div>',
    ].join('');

    const lista = convite.querySelector('ul');
    const tela = convite.querySelector('.tela');

    restantes.forEach(function (site, i) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const imagem = document.createElement('img');
      imagem.setAttribute('data-pin-nopin', 'true');
      link.href = site.querySelector('.ver').getAttribute('href');
      link.textContent = site.querySelector('h3').textContent;
      item.appendChild(link);
      lista.appendChild(item);
      imagem.dataset.src = traduz('', '../') + 'arte/grande/' + site.dataset.n + '.webp';
      imagem.alt = '';
      imagem.width = 1800;
      imagem.height = 1125;
      tela.appendChild(imagem);

      const mostraTela = function () {
        [].forEach.call(tela.children, function (outra) {
          outra.classList.toggle('ve', outra === imagem);
        });

        [].forEach.call(lista.querySelectorAll('a'), function (outro) {
          outro.classList.toggle('ve', outro === link);
        });

        convite.querySelector('.toque').href = link.href;
        convite.querySelector('.topo-nav span').textContent = site.querySelector('.topo-nav span').textContent;
      };

      link.addEventListener('pointerenter', mostraTela);
      link.addEventListener('focus', mostraTela);
      if (!i) {
        mostraTela();
      }
    });

    convite.carrega = function () {
      [].forEach.call(tela.children, function (imagem) {
        if (!imagem.src) {
          imagem.src = imagem.dataset.src;
        }
      });
    };

    return convite;
  }

  slides.forEach(function (slide) {
    mesa.insertBefore(slide, fraseFinal);
  });

  // ---------- montagem da seção ----------
  const total = slides.length;
  secao.classList.add(emPilha ? 'pilha' : 'viva');
  if (!semMovimento) {
    secao.classList.add('mergulha');
  }

  trecho.style.height = 'calc(' + (ENTRADA + POR_SITE * total + saida + 1) * 100 + 'vh)';
  secao.querySelector('#sites').style.top = (ENTRADA + 0.08) * 100 + 'vh';
  secao.querySelector('#tambem').style.top = (ENTRADA + POR_SITE * total + (semMovimento ? saida * 0.4 : leitura * 0.5)) * 100 + 'vh';
  if (emPilha) {
    trecho.style.height = (ESPERA + 1 + PASSO * total + saida) * 100 + 'vh';
    secao.querySelector('#sites').style.top = ESPERA * 100 + 'vh';
    secao.querySelector('#tambem').style.top = (ESPERA + PASSO * total + leitura * 0.5) * 100 + 'vh';

    slides.forEach(function (slide) {
      slide.style.backgroundColor = slide.dataset.cor;
    });
  }

  slides.forEach(function (slide, k) {
    const botao = slide.querySelector('.prox');

    botao.textContent = k < total - 2
      ? traduz('Próximo site', 'Next website')
      : k < total - 1
      ? traduz('Ver os outros', 'See the others')
      : traduz('Continuar', 'Continue');

    botao.addEventListener('click', function () {
      vaiPara(k + 1, true);
    });
  });

  // ---------- troca de slide ----------
  function yDoSlide(k) {
    if (emPilha) {
      return trecho.getBoundingClientRect().top + scrollY + (ESPERA + PASSO * k) * alturaTela;
    }

    return trecho.getBoundingClientRect().top + scrollY + (k < 0
        ? 0
        : (ENTRADA + POR_SITE * k
          + (k < total ? POR_SITE * 0.35 : (semMovimento ? saida * 0.4 : leitura * 0.5))) * alturaTela);
  }

  // o palco está parado: saltar a rolagem não aparece, só a troca animada
  function vaiPara(k, comFoco) {
    k = Math.max(0, Math.min(total, k));
    if (emPilha) {
      scrollTo({ top: yDoSlide(k), behavior: 'smooth' });
      return;
    }

    scrollTo({ top: yDoSlide(k), behavior: 'instant' });
    mostraSlide(k);
    if (comFoco && k < total) {
      slides[k].querySelector('.prox').focus({ preventScroll: true });
    }
  }

  function mostraSlide(k) {
    if (k === atual) {
      return;
    }

    atual = k;
    const slide = slides[k];

    slides.forEach(function (outro, i) {
      outro.classList.toggle('on', i === k);
      outro.classList.toggle('foi', i < k);
      outro.classList.toggle('espera', k < 0 && i === 0);
      outro.inert = i !== k;
    });

    if (!semMovimento) {
      ligaEntrada(k < 0);
    }

    fraseInicial.classList.toggle('on', k < 0);
    fraseFinal.classList.toggle('on', k === total);
    secao.classList.toggle('tem', !!slide && k < total - 1);
    if (k >= total - 2) {
      slides[total - 1].carrega();
    }

    secao.classList.toggle('escuro-no-claro', !!slide && slide.classList.contains('clara'));

    mesa.style.backgroundColor = slide
      ? slide.dataset.cor
      : k < 0 ? 'transparent' : semMovimento ? '#e8e8e8' : '#0a0a0a';

    if (slide && k < total - 1) {
      contador.textContent = k + 1 + traduz(' de ', ' of ') + (total - 1);
    }

    corCobreTudo = false;
    clearTimeout(temporizador);
    if (k >= 0) {
      temporizador = setTimeout(
        function () {
          corCobreTudo = true;
          if (window.pintaPalco) {
            window.pintaPalco();
          }
        },
        semMovimento || window.DIRETO ? 0 : 800
      );
    }

    if (window.pintaPalco) {
      window.pintaPalco();
    }
  }

  // ---------- entrada: da frase de abertura para o primeiro site ----------
  // chegada: o título sobe e o primeiro navegador vai do centro para o lugar dele, no passo da
  // rolagem
  let entrada = 0;
  let entradaAlvo = 0;
  let entradaVelocidade = 0;
  let entradaQuadro = 0;
  let entradaPedido = 0;
  let entradaLigada = false;
  const primeiroAparelho = slides[0].querySelector('.disp');
  const primeiroCelular = slides[0].querySelector('.fone');
  const textoInicial = fraseInicial.querySelector('span');

  const corInicial = slides[0].dataset.cor.match(/\w\w/g).map(function (canal) {
    return parseInt(canal, 16);
  }).join(',');

  function ligaEntrada(ligar) {
    entradaLigada = ligar;
    mesa.classList.toggle('raspa', ligar);
    if (ligar) {
      desenhaEntrada();
    } else {
      [primeiroAparelho, primeiroCelular, textoInicial].forEach(function (elemento) {
        elemento.style.transform = '';
        elemento.style.opacity = '';
      });
    }
  }

  function desenhaEntrada() {
    if (!entradaLigada) {
      return;
    }

    const avanco = entrada * entrada * (3 - 2 * entrada);
    const resta = 1 - avanco;

    const cobertura = Math.max(
      0,
      Math.min(1, (-trecho.getBoundingClientRect().top / alturaTela) / (ENTRADA * 0.9))
    );

    primeiroAparelho.style.transform = 'translate3d(calc(var(--cx,0px)*' + resta.toFixed(4) + '),calc(var(--cy,60vh)*'
      + resta.toFixed(4) + '),0)';

    primeiroCelular.style.transform = 'translate3d(0,' + (40 * resta).toFixed(2) + 'vh,0)';
    textoInicial.style.transform = 'translate3d(0,' + (-34 * avanco).toFixed(2) + 'vh,0)';
    textoInicial.style.opacity = Math.max(0, 1 - avanco * 1.45).toFixed(3);
    mesa.style.backgroundColor = 'rgba(' + corInicial + ',' + (cobertura * cobertura * (3 - 2 * cobertura)).toFixed(3) + ')';
  }

  function animaEntrada(agora) {
    entradaPedido = 0;
    if (window.DIRETO) {
      entrada = entradaAlvo;
      entradaVelocidade = 0;
    }

    const intervalo = entradaQuadro ? Math.min(0.05, (agora - entradaQuadro) / 1000) : 1 / 60;
    const rigidez = 13;
    const falta = entradaAlvo - entrada;
    entradaQuadro = agora;
    if (Math.abs(falta) < 0.0005 && Math.abs(entradaVelocidade) < 0.005) {
      entrada = entradaAlvo;
      entradaVelocidade = 0;
    } else {
      const impulso = entradaVelocidade - rigidez * falta;
      const queda = Math.exp(-rigidez * intervalo);
      entrada = entradaAlvo + (-falta + impulso * intervalo) * queda;
      entradaVelocidade = (entradaVelocidade - rigidez * impulso * intervalo) * queda;
    }

    desenhaEntrada();
    if (entrada !== entradaAlvo || entradaVelocidade) {
      entradaPedido = requestAnimationFrame(animaEntrada);
    } else {
      entradaQuadro = 0;
    }
  }

  function atualizaEntrada(y) {
    entradaAlvo = Math.max(0, Math.min(1, (y + 0.3) / (ENTRADA + 0.3)));
    if (window.DIRETO) {
      entrada = entradaAlvo;
      entradaVelocidade = 0;
      desenhaEntrada();
    } else if (!entradaPedido) {
      entradaPedido = requestAnimationFrame(animaEntrada);
    }
  }

  // ---------- gesto que chega com embalo ----------
  // celular: quem chega com um deslize para no primeiro site, e o embalo do gesto não passa
  // para os outros. Dali em diante é um gesto por site
  let seguraAte = 0;
  let dedoNaTela = false;
  let soltouEm = -1e9;
  let slideDeOrigem = -1;

  function retem(pedido) {
    const agora = performance.now();
    if (agora > seguraAte) {
      seguraAte = 0;
      return false;
    }

    if (atual < 0 || atual >= total) {
      seguraAte = 0;
      return false;
    }

    if (pedido === atual) {
      return false;
    }

    if (dedoNaTela && pedido === slideDeOrigem) {
      seguraAte = 0;
      return false;
    }

    if (!dedoNaTela) {
      seguraAte = Math.max(seguraAte, agora + 500);
      scrollTo({ top: yDoSlide(atual), behavior: 'instant' });
    }

    return true;
  }

  if (!emPilha) {
    addEventListener(
      'touchstart',
      function () {
        dedoNaTela = true;
        cancelAnimationFrame(pedidoSubida);
      },
      { passive: true, capture: true }
    );
  }

  if (!emPilha) {
    ['touchend', 'touchcancel'].forEach(function (tipo) {
      addEventListener(
        tipo,
        function (evento) {
          if (evento.touches.length) {
            return;
          }

          dedoNaTela = false;
          soltouEm = performance.now();
          if (seguraAte) {
            seguraAte = soltouEm + 2500;
            aoRolar();
          }
        },
        { passive: true }
      );
    });
  }

  addEventListener(
    'click',
    function () {
      seguraAte = 0;
    },
    true
  );

  // ---------- leitura da rolagem ----------
  // na pilha, só avisa qual site está à vista (a tela dele rola) e conduz o zoom da frase
  function aoRolarPilha() {
    const y = -trecho.getBoundingClientRect().top / alturaTela;
    const indice = Math.max(-1, Math.min(total, Math.floor((y - ESPERA + 0.5) / PASSO)));
    const chegou = y >= ESPERA;
    if (indice !== atual) {
      atual = indice;

      slides.forEach(function (slide, i) {
        slide.classList.toggle('on', i === indice);
        slide.inert = i < indice;
      });

      if (indice >= total - 2) {
        slides[total - 1].carrega();
      }
    }

    if (chegou !== corCobreTudo) {
      corCobreTudo = chegou;
      if (window.pintaPalco) {
        window.pintaPalco();
      }
    }

    atualizaZoom((y - ESPERA - PASSO * total - leitura) / zoom);
  }

  function aoRolar() {
    if (emPilha) {
      aoRolarPilha();
      return;
    }

    const y = -trecho.getBoundingClientRect().top / alturaTela;
    if (!semMovimento) {
      atualizaEntrada(y);
    }

    const indice = y < ENTRADA ? -1 : Math.min(total, Math.floor((y - ENTRADA) / POR_SITE));
    if (seguraAte && retem(indice)) {
      return;
    }

    if (indice !== atual && prende(indice)) {
      return;
    }

    mostraSlide(indice);
    if (!semMovimento) {
      atualizaZoom((y - ENTRADA - POR_SITE * total - leitura) / zoom);
    }
  }

  // ---------- zoom da frase final ----------
  // a frase final cresce a partir do centro da tela até a tinta de uma letra tomar tudo: a cor
  // dela é o fundo da galeria, que entra em seguida. Desenhada em canvas, na posição medida do
  // texto: continua nítida em qualquer tamanho.
  const textoFinal = fraseFinal.querySelector('span');
  let canvas = null;
  let contexto = null;
  let letras = null;
  let pontoDoZoom = null;
  let zoomPedido = 0;
  let zoomAtual = 0;
  let zoomAlvo = 0;
  let zoomVelocidade = 0;
  let zoomQuadro = 0;

  function medeFrase() {
    const estilo = getComputedStyle(textoFinal);
    const caixa = textoFinal.getBoundingClientRect();
    const noTexto = textoFinal.firstChild;
    const trechoTexto = document.createRange();
    const densidade = Math.min(2, devicePixelRatio || 1);
    const largura = fraseFinal.clientWidth;
    const altura = fraseFinal.clientHeight;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      fraseFinal.appendChild(canvas);
      contexto = canvas.getContext('2d');
    }

    canvas.width = largura * densidade;
    canvas.height = altura * densidade;
    canvas.densidade = densidade;
    canvas.fonte = estilo.fontWeight + ' ' + estilo.fontSize + ' ' + estilo.fontFamily;
    canvas.tamanho = parseFloat(estilo.fontSize);
    contexto.font = canvas.fonte;
    const subida = contexto.measureText('l').fontBoundingBoxAscent;
    letras = [];

    for (let i = 0; i < noTexto.length; i++) {
      const caractere = noTexto.data[i];
      if (caractere === ' ') {
        continue;
      }

      trechoTexto.setStart(noTexto, i);
      trechoTexto.setEnd(noTexto, i + 1);
      const caixaLetra = trechoTexto.getBoundingClientRect();

      letras.push({
        caractere: caractere,
        x: textoFinal.offsetLeft + caixaLetra.left - caixa.left,
        y: textoFinal.offsetTop + caixaLetra.top - caixa.top + subida,
      });
    }

    achaPontoDoZoom(largura, altura);
  }

  // procura, perto do centro, o ponto com mais tinta em volta
  function achaPontoDoZoom(largura, altura) {
    const lado = Math.ceil(canvas.tamanho * 3);
    const ESCALA = 3;
    const tamanho = lado * ESCALA;
    const rascunho = document.createElement('canvas');
    rascunho.width = rascunho.height = tamanho;
    const contextoRascunho = rascunho.getContext('2d', { willReadFrequently: true });
    const origemX = largura / 2 - lado / 2;
    const origemY = altura / 2 - lado / 2;
    contextoRascunho.setTransform(ESCALA, 0, 0, ESCALA, -origemX * ESCALA, -origemY * ESCALA);
    contextoRascunho.font = canvas.fonte;

    letras.forEach(function (letra) {
      contextoRascunho.fillText(letra.caractere, letra.x, letra.y);
    });

    const pixels = contextoRascunho.getImageData(0, 0, tamanho, tamanho).data;
    const distancias = new Float32Array(tamanho * tamanho);
    let x;
    let y;
    let i;
    let maiorDistancia = 0;

    for (y = 1; y < tamanho - 1; y++) {
      for (x = 1; x < tamanho - 1; x++) {
        i = y * tamanho + x;
        if (pixels[i * 4 + 3] > 127) {
          distancias[i] = Math.min(
            distancias[i - 1] + 1,
            distancias[i - tamanho] + 1,
            distancias[i - tamanho - 1] + 1.414,
            distancias[i - tamanho + 1] + 1.414
          );
        }
      }
    }

    for (y = tamanho - 2; y > 0; y--) {
      for (x = tamanho - 2; x > 0; x--) {
        i = y * tamanho + x;
        if (distancias[i]) {
          distancias[i] = Math.min(
            distancias[i],
            distancias[i + 1] + 1,
            distancias[i + tamanho] + 1,
            distancias[i + tamanho + 1] + 1.414,
            distancias[i + tamanho - 1] + 1.414
          );

          if (distancias[i] > maiorDistancia) {
            maiorDistancia = distancias[i];
          }
        }
      }
    }

    let menorCusto = 1e9;
    let melhor = { x: largura / 2, y: altura / 2, raio: 1 };

    for (y = 1; y < tamanho - 1; y++) {
      for (x = 1; x < tamanho - 1; x++) {
        i = y * tamanho + x;
        if (distancias[i] < maiorDistancia * 0.72) {
          continue;
        }

        const custo = Math.abs(x - tamanho / 2) * 1.6 + Math.abs(y - tamanho / 2);
        if (custo < menorCusto) {
          menorCusto = custo;

          melhor = {
            x: origemX + x / ESCALA,
            y: origemY + y / ESCALA,
            raio: distancias[i] / ESCALA,
          };
        }
      }
    }

    pontoDoZoom = melhor;
    pontoDoZoom.max = 1.25 * Math.hypot(largura, altura) / 2 / Math.max(1, melhor.raio * 0.9);
  }

  function pintaFrase(progresso) {
    if (!letras) {
      medeFrase();
    }

    const largura = fraseFinal.clientWidth;
    const altura = fraseFinal.clientHeight;
    const densidade = canvas.densidade;
    const tamanhoLetra = canvas.tamanho;
    contexto.setTransform(densidade, 0, 0, densidade, 0, 0);
    contexto.fillStyle = '#e8e8e8';
    if (progresso >= 0.9995) {
      contexto.fillRect(0, 0, largura, altura);
      return;
    }

    contexto.clearRect(0, 0, largura, altura);
    const escala = Math.exp(Math.log(pontoDoZoom.max) * progresso * progresso * (1.6 - 0.6 * progresso));
    const centraliza = 1 - 1 / escala;
    const centroX = pontoDoZoom.x + (largura / 2 - pontoDoZoom.x) * centraliza;
    const centroY = pontoDoZoom.y + (altura / 2 - pontoDoZoom.y) * centraliza;

    contexto.setTransform(
      densidade * escala,
      0,
      0,
      densidade * escala,
      densidade * (centroX - escala * pontoDoZoom.x),
      densidade * (centroY - escala * pontoDoZoom.y)
    );

    contexto.font = canvas.fonte;

    letras.forEach(function (letra) {
      const x = centroX + escala * (letra.x - pontoDoZoom.x);
      const y = centroY + escala * (letra.y - pontoDoZoom.y);
      if (x > largura
        || x + escala * tamanhoLetra * 1.2 < 0
        || y - escala * tamanhoLetra * 1.2 > altura
        || y + escala * tamanhoLetra * 0.4 < 0) {
        return;
      }

      contexto.fillText(letra.caractere, letra.x, letra.y);
    });
  }

  // mola sem rebote, medida em tempo: igual em telas de 60 e 120 Hz e sem degrau entre um passo
  // da roda e outro
  function animaZoom(agora) {
    zoomPedido = 0;
    if (window.DIRETO) {
      zoomAtual = zoomAlvo;
      zoomVelocidade = 0;
    }

    const intervalo = zoomQuadro ? Math.min(0.05, (agora - zoomQuadro) / 1000) : 1 / 60;
    const rigidez = zoomAlvo === 1 ? 16 : 11;
    const falta = zoomAlvo - zoomAtual;
    zoomQuadro = agora;
    if (Math.abs(falta) > 0.8
      || (Math.abs(falta) < 0.0004 && Math.abs(zoomVelocidade) < 0.004)) {
      zoomAtual = zoomAlvo;
      zoomVelocidade = 0;
    } else {
      const impulso = zoomVelocidade - rigidez * falta;
      const queda = Math.exp(-rigidez * intervalo);
      zoomAtual = zoomAlvo + (-falta + impulso * intervalo) * queda;
      zoomVelocidade = (zoomVelocidade - rigidez * impulso * intervalo) * queda;
      zoomAtual = Math.max(0, Math.min(1, zoomAtual));
    }

    const crescendo = zoomAtual > 0 && atual === total;
    fraseFinal.classList.toggle('cresce', crescendo);
    if (crescendo) {
      pintaFrase(zoomAtual);
    }

    if (zoomAtual !== zoomAlvo || zoomVelocidade) {
      zoomPedido = requestAnimationFrame(animaZoom);
    } else {
      zoomQuadro = 0;
    }
  }

  function atualizaZoom(progresso) {
    progresso = Math.max(0, Math.min(1, progresso));
    if (progresso === zoomAlvo
      && (progresso === 0 || progresso === 1)
      && zoomAtual === zoomAlvo
      && fraseFinal.classList.contains('cresce') === (progresso > 0 && atual === total)) {
      return;
    }

    zoomAlvo = progresso;
    if (!zoomPedido) {
      zoomPedido = requestAnimationFrame(animaZoom);
    }
  }

  function refazFrase() {
    letras = null;
    if (!semMovimento && zoomAtual > 0 && !zoomPedido) {
      zoomPedido = requestAnimationFrame(animaZoom);
    }
  }

  if (document.fonts) {
    document.fonts.ready.then(refazFrase);
  }

  // ---------- ligação com a abertura e começo no celular ----------
  // onde o primeiro navegador espera: no centro, com o topo aparecendo
  function medeEntrada() {
    const aparelho = slides[0].querySelector('.disp');
    let x = 0;
    let y = 0;
    let elemento = aparelho;

    while (elemento && elemento !== mesa) {
      x += elemento.offsetLeft;
      y += elemento.offsetTop;
      elemento = elemento.offsetParent;
    }

    slides[0].style.setProperty('--cx', innerWidth / 2 - x - aparelho.offsetWidth / 2 + 'px');
    slides[0].style.setProperty('--cy', mesa.offsetHeight * 0.72 - y + 'px');
  }

  // a abertura pergunta: a cor já cobre a parede? quanto escurecer?
  window.tomSites = function (altura) {
    const topo = trecho.getBoundingClientRect().top;

    return {
      cor: atual >= 0 && corCobreTudo ? 1 : 0,
      veu: 0.78 * Math.max(0, Math.min(1, (altura * 1.1 - topo) / (altura * 0.9))),
    };
  };

  if (emPilha) {
    addEventListener('scroll', aoRolar, { passive: true });

    addEventListener('resize', function () {
      if (mudouTela()) {
        refazFrase();
      }

      aoRolar();
    });

    aoRolar();
    return;
  }

  // ---------- computador: teclado, pausa e roda do mouse ----------
  mesa.addEventListener('keydown', function (evento) {
    const sentido = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (!sentido || atual < 0 || atual >= total) {
      return;
    }

    evento.preventDefault();
    vaiPara(atual + sentido, true);
  });

  botaoPausa.addEventListener('click', function () {
    const parado = secao.classList.toggle('quieto');
    botaoPausa.toggleAttribute('data-off', parado);

    botaoPausa.setAttribute(
      'aria-label',
      parado
        ? traduz('Reproduzir o movimento', 'Play motion')
        : traduz('Pausar o movimento', 'Pause motion')
    );
  });

  // como slides: um giro da roda, um gesto no trackpad ou um toque deslizado troca um site só.
  // ult/soma/gasto = o gesto em curso; troca = quando mudou; vale = a força do gesto, que só
  // cai enquanto é embalo
  let ultimoEvento = 0;
  let somaDoGesto = 0;
  let gestoUsado = false;
  let ultimaTroca = 0;
  let menorForca = 0;
  let forcaAnterior = 0;
  let toqueSoltoEm = 0;
  let toque = null;

  function foraDosSlides() {
    return atual < 0 || atual >= total;
  }

  function passaUm(sentido) {
    seguraAte = 0;
    gestoUsado = true;
    ultimaTroca = performance.now();
    if (atual === 0 && sentido < 0) {
      voltaParaFrase();
    } else {
      vaiPara(atual + sentido);
    }
  }

  // do primeiro site para cima: volta em um movimento só até a frase de abertura, sem parar no
  // meio
  var pedidoSubida = 0;

  function voltaParaFrase() {
    cancelAnimationFrame(pedidoSubida);
    const partida = scrollY;
    const chegada = Math.max(0, trecho.getBoundingClientRect().top + scrollY - 0.3 * alturaTela);
    let inicio = 0;
    if (semMovimento) {
      scrollTo({ top: chegada, behavior: 'instant' });
      return;
    }

    pedidoSubida = requestAnimationFrame(function passo (agora) {
      inicio = inicio || agora;
      const tempo = Math.min(1, (agora - inicio) / 750);
      const avanco = tempo * tempo * (3 - 2 * tempo);
      scrollTo({ top: partida + (chegada - partida) * avanco, behavior: 'instant' });
      if (tempo < 1) {
        pedidoSubida = requestAnimationFrame(passo);
      }
    });
  }

  // quem chega rolando de cima para no primeiro; quem volta de baixo para no último, mesmo com
  // embalo
  function prende(pedido) {
    const agora = performance.now();
    if ((dedoNaTela || agora - soltouEm < 3000)
      && atual !== -2
      && (atual < 0 || atual === total) && pedido >= 0 && pedido < total) {
      slideDeOrigem = atual;
      const parada = atual < 0 ? 0 : total - 1;
      if (dedoNaTela) {
        mostraSlide(parada);
      } else {
        vaiPara(parada);
      }

      seguraAte = agora + 2500;
      return true;
    }

    if (atual === -2 || agora - ultimoEvento > 400 && agora - toqueSoltoEm > 2500) {
      return false;
    }

    const parada = atual < 0 && pedido >= 0
      ? 0
      : atual === total && pedido < total && pedido >= 0 ? total - 1 : null;

    if (parada === null) {
      return false;
    }

    gestoUsado = true;
    ultimaTroca = agora;
    vaiPara(parada);
    return true;
  }

  mesa.addEventListener(
    'wheel',
    function (evento) {
      if (!evento.deltaY && !evento.deltaX && !foraDosSlides() && evento.cancelable) {
        evento.preventDefault();
      }

      if (evento.ctrlKey
        || Math.abs(evento.deltaX) > Math.abs(evento.deltaY)
        || !evento.deltaY) {
        return;
      }

      const agora = performance.now();
      const forca = Math.abs(evento.deltaY) * (evento.deltaMode === 1 ? 18 : evento.deltaMode === 2 ? alturaTela : 1);
      const sentido = evento.deltaY > 0 ? 1 : -1;
      const desdeTroca = agora - ultimaTroca;

      const gestoNovo = agora - ultimoEvento > 180
        || (somaDoGesto && somaDoGesto > 0 !== sentido > 0)
        || desdeTroca > 450 && forca > menorForca * 1.6 + 8
        || desdeTroca > 850 && forca >= 50 && forca === forcaAnterior;

      if (gestoNovo) {
        somaDoGesto = 0;
        gestoUsado = false;
      }

      menorForca = desdeTroca < 450 ? forca : Math.min(menorForca, forca);
      ultimoEvento = agora;
      forcaAnterior = forca;
      if (foraDosSlides()) {
        if (gestoUsado && desdeTroca < 1200 && atual === total && sentido > 0) {
          evento.preventDefault();
        }

        return;
      }

      evento.preventDefault();
      if (gestoUsado) {
        return;
      }

      somaDoGesto += sentido * forca;
      if (Math.abs(somaDoGesto) >= 20 && desdeTroca > 450) {
        passaUm(sentido);
      }
    },
    { passive: false }
  );

  mesa.addEventListener(
    'touchstart',
    function (evento) {
      toqueSoltoEm = 0;

      toque = evento.touches.length === 1
        ? {
          x: evento.touches[0].clientX,
          y: evento.touches[0].clientY,
          dentro: !foraDosSlides(),
          usado: false,
        }
        : null;
    },
    { passive: true }
  );

  mesa.addEventListener(
    'touchmove',
    function (evento) {
      if (!toque || !toque.dentro || evento.touches.length > 1) {
        return;
      }

      if (evento.cancelable) {
        evento.preventDefault();
      }

      if (toque.usado) {
        return;
      }

      const x = toque.x - evento.touches[0].clientX;
      const y = toque.y - evento.touches[0].clientY;
      const maior = Math.abs(y) > Math.abs(x) ? y : x;
      if (Math.abs(maior) > 56 && performance.now() - ultimaTroca > 500) {
        toque.usado = true;
        passaUm(maior > 0 ? 1 : -1);
      }
    },
    { passive: false }
  );

  addEventListener(
    'touchend',
    function () {
      toqueSoltoEm = toque && toque.dentro ? 0 : performance.now();
      toque = null;
    },
    { passive: true }
  );

  addEventListener('keydown', function (evento) {
    if (foraDosSlides()
      || evento.metaKey
      || evento.ctrlKey
      || evento.altKey
      || document.querySelector('dialog[open]')) {
      return;
    }

    const alvo = evento.target;

    const sentido = evento.key === 'ArrowDown'
      || evento.key === 'PageDown'
      || evento.key === ' ' && !evento.shiftKey
      ? 1
      : evento.key === 'ArrowUp' || evento.key === 'PageUp' || evento.key === ' '
      ? -1
      : 0;

    if (!sentido || evento.key === ' ' && /^(A|BUTTON|SUMMARY)$/.test(alvo.tagName)) {
      return;
    }

    evento.preventDefault();
    if (performance.now() - ultimaTroca > 450) {
      passaUm(sentido);
    }
  });

  addEventListener('scroll', aoRolar, { passive: true });

  addEventListener('resize', function () {
    if (mudouTela()) {
      medeEntrada();
      refazFrase();
    }

    aoRolar();
  });

  medeEntrada();
  aoRolar();
})();
