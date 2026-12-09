function diasDaRecorrencia(rec) {
  const fim = rec.total ? deslocarMes(rec.inicio, rec.total - 1) : null;
  const limite = deslocarMes(mesAtualIso(), MESES_ANTECIPADOS);
  return { fim, limite };
}

function dividirParcelas(total, quantidade) {
  const base = Math.floor(total / quantidade);
  return { base, ultima: total - base * (quantidade - 1) };
}

function valorDaParcela(rec, numero) {
  if (
    rec.modo === 'parcelado' &&
    numero === rec.total &&
    rec.valorUltimaParcela
  )
    return rec.valorUltimaParcela;
  return rec.valor;
}

function garantirRecorrencias() {
  let criados = 0;
  estado.recorrencias.forEach((rec) => {
    const { fim, limite } = diasDaRecorrencia(rec);
    let mes = rec.inicio;
    let numero = 1;
    while (mes <= limite && (!fim || mes <= fim)) {
      const existe = estado.lancamentos.some(
        (l) => l.recorrenciaId === rec.id && l.data.startsWith(`${mes}-`),
      );
      if (!existe && !rec.excluidos.includes(mes)) {
        const parcelado = rec.modo === 'parcelado';
        estado.lancamentos.push({
          id: novoId(),
          data: diaNoMes(mes, rec.diaDoMes),
          descricao: parcelado
            ? `${rec.descricao} (${numero}/${rec.total})`
            : rec.descricao,
          valor: valorDaParcela(rec, numero),
          tipo: rec.tipo,
          contaId: rec.contaId,
          contaDestinoId: null,
          categoriaId: rec.categoriaId,
          pago: mes < mesAtualIso() && !contaEhCartao(rec.contaId),
          recorrenciaId: rec.id,
          parcela: parcelado ? { numero, total: rec.total } : null,
        });
        criados++;
      }
      mes = deslocarMes(mes, 1);
      numero++;
    }
  });
  return criados;
}

function chaveRecorrencia(descricao, valor, dia) {
  return [descricao.trim().toLocaleLowerCase('pt-BR'), valor, dia].join('|');
}

function recorrenciasDuplicadas() {
  const vistas = new Set();
  return estado.recorrencias.filter((r) => {
    if (r.modo !== 'recorrente') return false;
    const chave = chaveRecorrencia(r.descricao, r.valor, r.diaDoMes);
    if (vistas.has(chave)) return true;
    vistas.add(chave);
    return false;
  });
}
