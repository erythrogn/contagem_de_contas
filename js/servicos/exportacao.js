function gerarCsv() {
  const cabecalho = [
    'Data',
    'Descrição',
    'Tipo',
    'Valor',
    'Categoria',
    'Conta',
    'Conta destino',
    'Forma',
    'Situação',
  ];
  const campo = (valor) => `"${String(valor ?? '').replace(/"/g, '""')}"`;
  const linhas = [...estado.lancamentos]
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((l) => [
      formatarDataLonga(l.data),
      l.descricao,
      l.interno ? rotuloInterno(l.interno) : rotuloTipo(l.tipo),
      (l.valor / 100).toFixed(2).replace('.', ','),
      l.tipo === 'transferencia' ? '' : nomeCategoria(l.categoriaId),
      nomeConta(l.contaId),
      l.tipo === 'transferencia' ? nomeConta(l.contaDestinoId) : '',
      l.tipo === 'despesa'
        ? lancamentoNoCartao(l)
          ? 'Crédito'
          : 'Débito'
        : '',
      rotuloStatus(statusLancamento(l)),
    ]);
  return (
    '﻿' +
    [cabecalho, ...linhas]
      .map((linha) => linha.map(campo).join(';'))
      .join('\r\n')
  );
}
