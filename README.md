# Alagados 19/12

Site do pós-vestibular da UEPG. O site usa HTML, CSS e JavaScript e pode ser servido diretamente pelo GitHub Pages.

## Onde editar

| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | Textos, programação, galeria e formulário |
| `estilos.css` | Paleta, tipografia, layout e animações das presenças |
| `navegacao.js` e `navegacao.css` | Abas, navegação por endereço e transição lateral |
| `evento.js` | Data do evento e contagem regressiva |
| `imagens/` | Fotos em WebP com dois tamanhos para diferentes telas |
| `fontes/` | Fontes Anton e Manrope, com suas licenças |
| `presencas.js` e `firebase-config.js` | Formulário, lista ao vivo e configuração pública do Firebase |
| `database.rules.json` e `firebase.json` | Regras do Realtime Database e configuração do emulador |

## Abrir no computador

Na raiz do repositório, rode `python3 -m http.server 8000` e abra `http://localhost:8000/`. As três abas, fotos e contagem regressiva podem ser verificadas antes de configurar o Firebase.

## Publicar no GitHub Pages

1. Configure o Firebase conforme o [guia de configuração](FIREBASE.md).
2. Integre a branch revisada à `main`.
3. No repositório do GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **Deploy from a branch**. Em **Branch**, escolha **main** e **/(root)**. Clique em **Save**.
5. Aguarde o endereço aparecer em **Settings → Pages**. Abra o link e confira as três abas. Se o deploy falhar, consulte a execução de **pages build and deployment** em **Actions**.

Após a configuração, os commits em `main` atualizam o site. Os caminhos do HTML são relativos e funcionam no endereço de projeto do GitHub Pages.
