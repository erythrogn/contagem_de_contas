async function concluirEntrada() {
  const resposta = await fetch(URL_USUARIO_GOOGLE, {
    headers: { Authorization: `Bearer ${tokenAcesso}` },
  });
  if (!resposta.ok) throw new Error('usuario');
  const dados = await resposta.json();
  usuario = {
    id: dados.sub,
    nome: dados.name || dados.email || 'Conta Google',
    foto: dados.picture || '',
  };
  try {
    localStorage.setItem(CHAVE_SESSAO, '1');
  } catch (erro) {}
  await abrirAreaTrabalho();
}

async function abrirAreaTrabalho() {
  document.body.classList.add('logado');
  document.getElementById('telaEntrada').hidden = true;
  document.getElementById('aplicativo').hidden = false;
  document.getElementById('acoesDados').hidden = false;
  document.getElementById('areaUsuario').hidden = false;
  document.getElementById('nomeUsuario').textContent = usuario.nome;
  const foto = document.getElementById('fotoUsuario');
  foto.src = usuario.foto;
  foto.hidden = !usuario.foto;
  const carregado = await carregarDadosUsuario();
  if (!carregado) return;
  edicaoId = null;
  renderizarTudo();
  definirDataPadrao();
}

function mostrarEntrada(mensagem) {
  usuario = null;
  tokenAcesso = null;
  validadeToken = 0;
  document.body.classList.remove('logado');
  document.getElementById('telaEntrada').hidden = false;
  document.getElementById('aplicativo').hidden = true;
  document.getElementById('acoesDados').hidden = true;
  document.getElementById('areaUsuario').hidden = true;
  const aviso = document.getElementById('avisoEntrada');
  aviso.hidden = !mensagem;
  aviso.textContent = mensagem || '';
}

async function entrar() {
  try {
    await prepararClienteToken();
    await solicitarToken('select_account');
    await concluirEntrada();
  } catch (erro) {
    mostrarEntrada(
      'Não foi possível concluir o login. Verifique se esta página está em uma origem autorizada no Google Cloud.',
    );
  }
}

async function restaurarSessao() {
  let lembrada = false;
  try {
    lembrada = localStorage.getItem(CHAVE_SESSAO) === '1';
  } catch (erro) {}
  if (!lembrada) {
    mostrarEntrada();
    return;
  }
  try {
    await prepararClienteToken();
    await solicitarToken('');
    await concluirEntrada();
  } catch (erro) {
    mostrarEntrada('Entre novamente para continuar.');
  }
}

async function sair() {
  const idUsuario = usuario ? usuario.id : null;
  const sincronizado = await sincronizarNuvem();
  if (sincronizado && idUsuario) {
    try {
      localStorage.removeItem(PREFIXO_CACHE + idUsuario);
    } catch (erro) {}
  }
  try {
    localStorage.removeItem(CHAVE_SESSAO);
  } catch (erro) {}
  clearTimeout(temporizadorLocal);
  clearTimeout(temporizadorNuvem);
  estado = criarEstadoPadrao();
  arquivoIdNuvem = null;
  ultimoSincronizado = '';
  edicaoId = null;
  mostrarEntrada(
    sincronizado
      ? ''
      : 'Há alterações não sincronizadas. Elas continuam guardadas neste navegador e serão enviadas no próximo login.',
  );
}
