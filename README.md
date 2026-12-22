# Giga Dev — Site institucional (versão 2.1)

Landing page responsiva da Giga Dev, pronta para abrir no VS Code e publicar como site estático. Feita com **HTML, CSS e JavaScript puro**, sem instalação de pacotes.

## Como visualizar

1. Abra esta pasta no VS Code.
2. Abra `index.html` no navegador, ou execute com a extensão **Live Server**.
3. Ajuste os textos e informações de projetos conforme desejar.

## Como ativar o contato

Abra o arquivo `config.js` e preencha os valores verdadeiros da sua marca:

```js
window.GIGADEV_CONFIG = {
  whatsapp: "5551999409577",  // número da Giga Dev configurado
  email: "",                    // contato opcional, usado se não houver WhatsApp
  instagram: ""                 // URL completa: https://www.instagram.com/seuusuario/
};
```

- O **WhatsApp já está configurado** para (51) 99940-9577. Se houver um número válido, o formulário abre uma conversa com a mensagem já preparada (a pessoa precisa tocar em *enviar*).
- Se o WhatsApp estiver vazio e o **e-mail** configurado, abre o app de e-mail.
- Se nenhum canal estiver configurado, o formulário **apenas copia/prepara a mensagem**. Não envia os dados para lugar nenhum. Antes de publicar, configure ao menos um canal.
- O formulário não tem backend e **não armazena contatos**. Para receber dados em banco, é preciso implementar uma API.

## Estrutura

- `index.html` — conteúdo, estrutura e SEO básico.
- `styles.css` — identidade visual, layout e responsividade.
- `script.js` — menu, animações e contato.
- `config.js` — seus canais de contato.
- `logo-gigadev.png` — marca oficial enviada, recortada para fundo transparente.
- `favicon.png` — ícone G derivado do logotipo oficial.
- `logo-original.jpg` — cópia preservada da imagem original.

## Antes de publicar

- WhatsApp **já configurado** em `config.js` (55 51 99940-9577). Confira antes da publicação.
- Confirmar o texto dos projetos MS Barbearia e Barbearia Bilhalva antes de divulgar como portfólio.
- Logotipo oficial já aplicado no cabeçalho, rodapé e favicon.
- Definir domínio e hospedagem. Por ser estático, pode ser hospedado em GitHub Pages, Netlify ou Cloudflare Pages.
- O site carrega fontes opcionais do Google Fonts; sem internet usa fontes alternativas.
- Testar a abertura do WhatsApp e todos os links com o domínio final.

## Paleta

- Fundo azul-acinzentado: `#101c29` / `#111e2a`
- Aqua Splash: `#3be0c8`
- Texto principal: `#f4f8f8`

Criado como ponto de partida editável da identidade Giga Dev.

## Atualizações na versão 2

- Logotipo oficial fornecido incorporado no topo e rodapé, com recorte transparente sem redesenhar o símbolo.
- Link direto ao WhatsApp e formulário que abre uma mensagem pronta para o mesmo número.
- Atalho flutuante para contato no desktop e celular.
- Também há versão de prévia em HTML único (`gigadev-site-v2.html`) fora da pasta.


## Novidades da versão 2.1

1. **Botões magnéticos:** “Vamos conversar” no cabeçalho e “Fale com a gente” (WhatsApp) acompanham suavemente o cursor quando ele se aproxima.
2. **Spotlight do cursor:** halo Aqua Splash discreto em torno do mouse, sem bloquear cliques.
3. **Tilt nos cartões:** “Sites profissionais”, “Agendamentos online” e “Sistemas sob medida” inclinam-se levemente conforme o mouse, com reflexo suave.
4. **Scroll reveal:** títulos, serviços, portfólio, benefícios, FAQ e contato surgem ao rolar, com pequenos atrasos escalonados.
5. **Botão voltar ao topo:** flutuante, acima do WhatsApp, exibido após descer a página.

Os efeitos de cursor só são ativados em dispositivos com mouse/hover e sem preferência por redução de movimento. No celular, os cartões permanecem estáveis e clicáveis; o botão voltar ao topo continua funcional. Sem JavaScript, o conteúdo permanece visível.
