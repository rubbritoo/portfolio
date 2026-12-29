// Galeria do projeto: arrastar, rolar de lado, setas do teclado, botões ou miniaturas. Tocar na
// peça da frente amplia; tocar na seguinte traz para a frente.
(function () {
  const mostra = document.querySelector('.mostra');
  if (!mostra) {
    return;
  }

  const trilha = mostra.querySelector('.trilha');
  const pecas = [].slice.call(trilha.children);
  const botaoAntes = mostra.querySelector('.antes');
  const botaoDepois = mostra.querySelector('.depois');
  const contador = mostra.querySelector('.passos span');
  const legenda = mostra.querySelector('.da-peca');
  const miniaturas = mostra.querySelector('.miudas');
  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let atual = -1;
  let temporizador = 0;
  const botoes = [];

  // ---------- miniaturas ----------
  pecas.forEach(function (peca, i) {
    const imagemDaPeca = peca.querySelector('img');
    const botao = document.createElement('button');
    const miniatura = document.createElement('img');
    botao.type = 'button';

    botao.setAttribute(
      'aria-label',
      (i + 1) + '. ' + (peca.dataset.t
        || (document.documentElement.lang === 'en' ? 'Opening' : 'Abertura'))
    );

    miniatura.src = peca.dataset.mini
      || (imagemDaPeca ? imagemDaPeca.currentSrc || imagemDaPeca.src : '');

    miniatura.alt = '';
    miniatura.loading = 'lazy';
    botao.appendChild(miniatura);

    botao.addEventListener('click', function () {
      vaiPara(i);
    });

    miniaturas.appendChild(botao);
    botoes.push(botao);
  });

  // ---------- posição atual, legenda e botões ----------
  // folga no fim, para a última peça também chegar à frente
  function ajustaFolga() {
    trilha.style.setProperty(
      '--folga',
      Math.max(
        0,
        trilha.clientWidth
          - pecas[pecas.length - 1].offsetWidth
          - parseFloat(getComputedStyle(trilha).columnGap || 0)
      ) + 'px'
    );
  }

  function vaiPara(indice) {
    indice = Math.max(0, Math.min(pecas.length - 1, indice));

    trilha.scrollTo({
      left: pecas[indice].offsetLeft - pecas[0].offsetLeft,
      behavior: semMovimento ? 'instant' : 'smooth',
    });
  }

  function escreveLegenda() {
    const peca = pecas[atual];
    const titulo = legenda.querySelector('h2');
    const explicacao = legenda.querySelector('p');
    titulo.textContent = peca.dataset.t || '';
    explicacao.textContent = peca.dataset.p || '';
    explicacao.hidden = !peca.dataset.p;
    mostra.classList.toggle('no-detalhe', atual > 0);
    legenda.classList.remove('sai');
  }

  function atualizaAtual() {
    const rolagem = trilha.scrollLeft;
    let maisPerto = 0;
    let menorDistancia = 1e9;

    pecas.forEach(function (peca, i) {
      const distancia = Math.abs(peca.offsetLeft - pecas[0].offsetLeft - rolagem);
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        maisPerto = i;
      }
    });

    if (maisPerto === atual) {
      return;
    }

    const anterior = atual;
    atual = maisPerto;
    contador.textContent = maisPerto + 1 + (document.documentElement.lang === 'en' ? ' of ' : ' de ') + pecas.length;
    botaoAntes.disabled = !maisPerto;
    botaoDepois.disabled = maisPerto === pecas.length - 1;

    botoes.forEach(function (botao, i) {
      if (i === maisPerto) {
        botao.setAttribute('aria-current', 'true');
      } else {
        botao.removeAttribute('aria-current');
      }
    });

    const botaoAtual = botoes[maisPerto];

    miniaturas.scrollTo({
      left: botaoAtual.offsetLeft - miniaturas.offsetLeft - miniaturas.clientWidth / 2 + 26,
      behavior: semMovimento || anterior < 0 ? 'instant' : 'smooth',
    });

    clearTimeout(temporizador);
    if (anterior < 0 || semMovimento) {
      escreveLegenda();
    } else {
      legenda.classList.add('sai');
      temporizador = setTimeout(escreveLegenda, 160);
    }
  }

  trilha.addEventListener('scroll', atualizaAtual, { passive: true });

  addEventListener('resize', function () {
    const guardada = atual;
    ajustaFolga();

    trilha.scrollTo({
      left: pecas[guardada].offsetLeft - pecas[0].offsetLeft,
      behavior: 'instant',
    });
  });

  botaoAntes.addEventListener('click', function () {
    vaiPara(atual - 1);
  });

  botaoDepois.addEventListener('click', function () {
    vaiPara(atual + 1);
  });

  addEventListener('keydown', function (evento) {
    if (evento.altKey
      || evento.metaKey
      || evento.ctrlKey
      || /^(VIDEO|INPUT)$/.test(evento.target.tagName)
      || mostra.getBoundingClientRect().bottom < innerHeight * 0.4) {
      return;
    }

    const sentido = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (sentido) {
      evento.preventDefault();
      if (lupa.open) {
        lupa.close();
      }

      vaiPara(atual + sentido);
    }
  });

  // arrastar com o mouse; no toque, a rolagem do próprio aparelho
  // ---------- arraste com o mouse ----------
  let ponteiroX = null;
  let rolagemInicial = 0;
  let distanciaArrastada = 0;

  trilha.addEventListener('pointerdown', function (evento) {
    distanciaArrastada = 0;
    if (evento.pointerType !== 'mouse'
      || evento.button
      || evento.target.tagName === 'VIDEO') {
      return;
    }

    ponteiroX = evento.clientX;
    rolagemInicial = trilha.scrollLeft;
  });

  addEventListener('pointermove', function (evento) {
    if (ponteiroX === null) {
      return;
    }

    distanciaArrastada = Math.abs(evento.clientX - ponteiroX);
    if (distanciaArrastada > 4) {
      trilha.classList.add('pega');
      trilha.scrollLeft = rolagemInicial - (evento.clientX - ponteiroX);
    }
  });

  ['pointerup', 'pointercancel'].forEach(function (tipo) {
    addEventListener(tipo, function (evento) {
      if (ponteiroX === null) {
        return;
      }

      const arrasto = ponteiroX - evento.clientX;
      ponteiroX = null;
      if (!trilha.classList.contains('pega')) {
        return;
      }

      let maisPerto = 0;
      let menorDistancia = 1e9;
      const alvo = trilha.scrollLeft + Math.sign(arrasto) * 90;

      pecas.forEach(function (peca, i) {
        const distancia = Math.abs(peca.offsetLeft - pecas[0].offsetLeft - alvo);
        if (distancia < menorDistancia) {
          menorDistancia = distancia;
          maisPerto = i;
        }
      });

      vaiPara(maisPerto);

      setTimeout(
        function () {
          trilha.classList.remove('pega');
        },
        semMovimento ? 0 : 420
      );
    });
  });

  // ---------- imagem ampliada ----------
  var lupa = document.createElement('dialog');
  lupa.className = 'lupa';

  lupa.setAttribute(
    'aria-label',
    document.documentElement.lang === 'en' ? 'Enlarged image' : 'Imagem ampliada'
  );

  lupa.innerHTML = '<img alt=""><button type="button" class="botao">'
    + (document.documentElement.lang === 'en' ? 'Close' : 'Fechar') + '</button>';

  document.body.appendChild(lupa);

  lupa.addEventListener('click', function () {
    lupa.close();
  });

  lupa.addEventListener('close', function () {
    document.documentElement.classList.remove('com-ampliada');
  });

  trilha.addEventListener('click', function (evento) {
    const peca = evento.target.closest('figure');
    if (!peca || distanciaArrastada > 4 || evento.target.tagName === 'VIDEO') {
      return;
    }

    const indice = pecas.indexOf(peca);
    if (indice !== atual) {
      vaiPara(indice);
      return;
    }

    if (!peca.hasAttribute('data-so')) {
      vaiPara(atual + 1);
      return;
    }

    const imagem = peca.querySelector('img');
    const imagemAmpliada = lupa.querySelector('img');
    imagemAmpliada.src = imagem.src;
    imagemAmpliada.alt = imagem.alt;
    imagemAmpliada.style.setProperty('--w', imagem.getAttribute('width'));
    document.documentElement.classList.add('com-ampliada');
    lupa.showModal();
  });

  ajustaFolga();
  atualizaAtual();
  if (document.fonts) {
    document.fonts.ready.then(ajustaFolga);
  }
})();

