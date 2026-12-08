function definirIndicador(texto) {
  const el = document.getElementById('indicadorSalvo');
  if (el) el.textContent = texto;
}

function notificar(mensagem) {
  const el = document.getElementById('notificacao');
  el.textContent = mensagem;
  el.classList.add('visivel');
  clearTimeout(temporizadorNotificacao);
  temporizadorNotificacao = setTimeout(
    () => el.classList.remove('visivel'),
    4200,
  );
}
