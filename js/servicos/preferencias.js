function carregarPreferencias() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_PREFERENCIAS) || '{}');
    if (dados.tema === 'escuro' || dados.tema === 'claro')
      preferencias.tema = dados.tema;
    preferencias.ocultarValores = dados.ocultarValores === true;
  } catch (erro) {}
}

function salvarPreferencias() {
  try {
    localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferencias));
  } catch (erro) {}
}

function aplicarPreferencias() {
  document.documentElement.dataset.tema = preferencias.tema;
}
