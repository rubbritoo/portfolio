// marcas, um cliente por vez, em cima do branco que o zoom da frase abriu. É um carrossel só:
// na troca, os cards do cliente que sai deslizam para a esquerda, os do próximo chegam pela
// direita, a cor do fundo passa de uma para a outra e o texto troca no lugar. z conta as
// chegadas: 0 = papel vazio, 1 = primeiro cliente no lugar, 2 = segundo... Com movimento
// reduzido nada passa: as setas trocam o cliente na hora.
(function () {
  const secao = document.querySelector('.campanhas');
  if (!secao) {
    return;
  }

  // celular e tablet: um painel preso por cliente, o próximo sobe por cima; as artes passam de
  // lado na rolagem do aparelho
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches
    && matchMedia('(max-width:760px),(pointer:coarse)').matches) {
    const emIngles = document.documentElement.lang === 'en';
    const textos = [].slice.call(secao.querySelectorAll('.dito'));
    secao.classList.add('pilha-m');

    [].slice.call(secao.querySelectorAll('.cliente')).forEach(function (cliente, indice) {
      const painel = document.createElement('div');
      const trilho = document.createElement('div');
      const texto = textos[indice];
      painel.className = 'painel-m';
      painel.style.backgroundColor = cliente.dataset.cor;
      trilho.className = 'trilho';
      if (cliente.children.length > 1) {
        trilho.tabIndex = 0;
        trilho.setAttribute('role', 'group');

        trilho.setAttribute(
          'aria-label',
          (emIngles ? 'Work for ' : 'Peças de ') + texto.querySelector('h3 span').textContent
        );
      }

      texto.classList.add('on');
      painel.appendChild(texto);
      trilho.appendChild(cliente);
      painel.appendChild(trilho);
      secao.appendChild(painel);
      const video = cliente.querySelector('video');
      if (!video) {
        return;
      }

      const botao = cliente.querySelector('.pausa');
      let pausado = false;

      const atualizaBotao = function () {
        botao.toggleAttribute('data-off', pausado);

        botao.setAttribute(
          'aria-label',
          emIngles
            ? (pausado ? 'Play video' : 'Pause video')
            : pausado ? 'Reproduzir o vídeo' : 'Pausar o vídeo'
        );
      };

      const toca = function () {
        const promessa = video.play();
        if (promessa) {
          promessa.catch(function () {
            pausado = true;
            atualizaBotao();
          });
        }
      };

      atualizaBotao();

      botao.addEventListener('click', function () {
        pausado = !pausado;
        atualizaBotao();
        if (pausado) {
          video.pause();
        } else {
          toca();
        }
      });

      new IntersectionObserver(
        function (entradas) {
          if (entradas[0].isIntersecting) {
            if (!pausado) {
              toca();
            }
          } else {
            video.pause();
          }
        },
        { threshold: 0.4 }
      ).observe(video);
    });

    secao.querySelector('.palco-m').remove();
    return;
  }

  // ---------- computador: elementos e estado ----------
  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const palco = secao.querySelector('.palco-m');
  const janela = secao.querySelector('.janela');
  const fundo = secao.querySelector('.fundo');
  const setas = [].slice.call(secao.querySelectorAll('.passa-m button'));
  const textos = secao.querySelectorAll('.dito');

  // medidas em alturas de tela: rolagem para um cliente chegar, ficar parado e a seção sair
  const CHEGADA = 0.62;
  const PAUSA = 0.15;
  const SAIDA = 0.35;
  const COR_PAPEL = [232, 232, 232];
  let altura = 1;
  let largura = 1;
  let margem = 0;
  let fimDoPercurso = 0;
  let rolado = 0;
  let posicao = 0;
  let posicaoAlvo = 0;
  let deslize = 0;
  let deslizeAlvo = 0;
  let pedido = 0;
  let quadroAnterior = 0;
  let larguraAnterior = innerWidth;

  const clientes = [].map.call(secao.querySelectorAll('.cliente'), function (elemento, indice) {
    return {
      elemento: elemento,
      texto: textos[indice],
      cor: elemento.dataset.cor.match(/\w\w/g).map(function (canal) {
        return parseInt(canal, 16);
      }),
    };
  });

  const total = clientes.length;

  const limita = function (valor) {
    return valor < 0 ? 0 : valor > 1 ? 1 : valor;
  };

  const suave = function (valor) {
    valor = limita(valor);
    return valor * valor * (3 - 2 * valor);
  };

  const misturaCores = function (de, para, quanto) {
    return 'rgb(' + de.map(function (canal, k) {
      return Math.round(canal + (para[k] - canal) * quanto);
    }).join(',') + ')';
  };

  secao.classList.add(semMovimento ? 'troca' : 'anda');

  // ---------- medidas ----------
  function mede() {
    altura = palco.offsetHeight;
    largura = palco.clientWidth;
    margem = parseFloat(getComputedStyle(janela).paddingLeft);
    let y = 0;

    clientes.forEach(function (cliente) {
      cliente.larga = cliente.elemento.offsetWidth;
      cliente.sobra = Math.max(0, cliente.larga - (largura - 2 * margem));
      y += CHEGADA * altura;
      cliente.inicio = y;
      cliente.percurso = (largura < 761 ? 0.3 : PAUSA) * altura + cliente.sobra / (largura < 761 ? 2 : 3.2);
      y += cliente.percurso;
      cliente.paradas = [];
      if (cliente.sobra) {
        [].forEach.call(cliente.elemento.children, function (card) {
          const parada = Math.min(cliente.sobra, card.offsetLeft);
          if (cliente.paradas[cliente.paradas.length - 1] !== parada) {
            cliente.paradas.push(parada);
          }
        });
      } else {
        cliente.paradas = [0];
      }
    });

    fimDoPercurso = y;
    if (!semMovimento) {
      secao.style.height = fimDoPercurso + SAIDA * altura + palco.offsetHeight + 'px';
    }

    leRolagem();
    posicao = posicaoAlvo;
    deslize = deslizeAlvo;
    desenha();
  }

  // ---------- desenho ----------
  function leRolagem() {
    if (semMovimento) {
      return;
    }

    rolado = -secao.getBoundingClientRect().top;
    deslizeAlvo = 0;
    posicaoAlvo = 0;

    for (let indice = 0; indice < total; indice++) {
      const cliente = clientes[indice];
      if (rolado < cliente.inicio) {
        posicaoAlvo = indice + limita((rolado - cliente.inicio + CHEGADA * altura) / (CHEGADA * altura));
        return;
      }

      posicaoAlvo = indice + 1;
      deslizeAlvo = cliente.sobra * limita((rolado - cliente.inicio) / cliente.percurso);
      if (rolado < cliente.inicio + cliente.percurso) {
        return;
      }
    }
  }

  function desenha() {
    const indice = Math.max(0, Math.ceil(posicao - 1e-4) - 1);
    const chegada = limita(posicao - indice);
    const cliente = clientes[indice];
    const anterior = clientes[indice - 1];
    const noLugar = chegada > 0.999;
    const suavizada = noLugar ? 1 : suave(chegada);
    palco.style.visibility = posicao > 0 ? '' : 'hidden';
    palco.classList.toggle('vivo', chegada > 0.85 || indice > 0 && chegada < 0.12);
    palco.classList.toggle('vazio', !semMovimento && posicao < 0.8);
    const saida = suave((rolado - fimDoPercurso) / (SAIDA * altura * 0.9));

    fundo.style.backgroundColor = noLugar
      ? misturaCores(cliente.cor, COR_PAPEL, indice === total - 1 ? saida : 0)
      : misturaCores(anterior ? anterior.cor : COR_PAPEL, cliente.cor, suavizada);

    clientes.forEach(function (outro, ordem) {
      const chegando = ordem === indice && chegada > 0;
      const saindo = ordem === indice - 1 && !noLugar;

      const x = chegando
        ? noLugar ? -deslize : largura * (1 - suavizada)
        : -outro.sobra - largura * suavizada;

      const opacidade = chegando
        ? limita((chegada - 0.5) / 0.35)
        : saindo ? limita(1 - chegada / 0.35) : 0;

      outro.elemento.style.visibility = chegando || saindo ? 'visible' : 'hidden';
      outro.elemento.style.transform = 'translate3d(' + (chegando || saindo ? x : 0).toFixed(1) + 'px,0,0)';
      outro.texto.classList.toggle('on', opacidade > 0);
      outro.texto.style.opacity = opacidade.toFixed(3);
      if (outro.video) {
        controlaVideo(outro, chegando && chegada > 0.5 || saindo && chegada < 0.4);
      }
    });

    const card = cardAtual(indice);
    setas[0].setAttribute('aria-disabled', indice === 0 && card === 0);
    setas[1].setAttribute('aria-disabled', indice === total - 1 && card === cliente.paradas.length - 1);
  }

  // vídeo: roda só com o cliente na tela, e quem pausou continua no controle
  function controlaVideo(cliente, naTela) {
    if (naTela === cliente.tocando) {
      return;
    }

    cliente.tocando = naTela;
    if (naTela && !cliente.parou && !semMovimento) {
      const promessa = cliente.video.play();
      if (promessa) {
        promessa.catch(function () {
          cliente.parou = true;
          atualizaBotaoVideo(cliente);
        });
      }
    } else {
      cliente.video.pause();
    }
  }

  function atualizaBotaoVideo(cliente) {
    cliente.botao.toggleAttribute('data-off', cliente.parou);

    cliente.botao.setAttribute(
      'aria-label',
      document.documentElement.lang === 'en'
        ? (cliente.parou ? 'Play video' : 'Pause video')
        : cliente.parou ? 'Reproduzir o vídeo' : 'Pausar o vídeo'
    );
  }

  clientes.forEach(function (cliente) {
    cliente.video = cliente.elemento.querySelector('video');
    if (!cliente.video) {
      return;
    }

    cliente.botao = cliente.elemento.querySelector('.pausa');
    cliente.parou = semMovimento;
    atualizaBotaoVideo(cliente);

    cliente.botao.addEventListener('click', function () {
      cliente.parou = !cliente.parou;
      atualizaBotaoVideo(cliente);
      if (cliente.parou) {
        cliente.video.pause();
      } else {
        cliente.video.play();
      }
    });
  });

  function cardAtual(indice) {
    const cliente = clientes[indice];
    const deslizado = semMovimento ? 0 : deslizeAlvo;
    let maisPerto = 0;

    cliente.paradas.forEach(function (parada, k) {
      if (Math.abs(parada - deslizado) < Math.abs(cliente.paradas[maisPerto] - deslizado)) {
        maisPerto = k;
      }
    });

    return maisPerto;
  }

  // velocidade limitada: mesmo num salto, a troca passa inteira
  // ---------- animação e setas ----------
  function quadro(agora) {
    pedido = 0;
    if (window.DIRETO) {
      posicao = posicaoAlvo;
      deslize = deslizeAlvo;
      quadroAnterior = 0;
      desenha();
      return;
    }

    const intervalo = Math.min(0.05, quadroAnterior ? (agora - quadroAnterior) / 1000 : 0.016);
    quadroAnterior = agora;
    const falta = posicaoAlvo - posicao;
    const maximo = Math.max(1.25, Math.abs(falta) * 1.5) * intervalo;
    const avanco = falta * (1 - Math.exp(-intervalo * 9));
    posicao += Math.max(-maximo, Math.min(maximo, avanco));
    deslize += (deslizeAlvo - deslize) * (1 - Math.exp(-intervalo * 10));
    if (Math.abs(posicaoAlvo - posicao) < 0.0008) {
      posicao = posicaoAlvo;
    }

    if (Math.abs(deslizeAlvo - deslize) < 0.3) {
      deslize = deslizeAlvo;
    }

    desenha();
    if (posicao !== posicaoAlvo
      || deslize !== deslizeAlvo
      || rolado > fimDoPercurso && rolado < fimDoPercurso + SAIDA * altura) {
      pedido = requestAnimationFrame(quadro);
    } else {
      quadroAnterior = 0;
    }
  }

  function aoRolar() {
    const roladoAntes = rolado;
    leRolagem();
    if (window.DIRETO) {
      posicao = posicaoAlvo;
      deslize = deslizeAlvo;
      desenha();
      return;
    }

    if (!pedido && (posicao !== posicaoAlvo
      || deslize !== deslizeAlvo
      || roladoAntes !== rolado && rolado > fimDoPercurso - altura)) {
      pedido = requestAnimationFrame(quadro);
    }
  }

  function vaiPara(sentido) {
    let indice = semMovimento ? posicao - 1 : Math.max(0, Math.ceil(posicaoAlvo - 0.5) - 1);
    let cliente = clientes[indice];
    let card = cardAtual(indice) + sentido;
    if (semMovimento) {
      indice = Math.max(0, Math.min(total - 1, indice + sentido));
      posicao = posicaoAlvo = indice + 1;
      janela.scrollLeft = 0;
      desenha();
      return;
    }

    if (card < 0) {
      if (!indice) {
        return;
      }

      cliente = clientes[--indice];
      card = cliente.paradas.length - 1;
    } else if (card >= cliente.paradas.length) {
      if (indice === total - 1) {
        return;
      }

      cliente = clientes[++indice];
      card = 0;
    }

    scrollTo({
      top: secao.getBoundingClientRect().top + scrollY + cliente.inicio + (cliente.sobra
        ? Math.max(
          2,
          Math.min(
            cliente.percurso - 3,
            cliente.paradas[card] / cliente.sobra * cliente.percurso
          )
        )
        : cliente.percurso / 2),
      behavior: 'instant',
    });

    aoRolar();
  }

  setas.forEach(function (seta, k) {
    seta.addEventListener('click', function () {
      if (seta.getAttribute('aria-disabled') !== 'true') {
        vaiPara(k ? 1 : -1);
      }
    });
  });

  secao.addEventListener('keydown', function (evento) {
    const sentido = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (sentido) {
      evento.preventDefault();
      vaiPara(sentido);
    }
  });

  // inclinação do card no mouse
  if (!semMovimento && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    janela.addEventListener(
      'pointermove',
      function (evento) {
        const card = evento.target.closest('.carta');
        if (!card || arrasto) {
          return;
        }

        const caixa = card.parentNode.getBoundingClientRect();
        const topo = caixa.top + card.offsetTop;
        const x = (evento.clientX - caixa.left - card.offsetLeft) / card.offsetWidth;
        const y = (evento.clientY - topo) / card.offsetHeight;

        const doMeio = function (v) {
          return Math.max(-0.5, Math.min(0.5, v - 0.5));
        };

        card.style.setProperty('--ry', (doMeio(x) * 12).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (doMeio(y) * -9).toFixed(2) + 'deg');
      },
      { passive: true }
    );
  }

  // ---------- arraste ----------
  // arrastar: para o lado passa os cards e, no fim deles, puxa a troca; ao soltar, ela completa
  // ou volta
  var arrasto = null;
  let pedidoDeslize = 0;

  // no toque, os cards andam junto com o dedo e param no card mais próximo; quem empurra forte
  // vai mais longe
  function desliza(alvo) {
    cancelAnimationFrame(pedidoDeslize);
    let inicio = 0;
    const partida = rolado;
    const topo = secao.getBoundingClientRect().top + scrollY;

    pedidoDeslize = requestAnimationFrame(function passo (agora) {
      inicio = inicio || agora;
      const tempo = Math.min(1, (agora - inicio) / 420);
      const avanco = 1 - Math.pow(1 - tempo, 3);
      scrollTo({ top: topo + partida + (alvo - partida) * avanco, behavior: 'instant' });
      leRolagem();
      deslize = deslizeAlvo;
      desenha();
      if (tempo < 1) {
        pedidoDeslize = requestAnimationFrame(passo);
      }
    });
  }

  addEventListener(
    'pointerdown',
    function () {
      cancelAnimationFrame(pedidoDeslize);
    },
    true
  );

  palco.addEventListener('pointerdown', function (evento) {
    if (semMovimento || evento.button || evento.target.closest('button,.botao')) {
      return;
    }

    arrasto = {
      inicioX: evento.clientX,
      inicioY: evento.clientY,
      ultimoX: evento.clientX,
      id: evento.pointerId,
      moveu: false,
      velocidade: 0,
      instante: evento.timeStamp,
      deslizeInicial: deslizeAlvo,
    };
  });

  addEventListener('pointermove', function (evento) {
    if (!arrasto || evento.pointerId !== arrasto.id) {
      return;
    }

    if (!arrasto.moveu) {
      if (Math.abs(evento.clientX - arrasto.inicioX) < 8
        || Math.abs(evento.clientX - arrasto.inicioX) < Math.abs(evento.clientY - arrasto.inicioY)) {
        return;
      }

      arrasto.moveu = true;
      palco.classList.add('pega');
    }

    const passo = arrasto.ultimoX - evento.clientX;
    const cliente = clientes[Math.max(0, Math.ceil(posicaoAlvo - 1e-4) - 1)];

    const dentroDosCards = cliente.sobra
      && rolado >= cliente.inicio
      && rolado <= cliente.inicio + cliente.percurso
      && (passo > 0 ? deslizeAlvo < cliente.sobra - 1 : deslizeAlvo > 1);

    const intervalo = Math.max(1, evento.timeStamp - arrasto.instante);
    arrasto.velocidade += (passo / intervalo - arrasto.velocidade) * Math.min(1, intervalo / 40);
    arrasto.instante = evento.timeStamp;
    arrasto.ultimoX = evento.clientX;

    const destino = Math.max(
      clientes[0].inicio,
      Math.min(
        fimDoPercurso - 2,
        rolado + passo * (dentroDosCards
          ? cliente.percurso / cliente.sobra
          : CHEGADA * altura / (largura * 0.8))
      )
    );

    scrollBy({ top: destino - rolado, behavior: 'instant' });
    aoRolar();
    if (dentroDosCards && evento.pointerType === 'touch' && posicao === posicaoAlvo) {
      deslize = deslizeAlvo;
      desenha();
    }
  });

  function solta(evento) {
    if (!arrasto || evento.pointerId !== arrasto.id) {
      return;
    }

    const arrastou = arrasto.moveu;
    const distancia = arrasto.inicioX - evento.clientX;
    const noToque = evento.pointerType === 'touch';
    const velocidade = noToque && evento.timeStamp - arrasto.instante < 90 ? arrasto.velocidade : 0;
    const deslizeInicial = arrasto.deslizeInicial;
    arrasto = null;
    if (!arrastou) {
      return;
    }

    setTimeout(
      function () {
        palco.classList.remove('pega');
      },
      0
    );

    const indice = Math.max(0, Math.ceil(posicaoAlvo - 1e-4) - 1);
    const chegada = posicaoAlvo - indice;
    if (chegada < 0.999 && indice) {
      const cliente = (distancia > 0
        ? chegada > 0.25 || velocidade > 0.35
        : chegada > 0.75 && velocidade > -0.35)
        ? clientes[indice]
        : clientes[indice - 1];

      const destino = cliente === clientes[indice]
        ? cliente.inicio + (cliente.sobra ? 2 : cliente.percurso / 2)
        : cliente.inicio + (cliente.sobra ? cliente.percurso - 3 : cliente.percurso / 2);

      scrollTo({
        top: secao.getBoundingClientRect().top + scrollY + destino,
        behavior: 'instant',
      });

      aoRolar();
    } else if (noToque && clientes[indice].sobra) {
      const cliente = clientes[indice];
      const alvo = deslizeAlvo + velocidade * 200;
      let maisPerto = 0;
      let cardInicial = 0;

      cliente.paradas.forEach(function (parada, k) {
        if (Math.abs(parada - alvo) < Math.abs(cliente.paradas[maisPerto] - alvo)) {
          maisPerto = k;
        }

        if (Math.abs(parada - deslizeInicial) < Math.abs(cliente.paradas[cardInicial] - deslizeInicial)) {
          cardInicial = k;
        }
      });

      if (maisPerto === cardInicial
        && Math.abs(distancia) > 30
        && (velocidade === 0 || velocidade > 0 === distancia > 0)) {
        maisPerto = Math.max(
          0,
          Math.min(cliente.paradas.length - 1, cardInicial + (distancia > 0 ? 1 : -1))
        );
      }

      desliza(
        cliente.inicio + Math.max(
          2,
          Math.min(
            cliente.percurso - 3,
            cliente.paradas[maisPerto] / cliente.sobra * cliente.percurso
          )
        )
      );
    }
  }

  addEventListener('pointerup', solta);
  addEventListener('pointercancel', solta);

  palco.addEventListener(
    'click',
    function (evento) {
      if (palco.classList.contains('pega')) {
        evento.preventDefault();
        evento.stopPropagation();
      }
    },
    true
  );

  palco.addEventListener('dragstart', function (evento) {
    evento.preventDefault();
  });

  if (semMovimento) {
    posicao = posicaoAlvo = 1;
  } else {
    addEventListener('scroll', aoRolar, { passive: true });
  }

  addEventListener('resize', function () {
    if (innerWidth === larguraAnterior && larguraAnterior < 761) {
      return;
    }

    larguraAnterior = innerWidth;
    mede();
  });

  mede();
  if (document.fonts) {
    document.fonts.ready.then(mede);
  }
})();