// lista no fim: apontar um nome põe a tela dele no aparelho
(function () {
  const lista = document.querySelector('.escolha');
  if (!lista) {
    return;
  }

  const nomes = [].slice.call(lista.querySelectorAll('li a'));
  const telas = [].slice.call(lista.querySelectorAll('.disp img'));
  const linkDaTela = lista.querySelector('.toque');
  const endereco = lista.querySelector('.topo-nav span');

  nomes.forEach(function (nome, i) {
    const mostraTela = function () {
      nomes.forEach(function (outro, j) {
        outro.classList.toggle('ve', j === i);
        telas[j].classList.toggle('ve', j === i);
      });

      linkDaTela.href = nome.href;
      if (endereco) {
        endereco.textContent = nome.dataset.e;
      }
    };

    nome.addEventListener('pointerenter', mostraTela);
    nome.addEventListener('focus', mostraTela);
  });
})();

// volta no topo: leva ao lugar de onde o projeto foi aberto e, quando dá, ao ponto exato em que
// a pessoa estava
(function () {
  const emIngles = document.documentElement.lang === 'en';
  const botaoVolta = document.querySelector('.volta-topo');
  let origem = '';
  const referencia = document.referrer;
  if (!botaoVolta) {
    return;
  }

  try {
    origem = sessionStorage.origem || '';
  } catch (erro) {}

  let destino = {
    galeria: [emIngles ? 'Back to the gallery' : 'Voltar à galeria', '../galeria'],
    todos: [
      emIngles ? 'Back to all websites' : 'Voltar a todos os sites',
      '../todos',
    ],
    inicio: [emIngles ? 'Back to the home page' : 'Voltar à página inicial', '../#tambem'],
  }[origem];

  if (!destino) {
    destino = document.querySelector('.de-site')
      ? [emIngles ? 'All websites' : 'Todos os sites', '../todos']
      : null;
  }

  if (destino) {
    botaoVolta.querySelector('span').textContent = destino[0];
    botaoVolta.setAttribute('href', destino[1]);
  }

  if (origem
    && referencia.indexOf(location.origin + '/') === 0
    && referencia.indexOf('/projetos/') < 0 && history.length > 1) {
    botaoVolta.addEventListener('click', function (evento) {
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey) {
        return;
      }

      evento.preventDefault();
      history.back();
    });
  }
})();
