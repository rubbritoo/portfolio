// Páginas internas: pausa dos aparelhos e vídeos que só tocam quando aparecem
(function () {
  const semMovimento = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mostra = document.querySelector('.mostra');
  const botaoPausa = mostra && mostra.querySelector('.pausa');
  if (botaoPausa) {
    botaoPausa.addEventListener('click', function () {
      const parado = mostra.classList.toggle('quieto');
      botaoPausa.toggleAttribute('data-off', parado);

      botaoPausa.setAttribute(
        'aria-label',
        (document.documentElement.lang === 'en'
          ? ['Play motion', 'Pause motion']
          : ['Reproduzir o movimento', 'Pausar o movimento'])[parado ? 0 : 1]
      );
    });
  }

  document.querySelectorAll('video').forEach(function (video) {
    video.controls = true;
    if (semMovimento || video.dataset.parado) {
      return;
    }

    new IntersectionObserver(
      function (entradas) {
        if (entradas[0].isIntersecting) {
          video.play().catch(function () {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 }
    ).observe(video);
  });

  // todos os sites: a tela mais perto do meio acende o nome e empresta a cor
  const vitrine = document.querySelector('.vitrine');
  if (vitrine) {
    const itens = [].slice.call(vitrine.querySelectorAll('.item'));
    const nomes = [].slice.call(vitrine.querySelectorAll('.lado-nomes li a'));
    let atual = -1;
    const botaoVitrine = vitrine.querySelector('.pausa');

    const acendeAtual = function () {
      const meio = innerHeight * 0.5;
      let maisPerto = 0;
      let menorDistancia = 1e9;

      itens.forEach(function (item, i) {
        const caixa = item.firstElementChild.getBoundingClientRect();
        const distancia = Math.abs((caixa.top + caixa.bottom) / 2 - meio);
        if (distancia < menorDistancia) {
          menorDistancia = distancia;
          maisPerto = i;
        }
      });

      if (maisPerto === atual) {
        return;
      }

      atual = maisPerto;

      itens.forEach(function (item, i) {
        item.classList.toggle('on', i === maisPerto);
      });

      nomes.forEach(function (nome, i) {
        if (i === maisPerto) {
          nome.setAttribute('aria-current', 'true');
        } else {
          nome.removeAttribute('aria-current');
        }
      });

      vitrine.style.backgroundColor = itens[maisPerto].dataset.cor;
      vitrine.classList.toggle('clara', itens[maisPerto].hasAttribute('data-claro'));
    };

    addEventListener('scroll', acendeAtual, { passive: true });
    addEventListener('resize', acendeAtual);
    acendeAtual();

    botaoVitrine.addEventListener('click', function () {
      const parado = vitrine.classList.toggle('quieto');
      botaoVitrine.toggleAttribute('data-off', parado);

      botaoVitrine.setAttribute(
        'aria-label',
        (document.documentElement.lang === 'en'
          ? ['Play motion', 'Pause motion']
          : ['Reproduzir o movimento', 'Pausar o movimento'])[parado ? 0 : 1]
      );
    });
  }
})();
