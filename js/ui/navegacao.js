const PAGINAS = [
  {
    id: 'inicio',
    nome: 'Início',
    grupo: 'Visão geral',
    icone: 'layout-dashboard',
    titulo: 'Visão geral',
    subtitulo: 'Resumo do mês e evolução do seu dinheiro',
  },
  {
    id: 'lancamentos',
    nome: 'Lançamentos',
    grupo: 'Movimentações',
    icone: 'list',
    titulo: 'Lançamentos',
    subtitulo: 'Registre receitas, despesas e transferências',
  },
  {
    id: 'recorrencias',
    nome: 'Recorrências',
    grupo: 'Movimentações',
    icone: 'repeat',
    titulo: 'Recorrências',
    subtitulo: 'Aluguel, assinaturas e parcelamentos',
  },
  {
    id: 'cartoes',
    nome: 'Cartões',
    grupo: 'Crédito',
    icone: 'credit-card',
    titulo: 'Cartões de crédito',
    subtitulo: 'Limite, fatura e pagamentos',
  },
  {
    id: 'planejamento',
    nome: 'Orçamento e metas',
    grupo: 'Planejamento',
    icone: 'piggy-bank',
    titulo: 'Orçamento e metas',
    subtitulo: 'Controle gastos por categoria e defina objetivos',
  },
  {
    id: 'cadastros',
    nome: 'Contas e categorias',
    grupo: 'Cadastros',
    icone: 'landmark',
    titulo: 'Contas e categorias',
    subtitulo: 'Organize onde o dinheiro entra e sai',
  },
  {
    id: 'configuracoes',
    nome: 'Configurações',
    grupo: 'Sistema',
    icone: 'settings',
    titulo: 'Configurações',
    subtitulo: 'Aparência, dados e backup',
  },
];

function paginaDoHash() {
  const id = window.location.hash.replace('#', '');
  return PAGINAS.some((p) => p.id === id) ? id : 'inicio';
}

function badgesNavegacao() {
  const pendentes = lancamentosDoMes(mesReferencia).filter(
    (l) => l.tipo !== 'transferencia' && !l.pago && !lancamentoNoCartao(l),
  ).length;
  return {
    lancamentos: pendentes,
    recorrencias: recorrenciasDuplicadas().length,
  };
}

function rotuloBadge(pagina, valor) {
  if (!valor) return '';
  const alerta = pagina.id === 'recorrencias' ? ' alerta' : '';
  return `<span class="badge-nav${alerta}" title="${valor} pendente(s)">${valor}</span>`;
}

function renderizarNavegacao() {
  const alvo = document.getElementById('navegacaoPrincipal');
  const atual = paginaDoHash();
  const badges = badgesNavegacao();
  const grupos = [...new Set(PAGINAS.map((p) => p.grupo))];
  alvo.innerHTML = grupos
    .map(
      (grupo) =>
        `<div class="grupo-navegacao"><p class="titulo-grupo">${grupo}</p>${PAGINAS.filter(
          (p) => p.grupo === grupo,
        )
          .map(
            (p) =>
              `<a class="item-navegacao" href="#${p.id}" data-pagina-link="${p.id}"${p.id === atual ? ' aria-current="page"' : ''}><span class="icone-nav">${icone(p.icone)}</span><span class="texto-nav">${p.nome}</span>${rotuloBadge(p, badges[p.id] || 0)}</a>`,
          )
          .join('')}</div>`,
    )
    .join('');
  atualizarIcones();
  mostrarPagina();
}

function mostrarPagina() {
  const id = paginaDoHash();
  const pagina = PAGINAS.find((p) => p.id === id);
  document.querySelectorAll('[data-pagina]').forEach((secao) => {
    secao.hidden = secao.dataset.pagina !== id;
  });
  document.getElementById('tituloPagina').textContent = pagina.titulo;
  document.getElementById('subtituloPagina').textContent = pagina.subtitulo;
  document.title = `${pagina.titulo} · Organizador de Finanças`;
}
