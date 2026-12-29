// Microinterações dos elementos que já existem. Com movimento reduzido no sistema, tudo muda
// sem animar.
(function () {
  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const raiz = document.documentElement;
  raiz.classList.add('ui');

  // a âncora só serve para chegar na seção: depois disso o endereço volta a ser o da página,
  // sem #tambem, #sites... Vale em todas as páginas
  function limpaAncora() {
    if (location.hash) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  }

  addEventListener('load', function () {
    setTimeout(limpaAncora, 400);
  });

  addEventListener('hashchange', function () {
    setTimeout(limpaAncora, 400);
  });

  // imagens: o espaço pulsa até carregar
  function marcaCarregada(evento) {
    const img = evento.target;
    if (img.tagName === 'IMG') {
      img.classList.add('ok');
    }
  }

  addEventListener('load', marcaCarregada, true);
  addEventListener('error', marcaCarregada, true);

  [].forEach.call(document.images, function (img) {
    if (img.complete && img.src) {
      img.classList.add('ok');
    }
  });

  // progresso da rolagem
  const barra = document.createElement('div');
  barra.className = 'progresso';
  barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);
  let alturaPagina = 0;

  const medePagina = function () {
    alturaPagina = raiz.scrollHeight;
    atualizaProgresso();
  };

  if (window.ResizeObserver) {
    new ResizeObserver(medePagina).observe(document.body);
  }

  function atualizaProgresso() {
    const percurso = (alturaPagina || (alturaPagina = raiz.scrollHeight)) - innerHeight;
    barra.style.transform = 'scaleX(' + (percurso > 0 ? Math.min(1, scrollY / percurso) : 0).toFixed(4) + ')';
  }

  addEventListener('scroll', atualizaProgresso, { passive: true });
  addEventListener('resize', atualizaProgresso);
  atualizaProgresso();

  // menu
  const menu = document.querySelector('.menu');
  if (menu) {
    const titulo = menu.querySelector('summary');
    const nav = menu.querySelector('nav');
    let animacao = null;
    let aberto = false;
    const telaLarga = matchMedia('(min-width:901px)');

    // o botão de idioma anda com a ponta do menu, no mesmo tempo e curva, e volta quando ele
    // fecha
    const idioma = document.querySelector('header>.lingua');

    const moveIdioma = function () {
      if (!idioma) {
        return;
      }

      idioma.style.transitionDuration = (semMovimento ? '0s' : aberto ? '.42s' : '.26s') + ',.3s,.3s';

      idioma.style.transform = aberto && telaLarga.matches
        ? 'translateX(' + (nav.offsetWidth + 8) + 'px)'
        : '';
    };

    telaLarga.addEventListener('change', moveIdioma);

    const alterna = function (abrir) {
      if (abrir === aberto) {
        return;
      }

      aberto = abrir;
      if (abrir) {
        menu.open = true;
      }

      moveIdioma();
      if (semMovimento || !menu.animate) {
        menu.open = abrir;
        return;
      }

      if (telaLarga.matches) {
        const corteAtual = animacao && getComputedStyle(nav).clipPath;
        if (animacao) {
          animacao.cancel();
        }

        menu.open = true;
        const fechado = 'inset(0px 100% 0px 0px round 22px)';
        const inteiro = 'inset(0px 0% 0px 0px round 22px)';

        animacao = nav.animate(
          [
            {
              clipPath: corteAtual && corteAtual !== 'none'
                ? corteAtual
                : abrir ? fechado : inteiro,
            },
            { clipPath: abrir ? inteiro : fechado },
          ],
          { duration: abrir ? 420 : 260, easing: 'cubic-bezier(.6,0,.2,1)' }
        );

        animacao.onfinish = function () {
          animacao = null;
          menu.open = aberto;
        };

        return;
      }

      const alturaAtual = menu.offsetHeight;
      if (animacao) {
        animacao.cancel();
      }

      menu.open = true;
      const alturaFinal = abrir ? menu.offsetHeight : titulo.offsetHeight;
      menu.classList.add('anda');

      animacao = menu.animate(
        [{ height: alturaAtual + 'px' }, { height: alturaFinal + 'px' }],
        { duration: abrir ? 260 : 180, easing: 'cubic-bezier(.6,0,.2,1)' }
      );

      nav.animate(
        abrir
          ? [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 1 }, { opacity: 0 }],
        {
          duration: abrir ? 260 : 140,
          easing: 'ease-out',
          fill: abrir ? 'none' : 'forwards',
          id: 'nav',
        }
      );

      animacao.onfinish = function () {
        animacao = null;
        menu.classList.remove('anda');
        menu.open = aberto;

        nav.getAnimations().forEach(function (outra) {
          outra.cancel();
        });
      };
    };

    titulo.addEventListener('click', function (evento) {
      evento.preventDefault();
      alterna(!aberto);
    });

    nav.addEventListener('click', function (evento) {
      if (evento.target.closest('a')) {
        alterna(false);
      }
    });

    addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape' && aberto) {
        alterna(false);
        titulo.focus();
      }
    });

    addEventListener('click', function (evento) {
      if (aberto && !menu.contains(evento.target)) {
        alterna(false);
      }
    });
  }

  // filtro ativo
  const filtros = document.querySelector('.filtros');
  if (filtros) {
    const moveTraco = function () {
      const ativo = filtros.querySelector('[aria-pressed=true]');
      if (!ativo) {
        return;
      }

      filtros.style.setProperty('--fx', ativo.offsetLeft + 'px');
      filtros.style.setProperty('--fy', ativo.offsetTop + ativo.offsetHeight - 2 + 'px');
      filtros.style.setProperty('--fw', ativo.offsetWidth / 100);
    };

    moveTraco();
    new MutationObserver(moveTraco).observe(filtros, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    new ResizeObserver(moveTraco).observe(filtros);

    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      moveTraco();

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          filtros.classList.add('pronto');
        });
      });
    });
  }

  // ímã: só o botão principal da página, só com mouse
  const botaoIma = document.querySelector('.frase .botao,.rodape .botao');
  if (botaoIma && !semMovimento && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    botaoIma.classList.add('ima');
    let puxaX = 0;
    let puxaY = 0;

    addEventListener(
      'pointermove',
      function (evento) {
        const caixa = botaoIma.getBoundingClientRect();
        const distanciaX = evento.clientX - (caixa.left - puxaX + caixa.width / 2);
        const distanciaY = evento.clientY - (caixa.top - puxaY + caixa.height / 2);

        const dentro = Math.abs(distanciaX) < caixa.width / 2 + 36
          && Math.abs(distanciaY) < caixa.height / 2 + 36;

        if (!dentro && !puxaX && !puxaY) {
          return;
        }

        puxaX = dentro ? distanciaX * 0.16 : 0;
        puxaY = dentro ? distanciaY * 0.22 : 0;
        botaoIma.classList.toggle('puxa', dentro);
        botaoIma.style.setProperty('--ix', puxaX.toFixed(1) + 'px');
        botaoIma.style.setProperty('--iy', puxaY.toFixed(1) + 'px');
      },
      { passive: true }
    );
  }

  // títulos
  function separaPalavras(titulo) {
    const palavras = [];

    (function percorre (pai) {
      [].slice.call(pai.childNodes).forEach(function (filho) {
        if (filho.nodeType === 3) {
          const fragmento = document.createDocumentFragment();

          filho.textContent.split(/(\s+)/).forEach(function (pedaco) {
            if (!pedaco) {
              return;
            }

            if (/^\s+$/.test(pedaco)) {
              fragmento.appendChild(document.createTextNode(' '));
              return;
            }

            const moldura = document.createElement('span');
            const palavra = document.createElement('span');
            moldura.className = 'pal';
            palavra.textContent = pedaco;
            moldura.appendChild(palavra);
            fragmento.appendChild(moldura);
            palavras.push(moldura);
          });

          pai.replaceChild(fragmento, filho);
        } else if (filho.nodeType === 1 && filho.tagName !== 'BR') {
          percorre(filho);
        }
      });
    })(titulo);

    return palavras;
  }

  if (!semMovimento) {
    const observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) {
            return;
          }

          const titulo = entrada.target;
          let linha = -1;
          let topoDaLinha = null;

          titulo.querySelectorAll('.pal').forEach(function (palavra) {
            if (palavra.offsetTop !== topoDaLinha) {
              topoDaLinha = palavra.offsetTop;
              linha++;
            }

            palavra.style.setProperty('--o', linha * 90);
          });

          titulo.classList.add('viu');
          observador.unobserve(titulo);
        });
      },
      { threshold: 0.5 }
    );

    document.querySelectorAll('.galeria-casa h2,footer h2,.lado-nomes h1,.tambem').forEach(function (titulo) {
      if (titulo.closest('.cenas')) {
        return;
      }

      titulo.setAttribute('aria-label', titulo.innerText.replace(/\s+/g, ' ').trim());
      separaPalavras(titulo);
      titulo.classList.add('corte');
      observador.observe(titulo);
    });

    const tituloAbertura = document.querySelector('.frase h1');
    if (tituloAbertura) {
      tituloAbertura.setAttribute('aria-label', tituloAbertura.innerText.replace(/\s+/g, ' ').trim());

      separaPalavras(tituloAbertura).forEach(function (palavra, i) {
        palavra.style.setProperty('--o', i * 70);
      });

      tituloAbertura.classList.add('corte');
      const frase = document.querySelector('.frase');

      const mostraTitulo = function () {
        if (frase.classList.contains('viu')
          || document.documentElement.classList.contains('sem-gl')
          || document.querySelector('.sem-gl')) {
          tituloAbertura.classList.add('viu');
          observaFrase.disconnect();
        }
      };

      var observaFrase = new MutationObserver(mostraTitulo);
      observaFrase.observe(frase, { attributes: true, attributeFilter: ['class'] });
      mostraTitulo();
    }

    // print clicado vira a imagem de abertura do projeto, e volta para o lugar
    const achaTela = function (endereco) {
      const link = endereco
        && [].filter.call(document.querySelectorAll('.slide.on .ver,.item>a'), function (opcao) {
          return opcao.getAttribute('href') === endereco;
        })[0];

      return link
        && (link.closest('.slide,.item') || link).querySelector('.disp,.navegador,.quadro');
    };

    const nomeiaTransicao = function (elemento, nome) {
      if (elemento) {
        elemento.style.viewTransitionName = nome;
      }
    };

    document.addEventListener('click', function (evento) {
      const link = evento.target.closest('.ver,.toque,.ligado,.item>a');
      if (link && !evento.defaultPrevented && !evento.metaKey && !evento.ctrlKey) {
        sessionStorage.capaConceito = link.getAttribute('href');
        nomeiaTransicao(achaTela(sessionStorage.capaConceito), 'capa');
      }
    });

    addEventListener('pageshow', function (evento) {
      if (evento.persisted) {
        setTimeout(
          function () {
            nomeiaTransicao(achaTela(sessionStorage.capaConceito), '');
          },
          900
        );
      }
    });
  }
})();

