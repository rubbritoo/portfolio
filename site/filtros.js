// Galeria da inicial: menu de filtros no canto de baixo, parede curva ou grade, e peça ampliada
// ao clicar. As peças vêm de galeria.html (a lista completa) e são buscadas pouco antes de a
// parede aparecer.
(function () {
  const previa = document.querySelector('.previa');
  if (!previa || !window.parede || !window.fetch) {
    return;
  }

  const menu = previa.querySelector('.escolhe');
  const botao = menu.querySelector('.abre-filtros');
  const rotulo = botao.querySelector('span');
  const opcoes = [].slice.call(menu.querySelectorAll('[data-c]'));
  const botaoModo = menu.querySelector('.troca-modo');
  const grade = previa.querySelector('.grade');
  let busca = null;
  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const emIngles = document.documentElement.lang === 'en';

  const traduz = function (pt, en) {
    return emIngles ? en : pt;
  };

  let tipo = 'tudo';
  let emGrade = false;
  let pecas = [];
  let pedidoAtual = 0;
  let telaEstreita = innerWidth < 760;

  // ---------- lista de peças ----------
  function buscaPecas() {
    return busca
      || (busca = fetch('galeria').then(function (resposta) {
        if (!resposta.ok) {
          throw 0;
        }

        return resposta.text();
      }).then(function (codigo) {
        return [].map.call(
          new DOMParser().parseFromString(codigo, 'text/html').querySelectorAll('.parede>a'),
          function (link) {
            const img = link.querySelector('img');

            return {
              categoria: link.dataset.c,
              miniatura: img.getAttribute('src'),
              largura: img.width,
              altura: img.height,
              titulo: img.alt,
              arquivo: link.getAttribute('href'),
              video: link.dataset.v,
              pagina: link.dataset.p,
              marca: link.querySelector('b').textContent,
              credito: link.dataset.r,
            };
          }
        );
      }).catch(function (erro) {
        busca = null;
        throw erro;
      }));
  }

  // ---------- menu de filtros ----------
  let nomeAtual = traduz('Filtrar a galeria', 'Filter the gallery');
  const telaLarga = matchMedia('(min-width:1240px)');

  function abreMenu(aberto) {
    rotulo.textContent = aberto && telaLarga.matches
      ? traduz('Filtrar a galeria', 'Filter the gallery')
      : nomeAtual;

    menu.classList.toggle('aberto', aberto);
    botao.setAttribute('aria-expanded', aberto);
  }

  botao.addEventListener('click', function () {
    abreMenu(!menu.classList.contains('aberto'));
  });

  addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape'
      && menu.classList.contains('aberto')
      && !document.querySelector('dialog[open]')) {
      abreMenu(false);
      botao.focus({ preventScroll: true });
    }
  });

  // no computador o filtro continua aberto; no celular ele cobre as peças, então fecha assim
  // que a pessoa escolhe
  const menuCobrePecas = matchMedia('(max-width:900px),(pointer:coarse)');

  function fechaSeCobre() {
    if (menuCobrePecas.matches) {
      abreMenu(false);
    }
  }

  // ---------- parede e grade ----------
  function criaFigura(peca, comoBotao) {
    const figura = document.createElement(comoBotao ? 'button' : 'figure');
    const img = document.createElement('img');
    const legenda = document.createElement(comoBotao ? 'span' : 'figcaption');
    const credito = document.createElement('small');
    img.decoding = 'async';
    img.setAttribute('data-pin-nopin', 'true');
    img.width = peca.largura;
    img.height = peca.altura;
    img.alt = '';
    if (comoBotao) {
      figura.type = 'button';
      figura.setAttribute('aria-label', traduz('Ampliar ', 'Enlarge ') + peca.titulo);
      img.loading = 'lazy';
      img.src = peca.miniatura;
    } else {
      img.dataset.src = peca.miniatura;
    }

    figura.peca = peca;
    legenda.textContent = peca.marca;
    credito.textContent = peca.credito
      .replace('Em parceria com', 'Com')
      .replace('In partnership with', 'With')
      .replace(/ (Marketing|Solutions)/, '');
    legenda.appendChild(credito);
    figura.appendChild(img);
    figura.appendChild(legenda);
    return figura;
  }

  // cada peça entra uma vez: poucas ficam em uma linha só, muitas alongam as colunas, que andam
  // na vertical
  function montaColunas(lista) {
    const maximo = telaEstreita ? 12 : 24;
    const porColuna = Math.max(telaEstreita ? 2 : 1, Math.min(5, Math.floor(lista.length / 8)));
    const quantas = Math.min(maximo, Math.ceil(lista.length / porColuna));
    const colunas = [];

    for (let coluna = 0; coluna < quantas; coluna++) {
      const moldura = document.createElement('div');
      const faixa = document.createElement('div');
      moldura.className = 'pv';

      for (let indice = coluna; indice < lista.length; indice += quantas) {
        faixa.appendChild(criaFigura(lista[indice]));
      }

      moldura.appendChild(faixa);
      colunas.push(moldura);
    }

    return colunas;
  }

  function desenha() {
    previa.classList.toggle('em-grade', emGrade);
    grade.hidden = !emGrade;

    botaoModo.textContent = emGrade
      ? traduz('Ver na parede curva', 'View on the curved wall')
      : traduz('Ver em grade', 'View as grid');

    grade.textContent = '';
    if (emGrade) {
      pecas.forEach(function (peca) {
        grade.appendChild(criaFigura(peca, true));
      });
    } else {
      window.parede.troca(montaColunas(pecas));
    }
  }

  function yDaGaleria() {
    const curso = previa.closest('.galeria-casa').querySelector('.curso');

    return emGrade || semMovimento
      ? previa.getBoundingClientRect().top + scrollY
      : curso.getBoundingClientRect().top + scrollY - previa.offsetHeight + innerHeight * 0.05;
  }

  function aplicaFiltro(destino) {
    const estePedido = ++pedidoAtual;

    opcoes.forEach(function (opcao) {
      opcao.setAttribute('aria-pressed', opcao.dataset.c === tipo);
      if (opcao.dataset.c === tipo) {
        nomeAtual = tipo === 'tudo'
          ? traduz('Filtrar a galeria', 'Filter the gallery')
          : opcao.textContent;
      }
    });

    if (!(menu.classList.contains('aberto') && telaLarga.matches)) {
      rotulo.textContent = nomeAtual;
    }

    previa.classList.add('troca');

    return Promise.all(
      [
        buscaPecas(),
        new Promise(function (pronto) {
          setTimeout(pronto, semMovimento ? 0 : 240);
        }),
      ]
    ).then(function (resultado) {
      if (estePedido !== pedidoAtual) {
        return;
      }

      pecas = resultado[0].filter(function (peca) {
        return tipo === 'tudo' || peca.categoria === tipo;
      });

      desenha();
      if (destino !== undefined) {
        scrollTo({ top: destino === true ? yDaGaleria() : destino, behavior: 'instant' });
      }

      requestAnimationFrame(function () {
        previa.classList.remove('troca');
      });
    }).catch(function () {
      location.href = 'galeria' + (tipo === 'tudo' ? '' : '#' + tipo);
    });
  }

  opcoes.forEach(function (opcao) {
    opcao.addEventListener('click', function (e) {
      tipo = opcao.dataset.c;
      aplicaFiltro(emGrade ? true : undefined);
      fechaSeCobre();
    });
  });

  botaoModo.addEventListener('click', function (e) {
    emGrade = !emGrade;
    aplicaFiltro(true);
    fechaSeCobre();
  });

  addEventListener('resize', function () {
    if (innerWidth < 760 !== telaEstreita) {
      telaEstreita = !telaEstreita;
      if (pecas.length && !emGrade) {
        desenha();
      }
    }
  });

  // voltou de um projeto aberto por aqui: mesmo filtro, mesmo modo, mesmo ponto
  const vistaSalva = history.state && history.state.vista;
  if (vistaSalva) {
    tipo = vistaSalva.tipo;
    emGrade = vistaSalva.grade;
    aplicaFiltro(vistaSalva.y);
  } else {
    new IntersectionObserver(
      function (entradas, observador) {
        if (!entradas[0].isIntersecting) {
          return;
        }

        observador.disconnect();
        if (pecas.length) {
          return;
        }

        buscaPecas().then(function (lista) {
          if (pecas.length || pedidoAtual) {
            return;
          }

          pecas = lista;
          desenha();
        }).catch(function () {});
      },
      { rootMargin: '250% 0px' }
    ).observe(previa);
  }

  // peça ampliada, com as vizinhas do mesmo filtro
  // ---------- peça ampliada, com as vizinhas do mesmo filtro ----------
  const janela = document.createElement('dialog');
  let aberta = 0;
  janela.className = 'amplia';
  janela.setAttribute('aria-label', traduz('Peça ampliada', 'Enlarged piece'));

  janela.innerHTML = [
    '<div class="cena-peca"></div>',
    '<div class="faixa">',
    '<p aria-live="polite"></p>',
    '<button type="button" class="seta-a" data-v="-1" aria-label="' + traduz('Peça anterior', 'Previous piece') + '">',
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3.5M9 4.5 3.5 10 9 15.5"/></svg>',
    '</button>',
    '<button type="button" class="seta-a" data-v="1" aria-label="' + traduz('Próxima peça', 'Next piece') + '">',
    '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13.5M11 4.5l5.5 5.5-5.5 5.5"/></svg>',
    '</button>',
    '<a>' + traduz('Ver o projeto', 'View project') + '</a>',
    '<button type="button" class="volta-g" data-v="0">' + traduz('Voltar à galeria', 'Back to the gallery') + '</button>',
    '</div>',
  ].join('');

  document.body.appendChild(janela);
  const palco = janela.firstChild;
  const legenda = janela.querySelector('p');
  const linkProjeto = janela.querySelector('a');

  function mostra(indice) {
    aberta = (indice + pecas.length) % pecas.length;
    const peca = pecas[aberta];
    const midia = document.createElement(peca.video ? 'video' : 'img');
    midia.setAttribute('data-pin-nopin', 'true');
    if (peca.video) {
      midia.controls = true;
      midia.loop = true;
      midia.playsInline = true;
      midia.poster = peca.arquivo;
      midia.setAttribute('aria-label', peca.titulo);
    } else {
      midia.alt = peca.titulo;
    }

    midia.src = peca.video || peca.arquivo;
    palco.textContent = '';
    palco.appendChild(midia);
    legenda.textContent = peca.titulo + '. ' + peca.credito + '.';
    linkProjeto.hidden = !peca.pagina;
    if (peca.pagina) {
      linkProjeto.href = peca.pagina;
    }
  }

  function amplia(peca) {
    const indice = pecas.indexOf(peca);
    if (indice < 0 || !janela.showModal) {
      return;
    }

    mostra(indice);
    document.documentElement.classList.add('com-ampliada');
    janela.showModal();
    janela.querySelector('[data-v="1"]').focus();
  }

  window.parede.clique = function (figura) {
    if (figura.peca) {
      amplia(figura.peca);
    }
  };

  grade.addEventListener('click', function (evento) {
    const figura = evento.target.closest('button');
    if (figura) {
      amplia(figura.peca);
    }
  });

  janela.addEventListener('click', function (evento) {
    const controle = evento.target.closest('[data-v]');
    if (controle) {
      if (+controle.dataset.v) {
        mostra(aberta + +controle.dataset.v);
      } else {
        janela.close();
      }
    } else if (evento.target === palco) {
      janela.close();
    }
  });

  janela.addEventListener('keydown', function (evento) {
    const sentido = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (sentido && evento.target.tagName !== 'VIDEO') {
      evento.preventDefault();
      mostra(aberta + sentido);
    }
  });

  linkProjeto.addEventListener('click', function (evento) {
    if (!evento.metaKey && !evento.ctrlKey) {
      history.replaceState({ vista: { tipo: tipo, grade: emGrade, y: Math.round(scrollY) } }, '');
    }
  });

  janela.addEventListener('close', function () {
    palco.textContent = '';
    document.documentElement.classList.remove('com-ampliada');
  });
})();
