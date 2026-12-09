let graficoSaldo = null;

let graficoFluxo = null;

function renderizarGraficoCategorias() {
  const alvo = document.getElementById('graficoCategorias');
  const porCategoria = new Map();
  lancamentosDoMes(mesReferencia)
    .filter((l) => l.tipo === 'despesa' && !l.interno)
    .forEach((l) => {
      porCategoria.set(
        l.categoriaId,
        (porCategoria.get(l.categoriaId) || 0) + l.valor,
      );
    });
  const total = [...porCategoria.values()].reduce(
    (soma, valor) => soma + valor,
    0,
  );
  if (!total) {
    alvo.innerHTML = `<div class="vazio">${icone('chart-column')}<span>Nenhuma despesa neste mês.</span></div>`;
    return;
  }
  alvo.innerHTML = [...porCategoria.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, valor]) => {
      const percentual = (valor / total) * 100;
      return `<div class="barra-item"><div class="barra-cabecalho"><span>${escapar(nomeCategoria(id))}</span><span>${moeda(valor)} · ${percentual.toFixed(1).replace('.', ',')}%</span></div><div class="barra-trilho"><div class="barra-preenchimento" style="width:${percentual.toFixed(2)}%"></div></div></div>`;
    })
    .join('');
}

function corCss(nome) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(nome)
    .trim();
}

function opcoesGraficos() {
  const texto = corCss('--texto-medio');
  const grade = corCss('--borda');
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: texto, usePointStyle: true, boxWidth: 8, padding: 16 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            `${ctx.dataset.label}: ${moeda(Math.round(ctx.parsed.y * 100))}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: texto } },
      y: {
        grid: { color: grade },
        ticks: {
          color: texto,
          display: !preferencias.ocultarValores,
          callback: (valor) => formatadorMoeda.format(valor),
        },
      },
    },
  };
}

function atualizarGraficos() {
  if (!window.Chart) return;
  const meses12 = ultimosMeses(mesReferencia, 12);
  const saldos = meses12.map(
    (m) =>
      saldosPorConta(fimDoMes(m)).reduce((soma, item) => soma + item.saldo, 0) /
      100,
  );
  const comMetas = meses12.map(
    (m) =>
      (saldosPorConta(fimDoMes(m)).reduce(
        (soma, item) => soma + item.saldo,
        0,
      ) +
        saldoDasMetas(fimDoMes(m))) /
      100,
  );
  const meses6 = ultimosMeses(mesReferencia, 6);
  const totais = meses6.map((m) => totalDe(lancamentosDoMes(m)));
  const opcoes = opcoesGraficos();
  const opcoesSaldo = {
    ...opcoes,
    plugins: {
      ...(opcoes.plugins || {}),
      legend: { display: true, position: 'bottom' },
    },
  };
  const azulTexto = corCss('--azul-texto');
  const dadosSaldo = {
    labels: meses12.map(rotuloMesCurto),
    datasets: [
      {
        label: 'Saldo',
        data: saldos,
        borderColor: azulTexto,
        backgroundColor: corCss('--azul-suave'),
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: azulTexto,
        borderWidth: 2,
      },
      {
        label: 'Com metas',
        data: comMetas,
        borderColor: corCss('--pessego'),
        borderDash: [6, 4],
        fill: false,
        tension: 0.35,
        pointRadius: 2,
        borderWidth: 2,
      },
    ],
  };
  if (!graficoSaldo) {
    graficoSaldo = new Chart(document.getElementById('graficoSaldo'), {
      type: 'line',
      data: dadosSaldo,
      options: opcoesSaldo,
    });
  } else {
    graficoSaldo.data = dadosSaldo;
    graficoSaldo.options = opcoesSaldo;
    graficoSaldo.update();
  }
  const dadosFluxo = {
    labels: meses6.map(rotuloMesCurto),
    datasets: [
      {
        label: 'Receitas',
        data: totais.map((t) => t.receitas / 100),
        backgroundColor: corCss('--azul'),
        borderRadius: 8,
        maxBarThickness: 28,
      },
      {
        label: 'Despesas',
        data: totais.map((t) => t.despesas / 100),
        backgroundColor: corCss('--pessego'),
        borderRadius: 8,
        maxBarThickness: 28,
      },
    ],
  };
  if (!graficoFluxo) {
    graficoFluxo = new Chart(document.getElementById('graficoFluxo'), {
      type: 'bar',
      data: dadosFluxo,
      options: opcoes,
    });
  } else {
    graficoFluxo.data = dadosFluxo;
    graficoFluxo.options = opcoes;
    graficoFluxo.update();
  }
}

function destruirGraficos() {
  if (graficoSaldo) graficoSaldo.destroy();
  if (graficoFluxo) graficoFluxo.destroy();
  graficoSaldo = null;
  graficoFluxo = null;
}
