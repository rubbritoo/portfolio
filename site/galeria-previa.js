// parede curva copiada de site/site.js. Mudou só a entrada e a saída: a parede para na tela, se
// abre sozinha até as bordas e a rolagem gira as artes (90 graus no computador, 130 no celular)
// antes de liberar a seção seguinte.
(function () {
  const emIngles = document.documentElement.lang == 'en';

  const traduz = function (pt, en) {
    return emIngles ? en : pt;
  };

  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const aparelhoDeToque = matchMedia('(max-width:760px),(pointer:coarse)').matches;

  // prévia da galeria na página inicial: gira devagar e um pouco com a rolagem
  const previa = document.querySelector('.previa');
  if (previa) {
    const roda = previa.querySelector('.pvr');
    let colunasBase = [].slice.call(roda.children);
    const botaoPausa = previa.querySelector('.para-previa');
    let colunas = [];
    let girando = !semMovimento;
    let visivel = false;
    let pedido = 0;
    let angulo = 0;
    let quadroAnterior = 0;
    let grausPorColuna = 15;
    let raio = 0;

    const secao = previa.closest('.galeria-casa');
    let giroDaRolagem = null;

    // ---------- entrada na tela e rolagem presa ----------
    if (!semMovimento && secao) {
      secao.classList.add('presa');

      const atualizaAbertura = function () {
        const topo = previa.getBoundingClientRect().top;
        previa.classList.toggle('aberta', topo < innerHeight * 0.18);
      };

      addEventListener('scroll', atualizaAbertura, { passive: true });
      addEventListener('resize', atualizaAbertura);
      atualizaAbertura();

      // chegando de cima com a roda ou o trackpad: a página espera a parede terminar de abrir
      // (0,9 s) antes de seguir; subir continua livre. O Safari só deixa segurar um gesto que
      // foi segurado desde o primeiro evento: por isso, dentro da galeria, todo gesto para
      // baixo é assumido aqui, do começo ao fim, e o embalo que já vinha de fora fica preso no
      // lugar (onde) enquanto dura a espera.
      let seguraAte = 0;
      let jaPrendeu = false;
      let ultimaRoda = 0;
      let yPreso = 2;

      previa.addEventListener(
        'wheel',
        function (evento) {
          const topo = secao.getBoundingClientRect().top + inicioPreso();
          const percurso = secao.querySelector('.curso').offsetHeight;

          const assumeGesto = function () {
            if (evento.cancelable) {
              evento.preventDefault();
            }
          };

          const rolaPara = function (y) {
            scrollTo({ top: y, behavior: 'instant' });
          };

          if (topo > 0) {
            jaPrendeu = false;
          }

          if (evento.ctrlKey || previa.classList.contains('em-grade')) {
            return;
          }

          if (!evento.deltaY) {
            if (!evento.deltaX && topo <= 0 && percurso + topo > 1) {
              assumeGesto();
            }

            return;
          }

          if (evento.deltaY < 0) {
            seguraAte = 0;
            return;
          }

          const agora = performance.now();
          const avanco = evento.deltaY * (evento.deltaMode === 1 ? 33 : evento.deltaMode === 2 ? innerHeight : 1);
          const limite = Math.min(160, agora - ultimaRoda) * 0.7 * innerHeight / 900;
          const falta = percurso + topo;
          ultimaRoda = agora;
          if (agora < seguraAte) {
            assumeGesto();
            if (!evento.cancelable) {
              rolaPara(scrollY + topo + yPreso);
            }

            return;
          }

          if (!jaPrendeu && topo <= avanco && topo > -innerHeight * 0.35) {
            jaPrendeu = true;
            yPreso = 2;
            seguraAte = agora + 900;
            assumeGesto();
            rolaPara(scrollY + topo + 2);
            return;
          }

          if (topo <= 0) {
            jaPrendeu = true;
          }

          if (topo <= 0 && falta > 1 && evento.cancelable) {
            assumeGesto();
            const passo = Math.min(avanco, limite, falta);
            if (passo >= falta) {
              yPreso = percurso;
              seguraAte = agora + 450;
            }

            rolaPara(scrollY + passo);
          }
        },
        { passive: false }
      );
    }

    // quanto da volta a rolagem já pede, em graus
    const giroPedido = function () {
      const caixa = secao.getBoundingClientRect();
      const percurso = secao.querySelector('.curso').offsetHeight;
      const topo = caixa.top + inicioPreso();
      return (innerWidth < 760 ? 130 : 90) * Math.max(0, Math.min(1, -topo / percurso));
    };

    var inicioPreso = function () {
      const curso = secao.querySelector('.curso');
      return curso.offsetTop - previa.offsetHeight;
    };

    // ---------- montagem das colunas em volta da pessoa ----------
    const montaParede = function () {
      const largura = previa.clientWidth;
      const telaEstreita = largura < 760;
      const perspectiva = largura * (telaEstreita ? 0.8 : 0.62);
      grausPorColuna = telaEstreita ? 30 : 15;
      raio = perspectiva * 0.85;
      previa.querySelector('.pvs').style.perspective = perspectiva + 'px';

      const larguraColuna = 2 * raio * Math.tan(grausPorColuna / 2 * Math.PI / 180)
        - (telaEstreita ? 12 : 18);

      const total = 360 / grausPorColuna;

      colunas.forEach(function (coluna) {
        if (colunasBase.indexOf(coluna) < 0) {
          coluna.remove();
        }
      });

      colunas = [];

      for (let i = 0; i < total; i++) {
        const coluna = i < colunasBase.length
          ? colunasBase[i]
          : colunasBase[i % colunasBase.length].cloneNode(true);

        if (i >= colunasBase.length) {
          roda.appendChild(coluna);
        }

        coluna.style.width = larguraColuna + 'px';
        coluna.style.left = -larguraColuna / 2 + 'px';
        coluna.style.transform = 'rotateY(' + -i * grausPorColuna + 'deg) translateZ(' + -raio + 'px)';
        colunas.push(coluna);
      }

      roda.classList.add('curvo');
      colunas.forEach(preparaColuna);
      desenha(0);
    };

    // coluna mais alta que a tela: anda na vertical, em volta contínua, e só as peças perto da
    // tela ficam desenhadas
    var preparaColuna = function (coluna, indice) {
      const faixa = coluna.firstElementChild;
      const figuras = [].slice.call(faixa.children);
      let alturaTotal = 0;
      let maiorAltura = 0;
      const alturaTela = previa.clientHeight;
      coluna.laco = null;
      faixa.style.animation = faixa.style.transform = faixa.style.height = '';

      figuras.forEach(function (figura) {
        figura.style.position = figura.style.top = figura.style.width = figura.style.display = '';
      });

      const pecas = figuras.map(function (figura) {
        const altura = figura.offsetHeight + 20;

        const peca = {
          elemento: figura,
          topo: alturaTotal,
          altura: altura,
          volta: 0,
          visivel: true,
        };

        alturaTotal += altura;
        maiorAltura = Math.max(maiorAltura, altura);
        return peca;
      });

      if (alturaTotal < alturaTela * 1.24 + 2 * maiorAltura) {
        figuras.forEach(carrega);
        return;
      }

      pecas.forEach(function (peca) {
        peca.elemento.style.position = 'absolute';
        peca.elemento.style.width = '100%';
        peca.elemento.style.top = peca.topo + 'px';
      });

      faixa.style.animation = 'none';
      faixa.style.height = '0';

      coluna.laco = {
        faixa: faixa,
        pecas: pecas,
        alturaTotal: alturaTotal,
        deslocamento: alturaTotal / 2 + indice * 137 % 300 - 150,
        velocidade: (indice % 2 ? -1 : 1) * (9 + indice % 3 * 3),
      };
    };

    var carrega = function (figura) {
      const img = figura.querySelector('img');
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      }
    };

    const rolaColuna = function (coluna, intervalo) {
      const laco = coluna.laco;
      const alturaTela = previa.clientHeight;
      laco.deslocamento += laco.velocidade * intervalo / 1000;
      laco.faixa.style.transform = 'translateY(' + (laco.deslocamento - laco.alturaTotal / 2).toFixed(2) + 'px)';

      laco.pecas.forEach(function (peca) {
        const volta = Math.floor((peca.topo + laco.deslocamento) / laco.alturaTotal);
        if (volta !== peca.volta) {
          peca.volta = volta;
          peca.elemento.style.top = peca.topo - volta * laco.alturaTotal + 'px';
        }

        const posicao = peca.topo
          + laco.deslocamento
          - volta * laco.alturaTotal
          - laco.alturaTotal / 2;

        const perto = posicao < alturaTela * 0.62 && posicao + peca.altura > -alturaTela * 0.62;
        if (perto) {
          carrega(peca.elemento);
        }

        if (perto !== peca.visivel) {
          peca.visivel = perto;
          peca.elemento.style.display = perto ? '' : 'none';
        }
      });
    };

    // ---------- desenho e animação ----------
    var desenha = function (intervalo) {
      roda.style.transform = 'translateZ(' + raio.toFixed(1) + 'px) rotateY(' + angulo.toFixed(3) + 'deg)';

      colunas.forEach(function (coluna, indice) {
        const desvio = ((indice * grausPorColuna - angulo) % 360 + 540) % 360 - 180;
        const aVista = Math.abs(desvio) < 66;
        coluna.style.visibility = aVista ? '' : 'hidden';
        if (coluna.laco && (aVista || intervalo === 0)) {
          rolaColuna(coluna, intervalo || 0);
        }
      });
    };

    const quadro = function (agora) {
      pedido = 0;
      if (previa.classList.contains('em-grade')) {
        giroDaRolagem = null;
        return;
      }

      const intervalo = Math.min(60, agora - quadroAnterior);
      quadroAnterior = agora;

      const pedida = giroPedido();
      if (giroDaRolagem === null) {
        giroDaRolagem = pedida;
      }

      const novo = giroDaRolagem + (pedida - giroDaRolagem) * (1 - Math.exp(-intervalo * 0.008));
      angulo += novo - giroDaRolagem;
      giroDaRolagem = novo;
      if (girando && ponteiroX === null) {
        angulo += intervalo * 0.0022;
      }

      desenha(girando && ponteiroX === null ? intervalo : 0);
      if (visivel) {
        pedido = requestAnimationFrame(quadro);
      }
    };

    // ---------- pausa, troca de peças e arraste ----------
    new IntersectionObserver(function (entradas) {
      visivel = entradas[0].isIntersecting;

      if (visivel && !semMovimento && !pedido) {
        quadroAnterior = performance.now();
        pedido = requestAnimationFrame(quadro);
      }
    }).observe(previa);

    if (semMovimento) {
      botaoPausa.remove();
    } else {
      botaoPausa.addEventListener('click', function () {
        girando = !girando;

        previa.classList.toggle('quieta', !girando);
        botaoPausa.toggleAttribute('data-off', !girando);

        botaoPausa.setAttribute(
          'aria-label',
          girando
            ? traduz('Pausar o movimento', 'Pause motion')
            : traduz('Reproduzir o movimento', 'Play motion')
        );

        if (visivel && !pedido) {
          pedido = requestAnimationFrame(quadro);
        }
      });
    }

    // filtros.js troca as colunas por aqui; sem lista, voltam as da página
    const colunasOriginais = colunasBase;

    window.parede = {
      troca: function (lista) {
        roda.textContent = '';
        colunas = [];
        colunasBase = lista || colunasOriginais;
        angulo = 180;

        colunasBase.forEach(function (coluna) {
          roda.appendChild(coluna);
        });

        montaParede();
        if (visivel && !semMovimento && !pedido) {
          quadroAnterior = performance.now();
          pedido = requestAnimationFrame(quadro);
        }
      },
      clique: null,
    };

    // arrastar de lado gira a parede; clique sem arrasto amplia a peça
    const palco = previa.querySelector('.pvs');
    var ponteiroX = null;
    let distancia = 0;

    palco.addEventListener('pointerdown', function (evento) {
      if (evento.button) {
        return;
      }

      ponteiroX = evento.clientX;
      distancia = 0;
    });

    addEventListener('pointermove', function (evento) {
      if (ponteiroX === null) {
        return;
      }

      const passo = evento.clientX - ponteiroX;
      ponteiroX = evento.clientX;
      distancia += Math.abs(passo);
      if (distancia > 5) {
        palco.classList.add('pega');
        angulo -= passo * 57.3 / raio;
        desenha(0);
      }
    });

    ['pointerup', 'pointercancel'].forEach(function (tipo) {
      addEventListener(tipo, function () {
        ponteiroX = null;
        palco.classList.remove('pega');
      });
    });

    palco.addEventListener('click', function (evento) {
      const figura = evento.target.closest('figure');
      if (figura && distancia <= 5 && window.parede.clique) {
        window.parede.clique(figura);
      }
    });

    let larguraAnterior = innerWidth;

    addEventListener('resize', function () {
      if (!aparelhoDeToque || innerWidth !== larguraAnterior) {
        larguraAnterior = innerWidth;
        montaParede();
      }
    });

    montaParede();
  }
})();
