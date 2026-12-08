function novoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
}
