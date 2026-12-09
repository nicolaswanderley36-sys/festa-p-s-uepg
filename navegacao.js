(() => {
  const paginas = document.getElementById("paginas");
  const menu = document.querySelector("nav");
  const abas = Array.from(menu.querySelectorAll('a[href^="#"]'));
  const secoes = abas.map(aba => document.getElementById(aba.hash.slice(1)));
  let indiceAtual = -1;

  function mostrarPagina() {
    const destino = location.hash.slice(1);
    const indice = Math.max(0, secoes.findIndex(secao => secao.id === destino));
    if (indice === indiceAtual) return;

    const anterior = secoes[indiceAtual];
    const atual = secoes[indice];
    const abaAtual = abas[indice];
    if (anterior && anterior.contains(document.activeElement)) {
      abaAtual.focus({ preventScroll: true });
    }

    for (const secao of secoes) {
      secao.hidden = secao !== atual;
      secao.classList.toggle("ativa", secao === atual);
      secao.classList.remove("entra-direita", "entra-esquerda");
    }

    for (const aba of abas) {
      aba.classList.toggle("ativo", aba === abaAtual);
      if (aba === abaAtual) {
        aba.setAttribute("aria-current", "page");
      } else {
        aba.removeAttribute("aria-current");
      }
    }

    if (anterior) {
      atual.classList.add(indice > indiceAtual ? "entra-direita" : "entra-esquerda");
    }
    indiceAtual = indice;
    window.scrollTo(0, 0);
  }

  mostrarPagina();
  paginas.setAttribute("data-navegacao", "");
  window.addEventListener("hashchange", mostrarPagina);
})();
