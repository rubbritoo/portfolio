# Portfólio de Rubens Brito

Site com projetos de web design e design gráfico, em português e inglês.

**No ar:** [rubensbrito.com.br](https://rubensbrito.com.br)

![Página inicial do portfólio](docs/capa.jpg)

## O que tem aqui

- Página inicial, lista de sites, galeria com filtros, currículo e páginas de projeto, cada uma com versão em inglês
- HTML, CSS e JavaScript, sem framework
- Animações ligadas à rolagem, com versão própria para computador e celular
- Botão para pausar as animações e respeito à opção de movimento reduzido do sistema
- Imagens em WebP e fontes servidas pelo próprio site
- Cabeçalhos de segurança (CSP e HSTS) no `.htaccess`

## Organização

```
site/
  index.html      página inicial
  todos.html      lista de sites
  galeria.html    galeria com filtros
  curriculo.html  currículo
  projetos/       uma página por projeto
  en/             versão em inglês
  conceito.css    estilos da página inicial
  conceito.js     abertura da página inicial
  sites.css/.js   seção dos sites
  marcas.css/.js  seção das artes por cliente
  galeria*        galeria e filtros
  ui.css/.js      menu e botões, usados em todas as páginas
  projeto.css     páginas de projeto
  arte/ img/ video/ fonts/
```

As páginas HTML saem de um gerador em Python, que não está neste repositório.

## Rodar no computador

```bash
cd site
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Nesse servidor simples, os links sem `.html` não abrem: no site, quem resolve isso é o `.htaccess`.

Os PDFs do currículo e os arquivos da fonte General Sans ficam só no site. Na cópia local, o texto aparece em Arial e o botão de baixar o currículo não funciona.

## Direitos

O código e os textos são de Rubens Brito. As peças, marcas e fotos pertencem aos respectivos clientes e aparecem aqui só para mostrar o trabalho. Parte delas foi feita em parceria com a Moketo Marketing e a Softwell. Não reutilize sem autorização.

As fontes Archivo e Andika são distribuídas sob a SIL Open Font License. O GSAP segue a licença padrão da GreenSock.
