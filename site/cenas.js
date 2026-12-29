// Textos finais da inicial: um palco parado; cada seção (título, texto e botão juntos) sobe de
// baixo até o meio e sai por cima enquanto o próximo chega.
(function () {
  const secao = document.querySelector('.cenas');
  if (!secao) {
    return;
  }

  if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const alinhaAncora = function () {
      secao.querySelector('.fim').style.top = secao.querySelector('footer').getBoundingClientRect().top
        - secao.getBoundingClientRect().top + 'px';
    };

    alinhaAncora();
    addEventListener('resize', alinhaAncora);

    addEventListener('load', function () {
      alinhaAncora();
      if (location.hash === '#contato') {
        secao.querySelector('.fim').scrollIntoView();
      }
    });

    return;
  }

  // mola: atual segue destino, sem passar do ponto
  const cenas = [].slice.call(secao.querySelectorAll('.cena'));
  const ultima = cenas.length - 1;
  let atual = 0;
  let destino = 0;
  let velocidade = 0;
  let quadroAnterior = 0;
  let pedido = 0;
  const quadro = secao.querySelector('.quadro-fixo');
  secao.classList.add('reveza');

  function curso() {
    return secao.offsetHeight - quadro.offsetHeight;
  }

  // trechos: um respiro parado em cada texto e a troca no meio
  function posicaoPedida() {
    const posicao = Math.max(
      0,
      Math.min(ultima, -secao.getBoundingClientRect().top / Math.max(1, curso()) * ultima)
    );

    const indice = Math.min(ultima - 1, Math.floor(posicao));
    const troca = Math.max(0, Math.min(1, (posicao - indice - 0.12) / 0.76));
    return indice + troca * troca * (3 - 2 * troca);
  }

  function desenha() {
    cenas.forEach(function (cena, indice) {
      const distancia = indice - atual;
      const afastamento = Math.abs(distancia);
      cena.style.transform = 'translate3d(0,' + (distancia * 72).toFixed(2) + 'vh,0)';
      cena.style.opacity = Math.max(0, 1 - afastamento * 1.35).toFixed(3);
      cena.style.pointerEvents = afastamento < 0.4 ? '' : 'none';
    });
  }

  function anima(agora) {
    pedido = 0;
    const intervalo = quadroAnterior ? Math.min(0.05, (agora - quadroAnterior) / 1000) : 1 / 60;
    const rigidez = 13;
    const falta = destino - atual;
    quadroAnterior = agora;
    if (Math.abs(falta) < 0.0008 && Math.abs(velocidade) < 0.005) {
      atual = destino;
      velocidade = 0;
    } else {
      const impulso = velocidade - rigidez * falta;
      const queda = Math.exp(-rigidez * intervalo);
      atual = destino + (-falta + impulso * intervalo) * queda;
      velocidade = (velocidade - rigidez * impulso * intervalo) * queda;
    }

    desenha();
    if (atual !== destino || velocidade) {
      pedido = requestAnimationFrame(anima);
    } else {
      quadroAnterior = 0;
    }
  }

  function aoRolar() {
    destino = posicaoPedida();
    if (window.DIRETO) {
      atual = destino;
      velocidade = 0;
      desenha();
      return;
    }

    if (destino !== atual && !pedido) {
      pedido = requestAnimationFrame(anima);
    }
  }

  function mede() {
    secao.querySelector('.fim').style.top = curso() + 'px';
    aoRolar();
  }

  // teclado: os links escondidos continuam no caminho do Tab e trazem o próprio texto para o
  // meio
  secao.addEventListener('focusin', function (evento) {
    const indice = cenas.indexOf(evento.target.closest('.cena'));
    if (indice >= 0 && Math.abs(indice - atual) > 0.4) {
      scrollTo({
        top: secao.getBoundingClientRect().top + scrollY + curso() * indice / ultima,
        behavior: 'instant',
      });
    }
  });

  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', mede);
  mede();
  atual = destino;
  desenha();
})();

