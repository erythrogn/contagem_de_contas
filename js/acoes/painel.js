function moverBloco(id, direcao) {
  const ordem = estado.painel.ordem;
  const posicao = ordem.indexOf(id);
  let destino = posicao + direcao;
  while (
    destino >= 0 &&
    destino < ordem.length &&
    estado.painel.ocultos.includes(ordem[destino])
  )
    destino += direcao;
  if (destino < 0 || destino >= ordem.length) return;
  [ordem[posicao], ordem[destino]] = [ordem[destino], ordem[posicao]];
  atualizarTudo();
  document
    .querySelector(`[data-bloco="${id}"]`)
    .scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function alternarLargura(id) {
  const largos = estado.painel.largos;
  const indice = largos.indexOf(id);
  if (indice >= 0) largos.splice(indice, 1);
  else largos.push(id);
  atualizarTudo();
}

function ocultarBloco(id) {
  const nome = BLOCOS_PAINEL.find((b) => b.id === id).nome;
  if (!estado.painel.ocultos.includes(id)) estado.painel.ocultos.push(id);
  atualizarTudo();
  notificar(`"${nome}" ocultado. Use a barra abaixo para mostrar de novo.`);
}

function mostrarBloco(id) {
  estado.painel.ocultos = estado.painel.ocultos.filter((item) => item !== id);
  atualizarTudo();
}

function restaurarPainel() {
  if (
    !confirm('Restaurar a ordem, a largura e a visibilidade padrão dos blocos?')
  )
    return;
  estado.painel = painelPadrao();
  atualizarTudo();
  notificar('Layout padrão restaurado.');
}
