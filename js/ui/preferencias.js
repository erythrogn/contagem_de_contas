function atualizarBotoesPreferencias() {
  const privacidade = document.getElementById('alternarPrivacidade');
  const rotuloPrivacidade = preferencias.ocultarValores
    ? 'Mostrar valores'
    : 'Ocultar valores';
  privacidade.innerHTML = `${icone(preferencias.ocultarValores ? 'eye' : 'eye-off')}<span class="rotulo-botao">${rotuloPrivacidade}</span>`;
  privacidade.title = rotuloPrivacidade;
  privacidade.setAttribute('aria-label', rotuloPrivacidade);
  const tema = document.getElementById('alternarTema');
  const rotuloTema =
    preferencias.tema === 'escuro' ? 'Tema claro' : 'Tema escuro';
  tema.innerHTML = `${icone(preferencias.tema === 'escuro' ? 'sun' : 'moon')}<span class="rotulo-botao">${rotuloTema}</span>`;
  tema.title = rotuloTema;
  tema.setAttribute('aria-label', rotuloTema);
}
