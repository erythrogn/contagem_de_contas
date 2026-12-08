async function chamarApi(url, opcoes = {}) {
  const token = await obterToken();
  const resposta = await fetch(url, {
    method: opcoes.metodo || 'GET',
    headers: Object.assign(
      { Authorization: `Bearer ${token}` },
      opcoes.cabecalhos || {},
    ),
    body: opcoes.corpo,
  });
  if (resposta.status === 401) {
    tokenAcesso = null;
    throw new Error('sessao');
  }
  if (!resposta.ok) throw new Error(`api ${resposta.status}`);
  return resposta;
}

async function localizarArquivoNuvem() {
  const parametros = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name='${NOME_ARQUIVO_NUVEM}' and trashed=false`,
    fields: 'files(id)',
  });
  const resposta = await chamarApi(`${URL_ARQUIVOS_DRIVE}?${parametros}`);
  const dados = await resposta.json();
  return dados.files && dados.files[0] ? dados.files[0].id : null;
}

async function lerArquivoNuvem(id) {
  const resposta = await chamarApi(
    `${URL_ARQUIVOS_DRIVE}/${encodeURIComponent(id)}?alt=media`,
  );
  return resposta.json();
}

async function enviarArquivoNuvem(conteudo) {
  const existente = arquivoIdNuvem;
  const url = existente
    ? `${URL_UPLOAD_DRIVE}/${encodeURIComponent(existente)}?uploadType=resumable&fields=id`
    : `${URL_UPLOAD_DRIVE}?uploadType=resumable&fields=id`;
  const metadados = existente
    ? {}
    : {
        name: NOME_ARQUIVO_NUVEM,
        mimeType: 'application/json',
        parents: ['appDataFolder'],
      };
  const inicio = await chamarApi(url, {
    metodo: existente ? 'PATCH' : 'POST',
    cabecalhos: {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': 'application/json',
    },
    corpo: JSON.stringify(metadados),
  });
  const destino = inicio.headers.get('Location');
  if (!destino) throw new Error('upload');
  const resposta = await fetch(destino, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: conteudo,
  });
  if (!resposta.ok) throw new Error(`api ${resposta.status}`);
  if (existente) return existente;
  const dados = await resposta.json();
  return dados.id;
}
