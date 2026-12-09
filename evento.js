const inicioDaFesta = new Date("2026-12-19T00:00:00-03:00");
const dias = Math.ceil((inicioDaFesta.getTime() - Date.now()) / 864e5);

document.getElementById("falta").textContent =
  dias > 1 ? `Faltam ${dias} dias` : dias === 1 ? "É amanhã" : "É hoje";
