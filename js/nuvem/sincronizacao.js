function haPendencias() {
  return JSON.stringify(estado) !== ultimoSincronizado;
}

function agendarSalvamento() {
  clearTimeout(temporizadorLocal);
  temporizadorLocal = setTimeout(salvarCache, ATRASO_LOCAL);
  clearTimeout(temporizadorNuvem);
  temporizadorNuvem = setTimeout(sincronizarNuvem, ATRASO_NUVEM);
}

async function executarSincronizacao() {
  const conteudo = JSON.stringify(estado);
  definirIndicador('Sincronizando com sua conta...');
  try {
    arquivoIdNuvem = await enviarArquivoNuvem(conteudo);
    ultimoSincronizado = conteudo;
    salvarCache();
    definirIndicador(`Salvo na sua conta às ${horaAtual()}`);
    return true;
  } catch (erro) {
    if (erro.message === 'api 404') arquivoIdNuvem = null;
    salvarCache();
    if (erro.message === 'sessao') {
      mostrarEntrada(
        'Sua sessão expirou. Entre novamente: as alterações pendentes continuam guardadas neste navegador.',
      );
      return false;
    }
    definirIndicador('Não sincronizado. Alterações guardadas neste navegador.');
    return false;
  }
}

async function sincronizarNuvem() {
  clearTimeout(temporizadorNuvem);
  while (sincronizacaoEmAndamento) await sincronizacaoEmAndamento;
  if (!usuario || !haPendencias()) return true;
  sincronizacaoEmAndamento = executarSincronizacao();
  try {
    return await sincronizacaoEmAndamento;
  } finally {
    sincronizacaoEmAndamento = null;
  }
}

async function carregarDadosUsuario() {
  const cache = lerCache();
  definirIndicador('Carregando seus dados...');
  let nuvem = null;
  let falhouLeitura = false;
  try {
    arquivoIdNuvem = await localizarArquivoNuvem();
    if (arquivoIdNuvem)
      nuvem = normalizarEstado(await lerArquivoNuvem(arquivoIdNuvem));
  } catch (erro) {
    if (erro.message === 'sessao') {
      mostrarEntrada('Sua sessão expirou. Entre novamente.');
      return false;
    }
    falhouLeitura = true;
  }
  if (cache && cache.estado && (cache.pendente || falhouLeitura)) {
    estado = normalizarEstado(cache.estado) || criarEstadoPadrao();
    arquivoIdNuvem = cache.arquivoId || arquivoIdNuvem;
    ultimoSincronizado = cache.pendente ? '' : JSON.stringify(estado);
  } else if (nuvem) {
    estado = nuvem;
    ultimoSincronizado = JSON.stringify(estado);
  } else {
    estado = (cache && normalizarEstado(cache.estado)) || criarEstadoPadrao();
    ultimoSincronizado = '';
  }
  mesReferencia = mesAtualIso();
  garantirRecorrencias();
  salvarCache();
  if (haPendencias()) agendarSalvamento();
  return true;
}
