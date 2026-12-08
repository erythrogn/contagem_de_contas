async function aguardarBibliotecaGoogle() {
  for (let tentativa = 0; tentativa < 100; tentativa++) {
    if (window.google && google.accounts && google.accounts.oauth2) return;
    await new Promise((resolver) => setTimeout(resolver, 100));
  }
  throw new Error('biblioteca_google');
}

async function prepararClienteToken() {
  if (clienteToken) return;
  await aguardarBibliotecaGoogle();
  clienteToken = google.accounts.oauth2.initTokenClient({
    client_id: ID_CLIENTE_GOOGLE,
    scope: ESCOPOS_GOOGLE,
    callback: respostaToken,
    error_callback: erroToken,
  });
}

function limparPendencia() {
  resolverToken = null;
  rejeitarToken = null;
}

function respostaToken(resposta) {
  if (resposta.error) {
    const rejeitar = rejeitarToken;
    limparPendencia();
    if (rejeitar) rejeitar(new Error(resposta.error));
    return;
  }
  tokenAcesso = resposta.access_token;
  validadeToken =
    Date.now() + (Number(resposta.expires_in) || 3600) * 1000 - 60000;
  const resolver = resolverToken;
  limparPendencia();
  if (resolver) resolver(tokenAcesso);
}

function erroToken(erro) {
  const rejeitar = rejeitarToken;
  limparPendencia();
  if (rejeitar)
    rejeitar(new Error(erro && erro.type ? erro.type : 'erro_token'));
}

function solicitarToken(modo) {
  if (promessaToken) return promessaToken;
  promessaToken = new Promise((resolver, rejeitar) => {
    resolverToken = resolver;
    rejeitarToken = rejeitar;
    clienteToken.requestAccessToken({ prompt: modo });
  }).finally(() => {
    promessaToken = null;
  });
  return promessaToken;
}

async function obterToken() {
  if (tokenAcesso && Date.now() < validadeToken) return tokenAcesso;
  await prepararClienteToken();
  return solicitarToken('');
}
