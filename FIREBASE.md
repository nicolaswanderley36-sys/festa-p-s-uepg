# Ativar confirmações no Firebase

O site usa o **Realtime Database** do projeto `pos-uepg-alagado`. A lista é lida publicamente. Cada navegador usa uma conta anônima do Firebase para escrever em seu próprio registro.

1. Abra o [console do Firebase](https://console.firebase.google.com/), selecione `pos-uepg-alagado` e clique na engrenagem ao lado de **Visão geral do projeto → Configurações do projeto → Geral**.
2. Em **Seus apps**, selecione o app Web desse site. Se ainda não existir, clique em **Adicionar app → Web (`</>`)**, dê um apelido, como **Site Alagados**, e clique em **Registrar app**. O site pode continuar no GitHub Pages.
3. Na seção **Configuração do SDK**, escolha **Configuração** e copie as propriedades do objeto `firebaseConfig` para [`firebase-config.js`](firebase-config.js). Confira se `databaseURL` continua apontando para `https://pos-uepg-alagado-default-rtdb.firebaseio.com`. Deixe `emuladores` como `null`. Use apenas a configuração pública do app Web.
4. Abra **Criação → Authentication → Começar**, se for a primeira vez. Em **Método de login**, clique em **Anônimo**, ative e salve.
5. Abra **Criação → Realtime Database → Dados** e, no menu de três pontos, escolha **Exportar JSON** para salvar uma cópia dos registros existentes. Na aba **Regras**, guarde uma cópia das regras atuais e verifique se elas trazem uma data de vencimento do modo de teste.
6. Antes de liberar a versão atualizada no GitHub Pages, publique no editor de **Regras** o conteúdo de [`database.rules.json`](database.rules.json). Se o mesmo banco armazenar dados de outro aplicativo, preserve as regras dos caminhos dele e incorpore a entrada `presencas`; uma permissão ampla de escrita na raiz também precisará ser removida. As regras devem ser publicadas antes do novo site para garantir que cada visitante só possa escrever no próprio registro. Durante a troca, a versão antiga ainda poderá ler a lista, mas suas gravações serão recusadas.
7. Publique no GitHub Pages a versão que contém o `firebase-config.js` configurado. Em **Authentication → Configurações → Domínios autorizados**, confira se `nicolaswanderley36-sys.github.io` (ou o domínio personalizado usado) está na lista e use **Adicionar domínio** se necessário. Faça a primeira conferência em produção somente com uma resposta real. Use os emuladores para testes com nomes fictícios.

## Registros antigos e troca de aparelho

Os registros da versão anterior continuam aparecendo com a classificação da resposta correspondente e preservam sua ordem original. O identificador antigo, guardado no navegador, não comprova a autoria. Quando as novas regras forem publicadas, esses registros ficam somente para leitura no site. Se uma pessoa que já havia respondido no site antigo registrar uma nova resposta, o organizador pode conferir e remover a entrada antiga em **Realtime Database → Dados → presencas**.

Respostas novas podem ser atualizadas no mesmo navegador e perfil, enquanto os dados locais do Firebase forem mantidos. Outro aparelho, outro navegador, uma sessão anônima ou a limpeza dos dados do site criam uma nova identidade. Se houver a necessidade de corrigir uma entrada antiga, o ajuste é feito pelo organizador no console.

## Testes locais

Com Java 21 e a Firebase CLI instalados, execute `firebase emulators:start --only auth,database --project demo-alagados` para validar o comportamento no projeto de demonstração. A suíte de emuladores é separada da produção e usa a mesma definição de regras.