// celular e tablet: quando a rolagem já parou e o dedo saiu, a tela mais próxima termina de se
// alinhar. Nunca age durante o gesto nem durante o embalo.
(function () {
  const trecho = document.querySelector('.sites.pilha .trecho');
  if (!trecho) {
    return;
  }

  const palco = document.querySelector('.palco');
  const galeria = document.querySelector('.galeria-casa');
  const previa = galeria.querySelector('.previa');
  const curso = galeria.querySelector('.curso');
  const cenas = document.querySelector('.cenas');
  let dedoNaTela = false;
  let temporizador = 0;
  let yAnterior = 0;
  let sentido = 1;
  let ultimoAjuste = -1;

  function topoNaPagina(elemento) {
    return elemento.getBoundingClientRect().top + scrollY;
  }

  // trechos em que a tela está alinhada: [começo, fim]
  function paradas() {
    const altura = palco.offsetHeight;
    const inicio = topoNaPagina(trecho);
    const quantos = trecho.querySelectorAll('.slide').length;
    const secaoSites = document.querySelector('.sites');
    const pausa = parseFloat(secaoSites.style.getPropertyValue('--pausa-frase'));
    const primeiro = inicio + (1 + pausa) * altura;
    const lista = [[inicio, inicio + pausa * altura]];
    let indice;
    const paineis = document.querySelectorAll('.painel-m');
    const alturaPainel = paineis.length ? paineis[0].offsetHeight : altura;
    const inicioMarcas = topoNaPagina(document.querySelector('.campanhas'));
    let inicioGaleria;

    for (indice = 0; indice < quantos; indice++) {
      lista.push(
        [
          primeiro + 1.12 * indice * altura,
          primeiro + (0.12 + 1.12 * indice) * altura,
        ]
      );
    }

    lista.push(
      [
        primeiro + 1.12 * quantos * altura,
        primeiro + (1.5 + 1.12 * quantos) * altura,
      ]
    );

    for (indice = 0; indice < paineis.length; indice++) {
      lista.push(
        [
          inicioMarcas + indice * (alturaPainel + 0.12 * altura),
          inicioMarcas + indice * (alturaPainel + 0.12 * altura)
            + (indice < paineis.length - 1 ? 0.12 * altura : 0),
        ]
      );
    }

    inicioGaleria = topoNaPagina(curso) - previa.offsetHeight;
    lista.push([inicioGaleria, inicioGaleria + curso.offsetHeight]);
    indice = topoNaPagina(cenas);
    lista.push([indice, indice + cenas.offsetHeight - altura]);
    return lista;
  }

  function alinha() {
    if (dedoNaTela
      || window.DIRETO
      || innerHeight < 480
      || previa.classList.contains('em-grade')
      || document.querySelector('dialog[open],header details[open]')) {
      return;
    }

    const y = scrollY;
    const altura = innerHeight;
    const lista = paradas();
    let i;
    let anterior = null;
    let proxima = null;

    for (i = 0; i < lista.length; i++) {
      if (y >= lista[i][0] - 2 && y <= lista[i][1] + 2) {
        return;
      }

      if (lista[i][1] < y) {
        anterior = lista[i][1];
      } else if (proxima === null) {
        proxima = lista[i][0];
      }
    }

    if (anterior === null || proxima === null) {
      return;
    }

    let destino = (y - anterior) / (proxima - anterior) > (sentido > 0 ? 0.3 : 0.7)
      ? proxima
      : anterior;

    // o título da galeria fica entre duas telas: ali só puxa quem já está perto
    if (proxima - anterior > altura * 1.25 && Math.abs(destino - y) > altura * 0.45) {
      destino = Math.abs(proxima - y) < Math.abs(y - anterior) ? proxima : anterior;
      if (Math.abs(destino - y) > altura * 0.45) {
        return;
      }
    }

    if (Math.abs(destino - ultimoAjuste) < 2 && Math.abs(y - yAnterior) < 2) {
      return;
    }

    ultimoAjuste = destino;
    scrollTo({ top: Math.round(destino), behavior: 'smooth' });
  }

  function agenda() {
    clearTimeout(temporizador);
    temporizador = setTimeout(alinha, 160);
  }

  addEventListener(
    'scroll',
    function () {
      const y = scrollY;
      if (Math.abs(y - yAnterior) > 1) {
        sentido = y > yAnterior ? 1 : -1;
      }

      yAnterior = y;
      agenda();
    },
    { passive: true }
  );

  addEventListener(
    'touchstart',
    function () {
      dedoNaTela = true;
      ultimoAjuste = -1;
      clearTimeout(temporizador);
    },
    { passive: true, capture: true }
  );

  ['touchend', 'touchcancel'].forEach(function (tipo) {
    addEventListener(
      tipo,
      function (evento) {
        dedoNaTela = evento.touches.length > 0;
        if (!dedoNaTela) {
          agenda();
        }
      },
      { passive: true, capture: true }
    );
  });
})();
