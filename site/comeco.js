// Como a inicial abre. Fica no <head>, sem defer, para valer antes de o navegador repor a
// rolagem. - Entrar no site ou atualizar: começa do banner, com a animação de abertura. -
// Voltar de um projeto, da galeria ou do currículo: abre direto na seção, já montada. Enquanto
// DIRETO vale, a rolagem não é suave e quem anima com a rolagem (sites, clientes, galeria,
// textos finais) vai direto para o estado final.
(function () {
  const raiz = document.documentElement;
  const navegacao = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const tipo = navegacao ? navegacao.type : 'navigate';
  const veioDoSite = document.referrer.indexOf(location.origin + '/') === 0;
  if (!('scrollRestoration' in history)) {
    return;
  }

  function rolaPara(y) {
    scrollTo({ top: y, behavior: 'instant' });
  }

  addEventListener('pagehide', function () {
    try {
      sessionStorage.lugarInicio = Math.round(scrollY);
    } catch (e) {}
  });

  if (tipo === 'reload') {
    history.scrollRestoration = 'manual';
    history.replaceState(null, '', location.pathname + location.search);

    // tira a âncora e a galeria aberta
    const topo = function () {
      rolaPara(0);
    };

    topo();
    document.addEventListener('DOMContentLoaded', topo);

    addEventListener('load', function () {
      topo();

      setTimeout(
        function () {
          history.scrollRestoration = 'auto';
        },
        300
      );
    });

    return;
  }

  const voltou = tipo === 'back_forward';
  const ancora = location.hash.slice(1);
  if (!voltou && !ancora && !veioDoSite) {
    return;
  }

  window.DIRETO = true;
  raiz.classList.add('direto');
  history.scrollRestoration = 'manual';
  let lugarSalvo = 0;
  let pessoaMexeu = false;
  let terminou = false;

  try {
    lugarSalvo = +sessionStorage.lugarInicio || 0;
  } catch (e) {}

  function posiciona() {
    if (pessoaMexeu || terminou) {
      return;
    }

    const alvo = !voltou && ancora && document.getElementById(ancora);
    if (alvo) {
      rolaPara(alvo.getBoundingClientRect().top + scrollY);
    } else if (voltou) {
      if (!(history.state && history.state.vista)) {
        rolaPara(lugarSalvo);
      }
    } else {
      rolaPara(0);
    }
  }

  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (tipo) {
    addEventListener(
      tipo,
      function () {
        pessoaMexeu = true;
      },
      { passive: true, once: true }
    );
  });

  function libera() {
    if (terminou) {
      return;
    }

    posiciona();

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          terminou = true;
          window.DIRETO = false;
          raiz.classList.remove('direto');
          history.scrollRestoration = 'auto';
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    posiciona();

    // a fonte pode mudar alturas: acerta de novo quando ela chega, sem esperar mais que 1,2 s
    const fonte = document.fonts ? document.fonts.ready : Promise.resolve();

    fonte.then(function () {
      posiciona();
      setTimeout(libera, 120);
    });

    setTimeout(libera, 1200);
  });
})();
