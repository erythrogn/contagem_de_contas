const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function moeda(centavos) {
  if (preferencias.ocultarValores) return 'R$ ••••';
  return formatadorMoeda.format(centavos / 100);
}

function lerValor(texto) {
  let bruto = String(texto ?? '')
    .trim()
    .replace(/\s/g, '')
    .replace(/R\$/gi, '');
  if (!bruto) return NaN;
  if (bruto.includes(',')) {
    bruto = bruto.replace(/\./g, '').replace(',', '.');
  }
  const numero = Number(bruto);
  return Number.isFinite(numero) ? Math.round(numero * 100) : NaN;
}

function inteiroSeguro(valor) {
  return Number.isInteger(valor) ? valor : 0;
}