// galeria separada: o texto do botão muda no site.js e o ícone acompanha
(function () {
  const botaoPausa = document.querySelector('.sair .para');
  if (!botaoPausa) {
    return;
  }

  new MutationObserver(function () {
    botaoPausa.toggleAttribute('data-off', !/^(Pausar|Pause)/.test(botaoPausa.textContent.trim()));
  }).observe(botaoPausa, { childList: true, characterData: true, subtree: true });
})();

// de onde a pessoa abriu o projeto: a volta no topo dele usa isto (ver mostra.js)
document.addEventListener(
  'click',
  function (evento) {
    const link = evento.target.closest('a[href*="projetos/"]');
    if (!link || document.querySelector('.mostra')) {
      return;
    }

    try {
      sessionStorage.origem = link.closest('dialog') || document.querySelector('.parede')
        ? 'galeria'
        : document.querySelector('.vitrine')
        ? 'todos'
        : document.querySelector('.previa') ? 'inicio' : '';
    } catch (_) {}
  },
  true
);

// voltou de um projeto pela memória do navegador: a peça ampliada fecha, e a pessoa cai na
// galeria
addEventListener('pageshow', function (evento) {
  if (evento.persisted) {
    document.querySelectorAll('dialog[open]').forEach(function (janela) {
      janela.close();
    });
  }
});
