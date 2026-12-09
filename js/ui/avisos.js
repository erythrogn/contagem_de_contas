const ICONES_AVISO = {
  alerta: 'triangle-alert',
  atencao: 'info',
  info: 'bell',
};

function renderizarAvisos() {
  const avisos = listarAvisos(mesReferencia);
  document.getElementById('contadorAvisos').textContent = String(avisos.length);
  const alvo = document.getElementById('listaAvisos');
  if (!avisos.length) {
    alvo.innerHTML = `<div class="vazio">${icone('circle-check')}<span>Nenhum aviso neste mês. Tudo em ordem.</span></div>`;
    return;
  }
  alvo.innerHTML = avisos
    .map(
      (a) =>
        `<a class="aviso aviso-${a.nivel}" href="#${a.pagina}">${icone(ICONES_AVISO[a.nivel])}<span>${escapar(a.texto)}</span></a>`,
    )
    .join('');
}
