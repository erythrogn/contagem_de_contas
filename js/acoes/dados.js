function baixarArquivo(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportarCsv() {
  baixarArquivo(
    new Blob([gerarCsv()], { type: 'text/csv;charset=utf-8' }),
    `financas-${hojeIso()}.csv`,
  );
}

function exportarDados() {
  baixarArquivo(
    new Blob([JSON.stringify(estado, null, 2)], { type: 'application/json' }),
    `organizador-financas-${hojeIso()}.json`,
  );
}

async function importarArquivo(arquivo) {
  let dados = null;
  try {
    dados = normalizarEstado(JSON.parse(await arquivo.text()));
  } catch (erro) {
    dados = null;
  }
  if (!dados) {
    notificar(
      'Arquivo inválido. Use um backup JSON exportado por este organizador.',
    );
    return;
  }
  if (
    !confirm(
      'Substituir todos os dados atuais pelos do arquivo? Esta ação não pode ser desfeita.',
    )
  )
    return;
  estado = dados;
  garantirRecorrencias();
  sairEdicao();
  atualizarTudo();
  notificar(`Dados importados: ${dados.lancamentos.length} lançamentos.`);
}

function imprimirRelatorio() {
  document.getElementById('cabecalhoImpressao').textContent =
    `Relatório financeiro · ${rotuloMes(mesReferencia)} · emitido em ${new Date().toLocaleDateString('pt-BR')}`;
  window.print();
}
