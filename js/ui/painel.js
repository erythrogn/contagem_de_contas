let editandoPainel = false;

function criarControlesPainel() {
  document.querySelectorAll('#painelBlocos [data-bloco]').forEach((bloco) => {
    const nome = BLOCOS_PAINEL.find((b) => b.id === bloco.dataset.bloco).nome;
    const controles = document.createElement('div');
    controles.className = 'controles-bloco nao-imprimir';
    controles.innerHTML = `<span class="nome-bloco">${nome}</span><div class="controles-acoes"><button type="button" class="botao botao-icone botao-discreto" data-acao-bloco="subir" title="Mover para cima" aria-label="Mover ${nome} para cima">${icone('arrow-up')}</button><button type="button" class="botao botao-icone botao-discreto" data-acao-bloco="descer" title="Mover para baixo" aria-label="Mover ${nome} para baixo">${icone('arrow-down')}</button><button type="button" class="botao botao-icone botao-discreto" data-acao-bloco="largura" title="Alternar largura" aria-label="Alternar largura de ${nome}">${icone('maximize-2')}</button><button type="button" class="botao botao-icone botao-discreto" data-acao-bloco="ocultar" title="Ocultar bloco" aria-label="Ocultar ${nome}">${icone('eye-off')}</button></div>`;
    bloco.prepend(controles);
  });
}

function aplicarLayoutPainel() {
  if (!estado.painel) estado.painel = painelPadrao();
  const painel = document.getElementById('painelBlocos');
  const configuracao = estado.painel;
  configuracao.ordem.forEach((id) => {
    const bloco = painel.querySelector(`[data-bloco="${id}"]`);
    if (bloco) painel.appendChild(bloco);
  });
  const visiveis = configuracao.ordem.filter(
    (id) => !configuracao.ocultos.includes(id),
  );
  BLOCOS_PAINEL.forEach(({ id }) => {
    const bloco = painel.querySelector(`[data-bloco="${id}"]`);
    bloco.hidden = configuracao.ocultos.includes(id);
    bloco.classList.toggle('largo', configuracao.largos.includes(id));
    const posicao = visiveis.indexOf(id);
    bloco.querySelector('[data-acao-bloco="subir"]').disabled = posicao <= 0;
    bloco.querySelector('[data-acao-bloco="descer"]').disabled =
      posicao < 0 || posicao === visiveis.length - 1;
  });
  painel.classList.toggle('painel-editavel', editandoPainel);
  document.getElementById('barraOcultos').hidden = !editandoPainel;
  document.getElementById('textoBarra').textContent = configuracao.ocultos
    .length
    ? 'Blocos ocultos. Clique em um deles para mostrá-lo de novo.'
    : 'Modo de edição: use as setas para reorganizar e oculte os blocos que não usa.';
  document.getElementById('listaOcultos').innerHTML = configuracao.ocultos
    .map((id) => {
      const nome = BLOCOS_PAINEL.find((b) => b.id === id).nome;
      return `<button type="button" class="botao botao-discreto" data-mostrar="${id}">${icone('eye')}<span>${nome}</span></button>`;
    })
    .join('');
  const botao = document.getElementById('personalizarPainel');
  botao.setAttribute('aria-pressed', String(editandoPainel));
  botao.innerHTML = `${icone(editandoPainel ? 'check' : 'layout-grid')}<span class="rotulo-botao">${editandoPainel ? 'Concluir' : 'Personalizar painel'}</span>`;
}

function alternarEdicaoPainel() {
  editandoPainel = !editandoPainel;
  aplicarLayoutPainel();
  atualizarIcones();
}
