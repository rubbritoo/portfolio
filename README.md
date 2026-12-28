# Portfólio de Rubens Brito

Site com projetos de web design e design gráfico, em português e inglês.

**No ar:** [rubensbrito.com.br](https://rubensbrito.com.br)

![Página inicial do portfólio](docs/capa.jpg)

## O que tem aqui

- Página inicial, galeria com filtros, currículo e páginas de projeto, cada uma com versão em inglês
- HTML, CSS e JavaScript, sem framework
- Parede de trabalhos animada na abertura, que leva à seção de sites conforme a rolagem
- [Nuvem de Açúcar](https://rubensbrito.com.br/projetos/nuvem-de-acucar): mascote animada com GSAP e ScrollTrigger, que anda conforme a rolagem. Código em `site/projetos/nuvem/`
- Botões para pausar as animações e respeito à opção de movimento reduzido do sistema
- Imagens em WebP e fontes servidas pelo próprio site
- Cabeçalhos de segurança (CSP e HSTS) no `.htaccess`

## Organização

```
site/
  index.html      página inicial
  galeria.html    galeria com filtros
  curriculo.html  currículo
  projetos/       uma página por projeto
  en/             versão em inglês
  estilo.css      estilos
  site.js         animações, filtros e visualizador
  img/ video/ fonts/
```

As páginas HTML saem de um gerador em Python, que não está neste repositório.

## Rodar no computador

```bash
cd site
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Nesse servidor simples, os links sem `.html` não abrem: no site, quem resolve isso é o `.htaccess`.

Os PDFs do currículo e a cena 3D da ILUMI Studio ficam só no site. Sem ela, o quadro da ILUMI aparece vazio na cópia local.

## Direitos

O código e os textos são de Rubens Brito. As peças, marcas e fotos pertencem aos respectivos clientes e aparecem aqui só para mostrar o trabalho. Parte delas foi feita em parceria com a Moketo Marketing e a Softwell. Não reutilize sem autorização.

As fontes Archivo e Andika são distribuídas sob a SIL Open Font License. O GSAP segue a licença padrão da GreenSock.
