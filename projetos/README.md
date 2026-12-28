# Projetos demonstrativos — Giga Dev

Esta pasta reúne os webapps demonstrativos da Giga Dev. Cada projeto mantém seus próprios arquivos de código, sem misturar os estilos ou scripts da página institucional.

## Estrutura

```text
gigadev-site/
├── index.html             # Site institucional
├── styles.css
├── script.js
├── assets/                # Arquivos da página institucional
└── projetos/              # Demonstrações
    ├── README.md
    ├── tempo/
    │   ├── index.html     # Giga Weather
    │   ├── styles.css     # CSS próprio
    │   ├── tempo.js       # Funcionalidades do Weather
    │   └── FONTES-FOTOS.md
    └── bolao/
        ├── index.html     # Giga Bolão
        ├── styles.css     # CSS próprio
        └── bolao.js       # Funcionalidades do Bolão
```

## Endereços públicos (inalterados)

- Giga Weather: https://gigadevbr.netlify.app/projetos/tempo/
- Giga Bolão: https://gigadevbr.netlify.app/projetos/bolao/

## Como adicionar um novo trabalho

1. Crie uma nova pasta `projetos/nome-do-projeto/`.
2. Inclua `index.html`, `styles.css` e `script.js` (ou outro nome descritivo para o JS).
3. Coloque imagens, ícones e demais materiais **dentro de uma subpasta `assets/` do próprio projeto**, quando necessário.
4. Use caminhos relativos para os arquivos locais, como `href="styles.css"` e `src="script.js"`.
5. Crie um card no `index.html` institucional apontando para `projetos/nome-do-projeto/index.html`.
6. Teste no Live Server e depois no Netlify, inclusive no celular, antes de divulgar.

**Observação:** os apps atuais ainda usam `../../logo-gigadev.png` e `../../favicon.png` da marca. Isso é intencional: identidade visual única; CSS e lógica das demonstrações são independentes. As fotos meteorológicas do Giga Weather são fornecidas externamente pelo Unsplash, com fontes registradas em `tempo/FONTES-FOTOS.md`.

Os dados do Giga Bolão ficam no navegador do visitante, enquanto o Giga Weather consulta a Open-Meteo.
