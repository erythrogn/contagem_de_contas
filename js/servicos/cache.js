function chaveCache() {
  return PREFIXO_CACHE + usuario.id;
}

function lerCache() {
  if (!usuario) return null;
  try {
    const bruto = localStorage.getItem(chaveCache());
    return bruto ? JSON.parse(bruto) : null;
  } catch (erro) {
    return null;
  }
}

function salvarCache() {
  if (!usuario) return false;
  try {
    localStorage.setItem(
      chaveCache(),
      JSON.stringify({
        arquivoId: arquivoIdNuvem,
        pendente: haPendencias(),
        estado,
      }),
    );
    return true;
  } catch (erro) {
    notificar(
      'Não foi possível guardar neste navegador. Exporte um JSON de backup.',
    );
    return false;
  }
}
