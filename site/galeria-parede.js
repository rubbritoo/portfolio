// Página da galeria: parede curva que gira com a rolagem ou grade, filtros por tipo e por marca,
// e peça ampliada.
(function () {
  // idioma da página: os textos dos botões seguem o lang do html
  const emIngles = document.documentElement.lang === 'en';

  const traduz = function (pt, en) {
    return emIngles ? en : pt;
  };

  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // celular e tablet: mesma animação, com menos trabalho por quadro
  const leve = matchMedia('(max-width:760px),(pointer:coarse)').matches;
  if (leve) {
    document.documentElement.classList.add('leve');
  }

  // vídeo da peça ampliada: toca só quando aparece
  function tocaQuandoAparece(video) {
    new IntersectionObserver(
      function (entradas) {
        if (entradas[0].isIntersecting) {
          video.play().catch(function () {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 }
    ).observe(video);
  }

  // galeria: parede curva que gira com a rolagem, ou grade simples
  const parede = document.querySelector('.parede');
  if (parede) {
    // ---------- elementos e estado ----------
    const links = [].slice.call(parede.querySelectorAll('a'));
    const botoesFiltro = [].slice.call(document.querySelectorAll('.filtros button'));
    const seletorMarca = document.querySelector('.marcaf select');
    const janela = document.querySelector('dialog');
    const imagem = janela.querySelector('img');
    const video = janela.querySelector('video');
    const legenda = janela.querySelector('p');
    const linkProjeto = janela.querySelector('.barra a');
    let atual = 0;
    let tipo = 'tudo';
    const volta = document.querySelector('.volta');
    const palco = volta.querySelector('.palco');
    const roda = volta.querySelector('.roda');
    const botaoModo = document.querySelector('.troca-modo');
    const botaoPausa = volta.querySelector('.para');
    const secao = document.querySelector('.galeria');
    let curva = !semMovimento;
    let emMovimento = !semMovimento;
    let medidas = null;
    let colunasVivas = {};
    let quadroPedido = 0;
    let quadroAnterior = 0;
    let tempo = 0;
    let mouseX = 0;
    let mouseY = 0;
    let inclinaX = 0;
    let inclinaY = 0;
    let posicao = 0;
    let visivel = false;

    // ---------- filtros por tipo e por marca ----------
    function visiveis() {
      return links.filter(function (link) {
        return !link.hidden;
      });
    }

    function filtra() {
      links.forEach(function (link) {
        link.hidden = tipo !== 'tudo' && link.dataset.c !== tipo
          || !!seletorMarca.value && link.dataset.m !== seletorMarca.value;
      });

      botoesFiltro.forEach(function (botao) {
        botao.setAttribute('aria-pressed', botao.dataset.c === tipo);

        botao.disabled = !!seletorMarca.value
          && botao.dataset.c !== 'tudo'
          && !links.some(function (link) {
            return link.dataset.m === seletorMarca.value
              && link.dataset.c === botao.dataset.c;
          });
      });

      [].forEach.call(seletorMarca.options, function (opcao) {
        opcao.disabled = !!opcao.value && tipo !== 'tudo' && !links.some(function (link) {
          return link.dataset.m === opcao.value && link.dataset.c === tipo;
        });
      });

      monta();
    }

    // ---------- montagem da parede ----------
    function monta() {
      const lista = visiveis();
      const usaCurva = curva && lista.length >= 14;
      botaoModo.hidden = semMovimento || lista.length < 14;

      botaoModo.textContent = curva
        ? traduz('Ver em grade', 'View as grid')
        : traduz('Ver na parede curva', 'View on the curved wall');

      secao.classList.toggle('curva', usaCurva);
      volta.hidden = !usaCurva;

      for (const indice in colunasVivas) {
        colunasVivas[indice].remove();
      }

      colunasVivas = {};
      medidas = null;
      if (!usaCurva) {
        return;
      }

      const largura = palco.clientWidth;
      const altura = palco.clientHeight;
      const telaEstreita = largura < 760;
      const perspectiva = largura * (telaEstreita ? 0.8 : 0.62);
      const raio = perspectiva * 0.85;
      const passo = (telaEstreita ? 32 : 15.5) * Math.PI / 180;
      const larguraColuna = 2 * raio * Math.tan(passo / 2) - (telaEstreita ? 12 : 18);
      const colunas = [];
      let alturaAlvo = altura * 1.25;

      // no máximo uma volta completa: as peças que sobram alongam as colunas
      const colunasPorVolta = Math.floor(2 * Math.PI / passo);

      const total = lista.reduce(
        function (soma, link) {
          const img = link.querySelector('img');

          return soma + Math.round(larguraColuna / Math.min(1.8, img.width / img.height)) + 50
            + (telaEstreita ? 14 : 22);
        },
        0
      );

      alturaAlvo = Math.max(alturaAlvo, total / colunasPorVolta);
      if (lista.length / 5 < 9) {
        alturaAlvo = 0;
      }

      const porColuna = Math.max(1, Math.floor(lista.length / 9));
      let pecas = [];
      let alturaColuna = 0;

      lista.forEach(function (link) {
        const img = link.querySelector('img');

        const alturaPeca = Math.round(larguraColuna / Math.min(1.8, img.width / img.height)) + 50
          + (telaEstreita ? 14 : 22);

        pecas.push({ link: link, altura: alturaPeca, topo: alturaColuna });
        alturaColuna += alturaPeca;
        if (alturaAlvo ? alturaColuna >= alturaAlvo : pecas.length >= porColuna) {
          colunas.push({ pecas: pecas, altura: alturaColuna });
          pecas = [];
          alturaColuna = 0;
        }
      });

      if (pecas.length) {
        colunas.push({ pecas: pecas, altura: alturaColuna });
      }

      palco.style.perspective = perspectiva + 'px';

      medidas = {
        largura: largura,
        alturaTela: altura,
        raio: raio,
        passo: passo,
        larguraColuna: larguraColuna,
        colunas: colunas,
        rolagemPorColuna: telaEstreita ? 200 : 230,
      };

      volta.style.height = altura + colunas.length * medidas.rolagemPorColuna + 'px';
      pedeQuadro();
    }

    function criaColuna(indice) {
      const quantas = medidas.colunas.length;
      const dados = medidas.colunas[((indice % quantas) + quantas) % quantas];
      const aro = document.createElement('div');
      const faixa = document.createElement('div');
      const repeticoes = Math.ceil(medidas.alturaTela * 1.6 / dados.altura) + 1;
      aro.className = 'aro';
      aro.appendChild(faixa);
      aro.style.width = medidas.larguraColuna + 'px';
      aro.style.left = -medidas.larguraColuna / 2 + 'px';
      aro.dados = dados;
      aro.faixa = faixa;

      for (let repeticao = 0; repeticao < repeticoes; repeticao++) {
        dados.pecas.forEach(function (peca) {
          const img = peca.link.querySelector('img');
          const marca = peca.link.querySelector('b').textContent;
          const figura = document.createElement('figure');
          const foto = document.createElement('img');
          const legendaFigura = document.createElement('figcaption');
          const credito = document.createElement('small');
          foto.dataset.src = img.getAttribute('src');
          foto.dataset.pinNopin = 'true';
          if (Math.abs(indice - posicao) < 1) {
            foto.fetchPriority = 'high';
          }

          foto.alt = '';
          foto.draggable = false;
          foto.style.height = Math.round(medidas.larguraColuna / Math.min(1.8, img.width / img.height)) + 'px';
          legendaFigura.textContent = marca;
          credito.textContent = peca.link.dataset.r
            .replace('Em parceria com', 'Com')
            .replace('In partnership with', 'With')
            .replace(/ (Marketing|Solutions)/, '');
          legendaFigura.appendChild(credito);
          figura.appendChild(foto);
          figura.appendChild(legendaFigura);
          figura.style.top = repeticao * dados.altura + peca.topo + 'px';
          figura.link = peca.link;
          figura.topoNaColuna = repeticao * dados.altura + peca.topo;
          figura.altura = peca.altura;
          figura.visivel = false;
          figura.style.display = 'none';
          figura.foto = foto;
          faixa.appendChild(figura);
        });
      }

      aro.figuras = [].slice.call(faixa.children);
      aro.ultimoTopo = 1e9;
      roda.appendChild(aro);
      return aro;
    }

    // ---------- animação ----------
    function quadro(agora) {
      quadroPedido = 0;
      if (!medidas) {
        return;
      }

      const intervalo = Math.min(60, agora - quadroAnterior);
      quadroAnterior = agora;
      if (emMovimento) {
        tempo += intervalo / 1000;
      }

      const alvo = Math.max(
        0,
        Math.min(
          1,
          -volta.getBoundingClientRect().top / (volta.offsetHeight - medidas.alturaTela)
        )
      ) * medidas.colunas.length;

      posicao += (alvo - posicao) * (Math.abs(alvo - posicao) > 3 ? 1 : 0.09);
      inclinaX += (mouseX - inclinaX) * 0.06;
      inclinaY += (mouseY - inclinaY) * 0.06;

      roda.style.transform = 'translateZ(' + medidas.raio + 'px) rotateX(' + (inclinaY * -2.5).toFixed(3) + 'deg) rotateY('
        + (inclinaX * 3.5).toFixed(3) + 'deg)';

      const alcance = 62 * Math.PI / 180 / medidas.passo;
      const primeira = Math.ceil(posicao - alcance);
      const ultima = Math.floor(posicao + alcance);

      for (const indice in colunasVivas) {
        if (indice < primeira || indice > ultima) {
          colunasVivas[indice].remove();
          delete colunasVivas[indice];
        }
      }

      for (let indice = primeira; indice <= ultima; indice++) {
        const aro = colunasVivas[indice] || (colunasVivas[indice] = criaColuna(indice));
        const angulo = (indice - posicao) * medidas.passo;
        const alturaLaco = aro.dados.altura;

        const deslocamento = ((tempo * (14 + (Math.abs(indice) % 3) * 5) * (indice % 2 ? 1 : -1) + Math.abs(indice) * 137) % alturaLaco
          + alturaLaco) % alturaLaco;

        aro.style.transform = 'rotateY(' + (-angulo).toFixed(5) + 'rad) translateZ(' + -medidas.raio + 'px)';
        const topo = -medidas.alturaTela * 0.8 - alturaLaco + deslocamento;
        aro.faixa.style.transform = 'translateY(' + topo.toFixed(1) + 'px)';

        // só as peças perto da tela ficam desenhadas
        if (Math.abs(topo - aro.ultimoTopo) > 60) {
          aro.ultimoTopo = topo;

          aro.figuras.forEach(function (figura) {
            const perto = topo + figura.topoNaColuna + figura.altura > -medidas.alturaTela * 0.8 - 160
              && topo + figura.topoNaColuna < medidas.alturaTela * 0.8 + 160;

            if (perto
              && !figura.foto.src
              && topo + figura.topoNaColuna + figura.altura > -medidas.alturaTela * 0.5 - 130
              && topo + figura.topoNaColuna < medidas.alturaTela * 0.5 + 130) {
              figura.foto.src = figura.foto.dataset.src;
            }

            if (perto !== figura.visivel) {
              figura.visivel = perto;
              figura.style.display = perto ? '' : 'none';
            }
          });
        }
      }

      if (visivel && !janela.open) {
        quadroPedido = requestAnimationFrame(quadro);
      }
    }

    function pedeQuadro() {
      if (!quadroPedido && medidas) {
        quadroPedido = requestAnimationFrame(quadro);
      }
    }

    // ---------- eventos da parede ----------
    new IntersectionObserver(function (entradas) {
      visivel = entradas[0].isIntersecting;
      if (visivel) {
        pedeQuadro();
      }
    }).observe(volta);

    let larguraAnterior = innerWidth;

    addEventListener('resize', function () {
      if (innerWidth !== larguraAnterior) {
        larguraAnterior = innerWidth;
        monta();
      }
    });

    botaoModo.addEventListener('click', function () {
      curva = !curva;
      monta();
      scrollTo({ top: 0, behavior: 'instant' });
    });

    botaoPausa.addEventListener('click', function () {
      emMovimento = !emMovimento;

      botaoPausa.textContent = emMovimento
        ? traduz('Pausar movimento', 'Pause motion')
        : traduz('Retomar movimento', 'Resume motion');
    });

    // atalhos: saltam direto, sem girar a parede pelo caminho
    volta.querySelector('.ir-filtros').addEventListener('click', function () {
      scrollTo({ top: 0, behavior: 'instant' });
      (document.querySelector('.filtros [aria-pressed=true]') || botaoModo).focus({ preventScroll: true });
    });

    volta.querySelector('.ir-contato').addEventListener('click', function (evento) {
      evento.preventDefault();
      const contato = document.getElementById('contato');
      scrollTo({ top: contato.getBoundingClientRect().top + scrollY, behavior: 'instant' });
      contato.querySelector('a').focus({ preventScroll: true });
    });

    // arrastar gira a parede; um clique sem arrasto abre a peça
    let ponteiroX = null;
    let distancia = 0;

    palco.addEventListener('pointerdown', function (evento) {
      if (evento.button || evento.target.closest('.sair')) {
        return;
      }

      ponteiroX = evento.clientX;
      distancia = 0;
    });

    addEventListener('pointermove', function (evento) {
      if (evento.pointerType === 'mouse' && emMovimento) {
        mouseX = evento.clientX / innerWidth - 0.5;
        mouseY = evento.clientY / innerHeight - 0.5;
      }

      if (ponteiroX === null || !medidas) {
        return;
      }

      const passoX = evento.clientX - ponteiroX;
      ponteiroX = evento.clientX;
      distancia += Math.abs(passoX);
      if (distancia > 5) {
        palco.classList.add('pega');

        scrollBy({
          top: -passoX * medidas.rolagemPorColuna / medidas.larguraColuna,
          behavior: 'instant',
        });
      }
    });

    ['pointerup', 'pointercancel'].forEach(function (tipoEvento) {
      addEventListener(tipoEvento, function () {
        ponteiroX = null;
        palco.classList.remove('pega');
      });
    });

    palco.addEventListener('click', function (evento) {
      const figura = evento.target.closest('figure');
      if (figura && distancia <= 5) {
        abre(figura.link);
      }
    });

    botoesFiltro.forEach(function (botao) {
      botao.addEventListener('click', function () {
        tipo = botao.dataset.c;
        filtra();
        history.replaceState({ filtro: tipo }, '', location.pathname);
      });
    });

    seletorMarca.addEventListener('change', filtra);
    const pedido = location.hash.slice(1) || (history.state && history.state.filtro);
    if (botoesFiltro.some(function (botao) {
      return botao.dataset.c === pedido;
    })) {
      tipo = pedido;
      history.replaceState({ filtro: tipo }, '', location.pathname);
    }

    // ---------- peça ampliada ----------
    function mostra(indice) {
      const lista = visiveis();
      atual = (indice + lista.length) % lista.length;
      const link = lista[atual];
      const titulo = link.querySelector('img').alt;
      const enderecoVideo = link.dataset.v;
      imagem.hidden = !!enderecoVideo;
      video.hidden = !enderecoVideo;
      video.pause();
      if (enderecoVideo) {
        video.src = enderecoVideo;
        video.poster = link.href;
        video.setAttribute('aria-label', titulo);
      } else {
        video.removeAttribute('src');
        imagem.src = link.href;
        imagem.alt = titulo;
      }

      legenda.textContent = titulo + '. ' + link.dataset.r + '.';
      linkProjeto.hidden = !link.dataset.p;
      if (link.dataset.p) {
        linkProjeto.href = link.dataset.p;
      }
    }

    function abre(link) {
      if (!janela.showModal) {
        location.href = link.href;
        return;
      }

      mostra(visiveis().indexOf(link));
      janela.showModal();
    }

    links.forEach(function (link) {
      link.addEventListener('click', function (evento) {
        if (evento.metaKey || evento.ctrlKey || !janela.showModal) {
          return;
        }

        evento.preventDefault();
        abre(link);
      });
    });

    janela.querySelector('[data-v="-1"]').onclick = function () {
      mostra(atual - 1);
    };

    janela.querySelector('[data-v="1"]').onclick = function () {
      mostra(atual + 1);
    };

    janela.querySelector('[data-v="0"]').onclick = function () {
      janela.close();
    };

    janela.addEventListener('keydown', function (evento) {
      if (evento.target === video) {
        return;
      }

      if (evento.key === 'ArrowLeft') {
        mostra(atual - 1);
      }

      if (evento.key === 'ArrowRight') {
        mostra(atual + 1);
      }
    });

    // popup: a galeria para atrás do desfoque; clicar fora da arte fecha
    janela.addEventListener('click', function (evento) {
      if (evento.target === janela || evento.target.matches('.visor,figure')) {
        janela.close();
      }
    });

    janela.addEventListener('close', function () {
      video.pause();
      quadroAnterior = performance.now();
      pedeQuadro();
      const lista = visiveis();
      if (medidas) {
        botaoModo.focus({ preventScroll: true });
      } else if (lista[atual]) {
        lista[atual].focus();
      }

      imagem.removeAttribute('src');
    });

    if (!semMovimento) {
      tocaQuandoAparece(video);
    }

    filtra();
  }
})();
