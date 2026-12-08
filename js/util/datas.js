const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;

const MES_ISO = /^\d{4}-\d{2}$/;

function hojeIso() {
  const agora = new Date();
  return new Date(agora.getTime() - agora.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function mesAtualIso() {
  return hojeIso().slice(0, 7);
}

function horaAtual() {
  return new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function deslocarMes(mes, delta) {
  const [ano, numero] = mes.split('-').map(Number);
  const data = new Date(ano, numero - 1 + delta, 1);
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
}

function ultimosMeses(mes, quantidade) {
  const lista = [];
  for (let i = quantidade - 1; i >= 0; i--) lista.push(deslocarMes(mes, -i));
  return lista;
}

function fimDoMes(mes) {
  const [ano, numero] = mes.split('-').map(Number);
  const ultimo = new Date(ano, numero, 0).getDate();
  return `${mes}-${String(ultimo).padStart(2, '0')}`;
}

function diaNoMes(mes, dia) {
  const [ano, numero] = mes.split('-').map(Number);
  const ultimo = new Date(ano, numero, 0).getDate();
  return `${mes}-${String(Math.min(dia, ultimo)).padStart(2, '0')}`;
}

function rotuloMes(mes) {
  const [ano, numero] = mes.split('-').map(Number);
  return new Date(ano, numero - 1, 1).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });
}

function rotuloMesCurto(mes) {
  const [ano, numero] = mes.split('-').map(Number);
  return new Date(ano, numero - 1, 1)
    .toLocaleDateString('pt-BR', { month: 'short' })
    .replace('.', '');
}

function formatarDataCurta(iso) {
  const [, mes, dia] = iso.split('-');
  return `${dia}/${mes}`;
}

function formatarDataLonga(iso) {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}
