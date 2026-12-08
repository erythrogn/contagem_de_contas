function icone(nome, classe = 'icone') {
  return `<i class="${classe}" data-lucide="${nome}" aria-hidden="true"></i>`;
}

function iconeCategoria(nome) {
  const normalizado = String(nome || '').toLocaleLowerCase('pt-BR');
  const par = ICONES_CATEGORIA.find(([trecho]) => normalizado.includes(trecho));
  return par ? par[1] : 'tag';
}

function atualizarIcones() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons({ attrs: { 'stroke-width': 1.75 } });
  }
}
