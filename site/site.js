(function(){
  /* idioma da página: os textos dos botões seguem o lang do html */
  var EN=document.documentElement.lang=='en',T=function(p,e){return EN?e:p};
  var calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* celular e tablet: mesma animação, com menos trabalho por quadro */
  var leve=matchMedia('(max-width:760px),(pointer:coarse)').matches;if(leve)document.documentElement.classList.add('leve');
  /* animações fora da tela ficam paradas */
  if(!calma){var perto=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('longe',!e.isIntersecting)})},{rootMargin:'120px'});document.querySelectorAll('.corre,.previa,.abre').forEach(function(x){perto.observe(x)})}
  /* vídeos: tocam só quando aparecem */
  var vids=[].slice.call(document.querySelectorAll('video'));
  function marca(v,on){v.dataset.parado=on?'':'1';var b=v.parentElement.querySelector('.pausa');if(b)b.textContent=on?T('Pausar','Pause'):T('Reproduzir','Play')}
  var vistos=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;v.dataset.visto=e.isIntersecting?'1':'';if(e.isIntersecting&&!v.dataset.parado)v.play().catch(function(){});else v.pause()})},{threshold:.15});
  /* cena ao vivo da ILUMI: segue a rolagem na abertura, toca em laço nas outras páginas */
  var cenas=[].slice.call(document.querySelectorAll('.ilumi')).map(function(x){var ro=x.hasAttribute('data-rola');if(ro&&calma||!window.ilumiCena)return null;var c=window.ilumiCena(x,calma?'parado':ro?'rolagem':'laco'),b=x.parentElement.querySelector('.pausa');c.ro=ro;if(b){if(calma)b.remove();else{var on=true;b.addEventListener('click',function(){on=!on;c.toca(on);b.textContent=on?T('Pausar','Pause'):T('Reproduzir','Play')})}}return c}).filter(Boolean),guia=cenas.filter(function(c){return c.ro})[0];
  document.querySelectorAll('.corre').forEach(function(x){var t=x.parentElement,b=t.querySelector('.pausa');if(!b)return;if(calma)return b.remove();b.addEventListener('click',function(){b.textContent=t.classList.toggle('quieta')?T('Reproduzir','Play'):T('Pausar','Pause')})});
  /* faixa com vídeo: clicar em qualquer ponto abre o projeto, menos no botão de pausa */
  document.querySelectorAll('.comvideo').forEach(function(f){f.addEventListener('click',function(ev){if(!ev.target.closest('a,button'))f.querySelector('h3 a').click()})});
  vids.forEach(function(v){marca(v,!calma);vistos.observe(v);var b=v.parentElement.querySelector('.pausa');if(b)b.addEventListener('click',function(){var on=!!v.dataset.parado;[v].concat([].slice.call(v.parentElement.querySelectorAll('.cel video'))).forEach(function(x){marca(x,on);on?x.play():x.pause()})})});
  /* nome que estica: cada letra vai do condensado ao expandido */
  var n=document.querySelector('.nome');
  if(n){
    var L=[{"w":[493,925],"a":[50,-0,50,-687,269,-687,344,-687,385.5,-660.5,427,-634,444,-588.5,461,-543,461,-487,461,-423,444,-373,427,-323,389,-297,486,-0,350,-0,271,-253,181,-253,181,-0,181,-363,250,-363,295,-363,312,-393,329,-423,329,-475,329,-509,321.5,-531.5,314,-554,296.5,-565,279,-576,246,-576,181,-576],"b":[92,-0,92,-687,647,-687,721,-687,768.5,-657,816,-627,840,-578,864,-529,864,-469,864,-407,832.5,-353.5,801,-300,737,-269,880,-0,686,-0,565,-238,265,-238,265,-0,265,-374,596,-374,638,-374,662.5,-399.5,687,-425,687,-465,687,-493,676,-512,665,-531,645,-541,625,-551,596,-551,265,-551],"o":"MLLQQQQQLLLLLZMLQQQQQLZ"},{"a":[144,12,89,12,64,-21,39,-54,39,-124,39,-527,154,-527,154,-157,154,-144,156,-133.5,158,-123,162,-114.5,166,-106,174,-102,182,-98,193,-98,212,-98,225,-111.5,238,-125,244,-153,250,-181,250,-221,250,-527,366,-527,366,-0,266,-0,259,-65,255,-65,243,-38,227,-21,211,-4,190.5,4,170,12,144,12],"w":[408,732],"o":"MQQLLLQQQQQQQLLLLLLQQQZ","b":[291,12,180,12,122.5,-41.5,65,-95,65,-204,65,-527,222,-527,222,-229,222,-198,230.5,-175.5,239,-153,255.5,-139,272,-125,295.5,-119,319,-113,348,-113,390,-113,426,-130,462,-147,484,-178,506,-209,506,-249,506,-527,663,-527,663,-0,537,-0,526,-89,517,-89,489,-51,451.5,-29,414,-7,373,2.5,332,12,291,12]},{"w":[413,743],"b":[424,12,361,12,307.5,-9.5,254,-31,216,-83,208,-83,195,-0,69,-0,69,-724,225,-724,225,-462,233,-462,255,-488,286,-505,317,-522,354.5,-530.5,392,-539,431,-539,509,-539,568.5,-509,628,-479,662,-418,696,-357,696,-263,696,-171,661.5,-109.5,627,-48,566,-18,505,12,424,12,381,-113,431,-113,466,-130,501,-147,519,-179,537,-211,537,-256,537,-271,537,-316,519,-348,501,-380,466.5,-397.5,432,-415,383,-415,345,-415,315.5,-404.5,286,-394,265.5,-375,245,-356,234.5,-329,224,-302,224,-267,224,-259,224,-214,242.5,-181,261,-148,296.5,-130.5,332,-113,381,-113],"a":[254,12,211,12,186.5,-10.5,162,-33,150,-64,145,-64,137,-0,43,-0,43,-724,158,-724,158,-468,163,-468,171,-490,184,-506,197,-522,215.5,-530.5,234,-539,259,-539,304,-539,331.5,-511,359,-483,372,-423.5,385,-364,385,-268,385,-170,371.5,-108.5,358,-47,329.5,-17.5,301,12,254,12,213,-92,233,-92,244,-106,255,-120,260,-150,265,-180,265,-228,265,-292,265,-341,260,-371,255,-401,243.5,-415,232,-429,213,-429,199,-429,188,-421,177,-413,170.5,-396.5,164,-380,161,-354,158,-328,158,-292,158,-228,158,-183,163,-152.5,168,-122,180,-107,192,-92,213,-92],"o":"MQQLLLLLLLQQQQQQQQQZMQQQLQQQQQQQLQQQZ"},{"o":"MQQQQQQQQQLLQQQQQQQLQQQQZMLQQQQQQQZ","b":[387,12,282,12,206,-17.5,130,-47,88.5,-108,47,-169,47,-263,47,-355,87.5,-416.5,128,-478,203.5,-508.5,279,-539,381,-539,488,-539,562,-509,636,-479,674,-420,712,-361,712,-274,712,-228,211,-228,214,-182,236,-153.5,258,-125,297.5,-112,337,-99,390,-99,414,-99,440.5,-104.5,467,-110,490.5,-120,514,-130,530,-145.5,546,-161,548,-183,708,-183,708,-141,686,-105,664,-69,622,-43,580,-17,520.5,-2.5,461,12,387,12,212,-323,545,-323,545,-349,533,-368.5,521,-388,498.5,-401.5,476,-415,447,-421.5,418,-428,384,-428,335,-428,297.5,-415.5,260,-403,238.5,-379.5,217,-356,212,-323],"w":[407,759],"a":[204,12,141,12,102.5,-15.5,64,-43,46,-104,28,-165,28,-263,28,-365,47,-425.5,66,-486,106.5,-512.5,147,-539,210,-539,268,-539,305.5,-515.5,343,-492,361,-435.5,379,-379,379,-279,379,-240,148,-240,148,-185,152,-150,156,-115,168.5,-98.5,181,-82,205,-82,219,-82,229.5,-87.5,240,-93,247,-105,254,-117,257.5,-137,261,-157,262,-185,377,-185,376,-135,365.5,-97.5,355,-60,333.5,-36,312,-12,279.5,-0,247,12,204,12,148,-307,259,-307,259,-345,257,-371.5,255,-398,249.5,-414.5,244,-431,233.5,-438,223,-445,207,-445,183,-445,170,-429.5,157,-414,152.5,-383.5,148,-353,148,-307]},{"o":"MLLLLQQQQQQLLLQQQQQQQLZ","a":[43,-0,43,-527,142,-527,150,-463,154,-463,165,-490,181,-506.5,197,-523,217.5,-531,238,-539,263,-539,301,-539,324.5,-524.5,348,-510,358.5,-480,369,-450,369,-404,369,-0,254,-0,254,-370,254,-383,252,-393.5,250,-404,246,-412.5,242,-421,234.5,-425.5,227,-430,215,-430,196,-430,183.5,-416,171,-402,164.5,-375,158,-348,158,-307,158,-0],"w":[408,732],"b":[69,-0,69,-527,195,-527,206,-438,215,-438,244,-476,280.5,-498,317,-520,358.5,-529.5,400,-539,440,-539,515,-539,565.5,-515.5,616,-492,641,-444,666,-396,666,-323,666,-0,510,-0,510,-298,510,-329,501,-351.5,492,-374,476,-388,460,-402,436.5,-408.5,413,-415,384,-415,342,-415,306,-397.5,270,-380,247.5,-349.5,225,-319,225,-278,225,-0]},{"w":[363,684],"b":[340,12,281,12,227,2.5,173,-7,130.5,-26,88,-45,63,-76,38,-107,38,-149,38,-154,38.5,-158,39,-162,40,-166,200,-166,200,-164,199.5,-161,199,-158,199,-156,199,-133,219,-119,239,-105,271.5,-98.5,304,-92,341,-92,376,-92,409.5,-96,443,-100,465,-111.5,487,-123,487,-147,487,-171,461,-182,435,-193,388.5,-198.5,342,-204,280,-213,233,-220,192.5,-231,152,-242,121.5,-259.5,91,-277,74,-305,57,-333,57,-374,57,-418,78,-449.5,99,-481,137.5,-501,176,-521,230,-530,284,-539,349,-539,406,-539,456.5,-530,507,-521,545,-502,583,-483,605,-455,627,-427,627,-390,627,-386,627,-382,627,-378,626,-375,466,-375,466,-380,466,-400,449,-412,432,-424,405,-429.5,378,-435,347,-435,336,-435,314,-434,292,-433,268.5,-429,245,-425,229,-416,213,-407,213,-390,213,-369,238,-359,263,-349,303.5,-344,344,-339,391,-333,441,-327,486.5,-318,532,-309,567.5,-291.5,603,-274,623,-244,643,-214,643,-166,643,-116,622,-81.5,601,-47,561.5,-26.5,522,-6,465.5,3,409,12,340,12],"a":[176,12,129,12,99,1,69,-10,51.5,-30.5,34,-51,27,-79,20,-107,20,-140,20,-145,20.5,-152.5,21,-160,22,-167,125,-167,124,-160,124,-154.5,124,-149,124,-143,124,-124,129,-109,134,-94,145.5,-85,157,-76,175,-76,193,-76,204,-83.5,215,-91,220.5,-105.5,226,-120,226,-141,226,-166,213.5,-181,201,-196,182,-206,163,-216,141,-226,121,-235,101,-246.5,81,-258,64,-276,47,-294,36.5,-321,26,-348,26,-388,26,-427,38,-455.5,50,-484,71.5,-502.5,93,-521,121,-530,149,-539,182,-539,215,-539,242.5,-530.5,270,-522,289,-505,308,-488,318,-464,328,-440,328,-408,328,-400,327.5,-390.5,327,-381,326,-373,224,-373,224,-396,224,-416,218.5,-428,213,-440,202.5,-445.5,192,-451,179,-451,168,-451,159.5,-447.5,151,-444,145.5,-436.5,140,-429,137,-419,134,-409,134,-396,134,-375,146,-361,158,-347,177.5,-338,197,-329,218,-319,239,-311,261,-299.5,283,-288,300.5,-270.5,318,-253,329,-226.5,340,-200,340,-160,340,-115,328,-82.5,316,-50,294,-29,272,-8,242.5,2,213,12,176,12],"o":"MQQQQQQLQQQQQQQQQQQQQQQQQQQQQQQQQLLQQQQQQQQQQQQQQQQQQZ"},{"a":[50,-0,50,-687,265,-687,324,-687,363.5,-667.5,403,-648,423.5,-611.5,444,-575,444,-523,444,-481,431.5,-448,419,-415,397.5,-393,376,-371,348,-359,348,-355,378,-346,402.5,-327.5,427,-309,441.5,-276.5,456,-244,456,-193,456,-124,428.5,-81.5,401,-39,350,-19.5,299,-0,227,-0,178,-113,248,-113,290,-113,307.5,-136,325,-159,325,-207,325,-234,317.5,-253.5,310,-273,293.5,-284,277,-295,250,-295,178,-295,178,-401,244,-401,269,-401,285,-412.5,301,-424,308.5,-445,316,-466,316,-495,316,-532,298,-554,280,-576,245,-576,178,-576],"o":"MLLQQQQQQLQQQQQQZMLQQQQQLZMLQQQQQLZ","b":[92,-0,92,-687,637,-687,692,-687,736,-665.5,780,-644,806,-606,832,-568,832,-517,832,-476,816.5,-444,801,-412,774.5,-391,748,-370,716,-360,716,-356,754,-348,784.5,-326,815,-304,832.5,-269.5,850,-235,850,-188,850,-126,821.5,-84,793,-42,745,-21,697,-0,638,-0,265,-134,592,-134,628,-134,650.5,-152.5,673,-171,673,-210,673,-232,663.5,-249,654,-266,635,-275.5,616,-285,588,-285,265,-285,265,-413,575,-413,601,-413,618.5,-422,636,-431,645.5,-447.5,655,-464,655,-484,655,-519,634,-537,613,-555,579,-555,265,-555],"w":[475,903]},{"a":[43,-0,43,-527,140,-527,147,-456,151,-456,160,-483,172,-501.5,184,-520,199.5,-529.5,215,-539,234,-539,241,-539,248.5,-538,256,-537,263,-534,263,-410,224,-410,207,-410,194.5,-402,182,-394,174,-378,166,-362,162,-336.5,158,-311,158,-276,158,-0],"b":[69,-0,69,-527,195,-527,206,-436,214,-436,227,-465,249.5,-488.5,272,-512,303,-525.5,334,-539,373,-539,391,-539,409,-536.5,427,-534,442,-529,442,-398,365,-398,327,-398,300.5,-385.5,274,-373,257.5,-351.5,241,-330,233,-303.5,225,-277,225,-248,225,-0],"o":"MLLLLQQQQQLLQQQQLZ","w":[260,455]},{"w":[201,294],"o":"MLLLZMLLLZ","a":[43,-612,43,-724,158,-724,158,-612,43,-0,43,-527,158,-527,158,-0],"b":[69,-608,69,-724,225,-724,225,-608,69,-0,69,-527,225,-527,225,-0]},{"o":"MQQQLLLLLLLLLLLQQLLQQQZ","a":[148,12,112,12,91.5,-2,71,-16,62.5,-42.5,54,-69,54,-105,54,-431,14,-431,14,-527,57,-527,77,-682,170,-682,170,-527,228,-527,228,-431,170,-431,170,-127,170,-106,175,-96,180,-86,195,-86,228,-86,228,-3,214,1,199.5,4.5,185,8,172.5,10,160,12,148,12],"b":[304,12,243,12,203.5,-3.5,164,-19,145,-56.5,126,-94,126,-159,126,-413,24,-413,24,-527,131,-527,162,-683,282,-683,282,-527,427,-527,427,-413,282,-413,282,-179,282,-141,296.5,-121.5,311,-102,359,-102,427,-102,427,-5,413,-0,390.5,4,368,8,344.5,10,321,12,304,12],"w":[245,470]},{"a":[205,12,145,12,106,-16,67,-44,47.5,-105,28,-166,28,-263,28,-361,47.5,-422,67,-483,106,-511,145,-539,205,-539,264,-539,303.5,-511,343,-483,363,-422,383,-361,383,-263,383,-166,363,-105,343,-44,303.5,-16,264,12,205,12,205,-84,227,-84,239.5,-97.5,252,-111,257.5,-142,263,-173,263,-226,263,-301,263,-354,257.5,-385,252,-416,239.5,-429.5,227,-443,205,-443,184,-443,171,-429.5,158,-416,153,-385,148,-354,148,-301,148,-226,148,-173,153,-142,158,-111,171,-97.5,184,-84,205,-84],"b":[380,12,277,12,202.5,-19,128,-50,87.5,-111.5,47,-173,47,-264,47,-356,87.5,-417,128,-478,202.5,-508.5,277,-539,380,-539,483,-539,557.5,-508.5,632,-478,672.5,-417,713,-356,713,-264,713,-173,672.5,-111.5,632,-50,557.5,-19,483,12,380,12,380,-102,434,-102,472.5,-120.5,511,-139,531,-173,551,-207,551,-254,551,-274,551,-322,531,-355.5,511,-389,472.5,-407,434,-425,380,-425,325,-425,287,-407,249,-389,229,-355.5,209,-322,209,-274,209,-254,209,-207,229,-173,249,-139,287,-120.5,325,-102,380,-102],"w":[411,760],"o":"MQQQQQQQQQQQQZMQQQLQQQQQQLQQQZ"}],NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),pt=L.map(function(g){var e=document.createElementNS(NS,'path');svg.appendChild(e);g.o=g.o.split('');return e}),t=L.map(function(){return .5}),mx=null,my=0,t0=performance.now(),vis=true,livre=!calma,quadro=0;
    svg.setAttribute('aria-hidden','true');n.appendChild(svg);n.classList.add('vivo');
    function traco(g,k,ox,oy,e){var s='',i=0,q={M:2,L:2,Q:4,C:6,Z:0};for(var j=0;j<g.o.length;j++){s+=g.o[j];for(var c=0;c<q[g.o[j]];c++,i++){var v=g.a[i]+(g.b[i]-g.a[i])*k;s+=((c%2?oy:ox)+v*e).toFixed(1)+' '}}return s}
    function cabe(ids,alvo,quer){var o=0,r;for(var k=0;k<14;k++){var w=0,d=0;r=ids.map(function(i){var x=Math.max(0,Math.min(1,quer[i]+o)),f=L[i].w[1]-L[i].w[0];w+=L[i].w[0]+f*x;if(x>0&&x<1||k===0)d+=f;return x});if(Math.abs(w-alvo)<1||!d)break;o+=(alvo-w)/d}return r}
    function desenha(agora){
      var W=n.clientWidth;if(!W)return;var duas=W<600,linhas=duas?[[0,1,2,3,4,5],[6,7,8,9,10]]:[[0,1,2,3,4,5,6,7,8,9,10]],e=W/(duas?2760:5640),cap=700*e,H=duas?cap*2+cap*.22:cap;
      var fase=(agora-t0)/1000,quer=L.map(function(g,i){var c=(i+.5)/L.length,q;if(mx!==null){var dx=(mx-c)*L.length;q=1.15*Math.exp(-dx*dx/5)}else q=.5+.42*Math.sin(fase*.75-c*6.2);return q});
      linhas.forEach(function(ids,li){var r=cabe(ids,(duas?2840:5720)-(duas?0:210),quer),x=0;ids.forEach(function(i,j){t[i]+=(r[j]-t[i])*(livre?.09:1)});
        var soma=0;ids.forEach(function(i){soma+=L[i].w[0]+(L[i].w[1]-L[i].w[0])*t[i]});var es=(W+80*e-(duas?0:210*e))/soma;x=0;
        ids.forEach(function(i){if(i===6&&!duas)x+=210*e;pt[i].setAttribute('d',traco(L[i],t[i],x-40*e,li?H:cap,es<e*1.04&&es>e*.96?es:Math.min(es,e)));x+=(L[i].w[0]+(L[i].w[1]-L[i].w[0])*t[i])*Math.min(es,e*1.04)})});
      var vb='0 0 '+W+' '+H.toFixed(1);if(vb!==vbN){vbN=vb;svg.setAttribute('viewBox',vb)}var hh=H.toFixed(1)+'px';if(hh!==altN){altN=hh;svg.style.height=hh}}
    var altN='',ultN=0;
    var vbN='';
    function roda(a){if(!leve)desenha(a);else if(a-ultN>30&&!pag.classList.contains('coberta')){ultN=a;desenha(a)}quadro=livre&&vis?requestAnimationFrame(roda):0}
    function liga(){if(!quadro)quadro=requestAnimationFrame(roda)}
    new ResizeObserver(function(){if(!quadro)desenha(performance.now())}).observe(n);
    new IntersectionObserver(function(x){vis=x[0].isIntersecting;if(vis)liga()}).observe(n);
    var pag=document.querySelector('.cena');pag.addEventListener('pointermove',function(ev){if(ev.pointerType!=='mouse')return;var b=n.getBoundingClientRect();mx=(ev.clientX-b.left)/b.width});pag.addEventListener('pointerleave',function(){mx=null});
    var pb=document.querySelector('.tudo');function rot(){pb.textContent=livre?T('Pausar animação','Pause animation'):T('Reproduzir animação','Play animation')}rot();
    pb.addEventListener('click',function(){livre=!livre;rot();document.documentElement.classList.toggle('parado',!livre);document.querySelectorAll('.cena video').forEach(function(v){marca(v,livre);livre?v.play():v.pause()});if(guia)guia.toca(livre);if(livre)liga()});
  }
  /* a capa vira a imagem de abertura do projeto */
  function par(sl){return sl&&document.querySelector('.obra[href$="/'+sl+'"] figure,.obra[href$="'+sl+'.html"] figure')}
  document.addEventListener('click',function(e){var a=e.target.closest('.obra');if(a){sessionStorage.capa=a.getAttribute('href').split('/').pop().replace('.html','');a.querySelector('figure').style.viewTransitionName='capa'}});
  addEventListener('pagereveal',function(e){var f=par(sessionStorage.capa);if(e.viewTransition&&f){f.style.viewTransitionName='capa';e.viewTransition.finished.then(function(){f.style.viewTransitionName=''})}});
  addEventListener('pageshow',function(e){if(e.persisted)document.querySelectorAll('.obra figure').forEach(function(f){f.style.viewTransitionName=''})});
  /* abertura: a capa de sites sai da parede e cresce com a rolagem até virar a seção; faixa de marcas anda de lado */
  var raiz=document.documentElement,ab=document.querySelector('.abre'),tr2=document.querySelector('.marcas');
  if(ab){
    if(!calma)raiz.classList.add('anima');
    var cena=ab.querySelector('.cena'),tri=tr2.querySelector('.trilho'),larga=matchMedia('(min-width:761px) and (min-height:560px)'),dist=0,caps=[],ped=0,altC=0,larC=0,kA='',tA='';
    function mede(){altC=cena.offsetHeight;larC=innerWidth;var on=!calma&&larga.matches;tr2.classList.toggle('presa',on);dist=on?tri.scrollWidth-innerWidth:0;tr2.style.height=on?dist*.62+innerHeight+'px':'';tri.style.transform='';caps=[].map.call(tri.querySelectorAll('.folha'),function(f){var h=f.firstElementChild;h.style.transform='';return{h:h,x:f.offsetLeft,m:on?f.lastElementChild.offsetWidth-h.offsetWidth:0}});rola()}
    function lim(v){return Math.max(0,Math.min(1,v))}
    function rola(){ped=0;var r=ab.getBoundingClientRect(),c=r.height-altC,p=c>0?lim(-r.top/c):0;
      var k=lim(p/.8);k=k*k*(3-2*k);kk=k;if(naTela&&!laco&&her)encaixa();var ks=k.toFixed(4);if(ks!==kA){kA=ks;cena.style.setProperty('--k',ks)}cena.classList.toggle('coberta',k>=.999);
      if(dist){var q=tr2.getBoundingClientRect();var dx=Math.max(0,Math.min(dist,-q.top/.62));tri.style.transform='translate3d('+(-dx).toFixed(1)+'px,0,0)';caps.forEach(function(o){o.h.style.transform='translateX('+Math.max(0,Math.min(o.m,dx-o.x)).toFixed(1)+'px)'})}}
    /* a capa de sites é uma peça da parede: fica presa à vaga da terceira coluna e cresce dela até encher a tela */
    var muro=ab.querySelector('.muro'),her=ab.querySelector('.heroi'),vaga=ab.querySelector('.vaga'),col=vaga&&vaga.parentElement,kk=0,naTela=true,laco=0,fixo=null;
    function m2(e){var t=getComputedStyle(e).transform;return new DOMMatrixReadOnly(t==='none'?'':t)}
    function posiciona(){if(calma||!vaga)return;col.style.marginTop='0px';cena.style.setProperty('--ar',her.offsetWidth/her.offsetHeight);
      var m=m2(muro),x=col.offsetLeft+vaga.offsetWidth/2-muro.offsetWidth/2,y=vaga.offsetTop-col.offsetTop+vaga.offsetHeight/2+col.offsetTop-muro.offsetHeight/2;
      var quer=-cena.offsetHeight*(innerWidth<761?.2:.17);col.style.marginTop=((quer-m.b*x)/m.d-y).toFixed(1)+'px';fixo=null}
    function encaixa(){laco=0;if(calma||!vaga)return;if(kk>=.999){her.style.transform='none';return}
      /* no celular a coluna da capa não balança: mede uma vez e só refaz a conta com a rolagem */
      if(leve){if(!fixo){var m0=m2(muro),z0=1.04+kk*.5;fixo={a:m0.a/z0,b:m0.b/z0,c:m0.c/z0,d:m0.d/z0,x:col.offsetLeft+vaga.offsetLeft-(vaga.offsetParent===col?0:col.offsetLeft)+vaga.offsetWidth/2-muro.offsetWidth/2,y:(vaga.offsetParent===col?col.offsetTop:0)+vaga.offsetTop+vaga.offsetHeight/2-muro.offsetHeight/2,e:vaga.offsetWidth/her.offsetWidth,w:cena.offsetWidth/2-(her.offsetLeft+her.offsetWidth/2),h:cena.offsetHeight/2-(her.offsetTop+her.offsetHeight/2)}}
        var q=fixo,z=1.04+kk*.5,g=function(a,b){return(a+(b-a)*kk).toFixed(5)};
        her.style.transform='matrix('+[g(q.a*z*q.e,1),g(q.b*z*q.e,0),g(q.c*z*q.e,0),g(q.d*z*q.e,1),g(q.w+z*(q.a*q.x+q.c*q.y),0),g(q.h+z*(q.b*q.x+q.d*q.y),0)].join(',')+')';return}
      var m=m2(muro),c=m2(col),x=col.offsetLeft+vaga.offsetLeft-(vaga.offsetParent===col?0:col.offsetLeft)+vaga.offsetWidth/2-muro.offsetWidth/2,y=(vaga.offsetParent===col?col.offsetTop:0)+vaga.offsetTop+c.f+vaga.offsetHeight/2-muro.offsetHeight/2,e=vaga.offsetWidth/her.offsetWidth;
      var cx=cena.offsetWidth/2+m.a*x+m.c*y-(her.offsetLeft+her.offsetWidth/2),cy=cena.offsetHeight/2+m.b*x+m.d*y-(her.offsetTop+her.offsetHeight/2),f=function(a,b){return (a+(b-a)*kk).toFixed(5)};
      her.style.transform='matrix('+[f(m.a*e,1),f(m.b*e,0),f(m.c*e,0),f(m.d*e,1),f(cx,0),f(cy,0)].join(',')+')';
      if(naTela)laco=requestAnimationFrame(encaixa)}
    new IntersectionObserver(function(x){naTela=x[0].isIntersecting;if(naTela&&!laco)encaixa()}).observe(ab);
    /* a barra do Safari muda a altura da janela durante a rolagem: só refaz se a largura mudar */
    function mudou(){return!leve||innerWidth!==larC}
    addEventListener('resize',function(){if(mudou())posiciona()});addEventListener('load',function(){posiciona()});posiciona();
    addEventListener('scroll',function(){if(!ped)ped=requestAnimationFrame(rola)},{passive:true});
    addEventListener('resize',function(){if(mudou())mede()});addEventListener('load',mede);mede();
    tri.addEventListener('focusin',function(e){if(!dist)return;var f=e.target.closest('.folha'),y=tr2.getBoundingClientRect().top+scrollY;requestAnimationFrame(function(){tr2.querySelector('.janela').scrollLeft=0;scrollTo({top:y+Math.min(dist,f.offsetLeft)*.62,behavior:'instant'})})});
    if(!calma)cena.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;cena.style.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));cena.style.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3))});
  }
  /* prévia da galeria na página inicial: gira devagar e um pouco com a rolagem */
  var pr=document.querySelector('.previa');
  if(pr){
    var pvr=pr.querySelector('.pvr'),base=[].slice.call(pvr.children),pvb=pr.querySelector('.para-previa'),pcols=[],pan=!calma,pve=false,pq=0,ang=0,pa=0,PS=15,RR=0,yl=null;
    var armaP=function(){var W=pr.clientWidth,pe=W<760,P=W*(pe?.8:.62);PS=pe?30:15;RR=P*.85;pr.querySelector('.pvs').style.perspective=P+'px';
      var lg=2*RR*Math.tan(PS/2*Math.PI/180)-(pe?12:18),tot=360/PS;pcols.forEach(function(c){if(base.indexOf(c)<0)c.remove()});pcols=[];
      for(var i=0;i<tot;i++){var c=i<base.length?base[i]:base[i%base.length].cloneNode(true);if(i>=base.length)pvr.appendChild(c);c.style.width=lg+'px';c.style.left=-lg/2+'px';c.style.transform='rotateY('+-i*PS+'deg) translateZ('+-RR+'px)';pcols.push(c)}
      pvr.classList.add('curvo');poe()};
    var poe=function(){pvr.style.transform='translateZ('+RR.toFixed(1)+'px) rotateY('+ang.toFixed(3)+'deg)';pcols.forEach(function(c,i){var d=((i*PS-ang)%360+540)%360-180;c.style.visibility=Math.abs(d)<66?'':'hidden'})};
    var giraP=function(a){pq=0;var dt=Math.min(60,a-pa);pa=a;var y=scrollY;if(yl!==null)ang+=Math.max(-40,Math.min(40,y-yl))*.012;yl=y;ang+=dt*.0022;poe();if(pve&&pan)pq=requestAnimationFrame(giraP)};
    new IntersectionObserver(function(x){pve=x[0].isIntersecting;yl=null;if(pve&&pan&&!pq)pq=requestAnimationFrame(giraP)}).observe(pr);
    if(calma)pvb.remove();else pvb.addEventListener('click',function(){pan=!pan;yl=null;pr.classList.toggle('quieta',!pan);pvb.textContent=pan?T('Pausar movimento','Pause motion'):T('Reproduzir movimento','Play motion');if(pan&&pve&&!pq)pq=requestAnimationFrame(giraP)});
    var lP=innerWidth;addEventListener('resize',function(){if(!leve||innerWidth!==lP){lP=innerWidth;armaP()}});armaP();
  }
  /* galeria: parede curva que gira com a rolagem, ou grade simples */
  var g=document.querySelector('.parede');
  if(g){
    var it=[].slice.call(g.querySelectorAll('a')),f=[].slice.call(document.querySelectorAll('.filtros button')),sel=document.querySelector('.marcaf select'),d=document.querySelector('dialog'),im=d.querySelector('img'),vi=d.querySelector('video'),c=d.querySelector('p'),lk=d.querySelector('.barra a'),at=0,tipo='tudo';
    var volta=document.querySelector('.volta'),palco=volta.querySelector('.palco'),rd=volta.querySelector('.roda'),tm=document.querySelector('.troca-modo'),para=volta.querySelector('.para'),sec=document.querySelector('.galeria');
    var curva=!calma,anda=!calma,G=null,vivas={},raf=0,ant=0,tempo=0,mx=0,my=0,ox=0,oy=0,pos=0,ve=false;
    function vis(){return it.filter(function(a){return !a.hidden})}
    function filtra(){it.forEach(function(a){a.hidden=tipo!=='tudo'&&a.dataset.c!==tipo||!!sel.value&&a.dataset.m!==sel.value});f.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.c===tipo)});monta()}
    function monta(){
      var v=vis(),on=curva&&v.length>=14;tm.hidden=calma||v.length<14;tm.textContent=curva?T('Ver em grade','View as grid'):T('Ver na parede curva','View on the curved wall');
      sec.classList.toggle('curva',on);volta.hidden=!on;for(var k in vivas)vivas[k].remove();vivas={};G=null;if(!on)return;
      var W=palco.clientWidth,H=palco.clientHeight,pe=W<760,P=W*(pe?.8:.62),R=P*.85,passo=(pe?32:15.5)*Math.PI/180,larg=2*R*Math.tan(passo/2)-(pe?12:18),cols=[],alvo=H*1.25;
      /* no máximo uma volta completa: as peças que sobram alongam as colunas */
      var volta1=Math.floor(2*Math.PI/passo),total=v.reduce(function(s,a){var i=a.querySelector('img');return s+Math.round(larg/Math.min(1.8,i.width/i.height))+50+(pe?14:22)},0);alvo=Math.max(alvo,total/volta1);
      if(v.length/5<9)alvo=0;var pc=Math.max(1,Math.floor(v.length/9)),cur=[],h=0;
      v.forEach(function(a){var i=a.querySelector('img'),alt=Math.round(larg/Math.min(1.8,i.width/i.height))+50+(pe?14:22);cur.push({a:a,h:alt,y:h});h+=alt;if(alvo?h>=alvo:cur.length>=pc){cols.push({p:cur,h:h});cur=[];h=0}});
      if(cur.length)cols.push({p:cur,h:h});
      palco.style.perspective=P+'px';G={W:W,H:H,R:R,passo:passo,larg:larg,cols:cols,px:pe?200:230};volta.style.height=H+cols.length*G.px+'px';liga()}
    function coluna(n){var q=G.cols[((n%G.cols.length)+G.cols.length)%G.cols.length],e=document.createElement('div'),dn=document.createElement('div'),vz=Math.ceil(G.H*1.6/q.h)+1;e.className='aro';e.appendChild(dn);
      e.style.width=G.larg+'px';e.style.left=-G.larg/2+'px';e.q=q;e.d=dn;
      for(var r=0;r<vz;r++)q.p.forEach(function(p){var i=p.a.querySelector('img'),b=p.a.querySelector('b').textContent,fg=document.createElement('figure'),m=document.createElement('img'),fc=document.createElement('figcaption'),s=document.createElement('small');
        m.src=i.getAttribute('src');m.alt='';m.draggable=false;m.style.height=Math.round(G.larg/Math.min(1.8,i.width/i.height))+'px';fc.textContent=b;s.textContent=p.a.dataset.r.replace('Em parceria com','Com').replace('In partnership with','With').replace(/ (Marketing|Solutions)/,'');fc.appendChild(s);fg.appendChild(m);fg.appendChild(fc);fg.style.top=r*q.h+p.y+'px';fg.a=p.a;fg.t=r*q.h+p.y;fg.h=p.h;fg.on=true;dn.appendChild(fg)});e.fs=[].slice.call(dn.children);e.vz=1e9;
      rd.appendChild(e);return e}
    function quadro(agora){raf=0;if(!G)return;var dt=Math.min(60,agora-ant);ant=agora;if(anda)tempo+=dt/1000;
      var al=Math.max(0,Math.min(1,-volta.getBoundingClientRect().top/(volta.offsetHeight-G.H)))*G.cols.length;pos+=(al-pos)*(Math.abs(al-pos)>3?1:.09);ox+=(mx-ox)*.06;oy+=(my-oy)*.06;
      rd.style.transform='translateZ('+G.R+'px) rotateX('+(oy*-2.5).toFixed(3)+'deg) rotateY('+(ox*3.5).toFixed(3)+'deg)';
      var lim=62*Math.PI/180/G.passo,a=Math.ceil(pos-lim),b=Math.floor(pos+lim);
      for(var k in vivas)if(k<a||k>b){vivas[k].remove();delete vivas[k]}
      for(var n=a;n<=b;n++){var e=vivas[n]||(vivas[n]=coluna(n)),an=(n-pos)*G.passo,L=e.q.h,y=((tempo*(14+(Math.abs(n)%3)*5)*(n%2?1:-1)+Math.abs(n)*137)%L+L)%L;
        e.style.transform='rotateY('+(-an).toFixed(5)+'rad) translateZ('+-G.R+'px)';var ty=-G.H*.8-L+y;e.d.style.transform='translateY('+ty.toFixed(1)+'px)';
        /* só as peças perto da tela ficam desenhadas */
        if(Math.abs(ty-e.vz)>60){e.vz=ty;e.fs.forEach(function(g){var on=ty+g.t+g.h>-G.H*.8-160&&ty+g.t<G.H*.8+160;if(on!==g.on){g.on=on;g.style.display=on?'':'none'}})}}
      if(ve&&!d.open)raf=requestAnimationFrame(quadro)}
    function liga(){if(!raf&&G)raf=requestAnimationFrame(quadro)}
    new IntersectionObserver(function(x){ve=x[0].isIntersecting;if(ve)liga()}).observe(volta);
    var lg=innerWidth;addEventListener('resize',function(){if(innerWidth!==lg){lg=innerWidth;monta()}});
    tm.addEventListener('click',function(){curva=!curva;monta();scrollTo({top:0,behavior:'instant'})});
    para.addEventListener('click',function(){anda=!anda;para.textContent=anda?T('Pausar movimento','Pause motion'):T('Retomar movimento','Resume motion')});
    /* atalhos: saltam direto, sem girar a parede pelo caminho */
    volta.querySelector('.ir-filtros').addEventListener('click',function(){scrollTo({top:0,behavior:'instant'});(document.querySelector('.filtros [aria-pressed=true]')||tm).focus({preventScroll:true})});
    volta.querySelector('.ir-contato').addEventListener('click',function(e){e.preventDefault();var k=document.getElementById('contato');scrollTo({top:k.getBoundingClientRect().top+scrollY,behavior:'instant'});k.querySelector('a').focus({preventScroll:true})});
    /* arrastar gira a parede; um clique sem arrasto abre a peça */
    var px=null,andou=0;
    palco.addEventListener('pointerdown',function(e){if(e.button||e.target.closest('.sair'))return;px=e.clientX;andou=0});
    addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&anda){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}if(px===null||!G)return;var dx=e.clientX-px;px=e.clientX;andou+=Math.abs(dx);if(andou>5){palco.classList.add('pega');scrollBy({top:-dx*G.px/G.larg,behavior:'instant'})}});
    ['pointerup','pointercancel'].forEach(function(t){addEventListener(t,function(){px=null;palco.classList.remove('pega')})});
    palco.addEventListener('click',function(e){var x=e.target.closest('figure');if(x&&andou<=5)abre(x.a)});
    f.forEach(function(x){x.addEventListener('click',function(){tipo=x.dataset.c;filtra();history.replaceState(null,'',tipo==='tudo'?location.pathname:'#'+tipo)})});sel.addEventListener('change',filtra);
    if(f.some(function(x){return '#'+x.dataset.c===location.hash}))tipo=location.hash.slice(1);
    function mostra(i){var v=vis();at=(i+v.length)%v.length;var a=v[at],t=a.querySelector('img').alt,w=a.dataset.v;im.hidden=!!w;vi.hidden=!w;vi.pause();if(w){vi.src=w;vi.poster=a.href;vi.setAttribute('aria-label',t)}else{vi.removeAttribute('src');im.src=a.href;im.alt=t}
      c.textContent=t+'. '+a.dataset.r+'.';lk.hidden=!a.dataset.p;if(a.dataset.p)lk.href=a.dataset.p}
    function abre(a){if(!d.showModal){location.href=a.href;return}mostra(vis().indexOf(a));d.showModal()}
    it.forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||!d.showModal)return;e.preventDefault();abre(a)})});
    d.querySelector('[data-v="-1"]').onclick=function(){mostra(at-1)};d.querySelector('[data-v="1"]').onclick=function(){mostra(at+1)};d.querySelector('[data-v="0"]').onclick=function(){d.close()};
    d.addEventListener('keydown',function(e){if(e.target===vi)return;if(e.key==='ArrowLeft')mostra(at-1);if(e.key==='ArrowRight')mostra(at+1)});
    /* popup: a galeria para atrás do desfoque; clicar fora da arte fecha */
    d.addEventListener('click',function(e){if(e.target===d||e.target.matches('.visor,figure'))d.close()});
    d.addEventListener('close',function(){vi.pause();ant=performance.now();liga();var v=vis();if(G)tm.focus({preventScroll:true});else if(v[at])v[at].focus();im.removeAttribute('src')});
    filtra();
  }
})();
