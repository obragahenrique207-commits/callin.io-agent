const byId = id => document.getElementById(id);
let controller;
function table(target, rows, columns) {
  const root = byId(target);
  root.replaceChildren();
  if (!rows.length) { root.textContent = 'Nenhum registro.'; return; }
  const t = document.createElement('table');
  const head = t.createTHead().insertRow();
  columns.forEach(([label]) => { const th = document.createElement('th'); th.textContent = label; head.append(th); });
  const body = t.createTBody();
  rows.forEach(row => { const tr = body.insertRow(); columns.forEach(([, key]) => { tr.insertCell().textContent = row[key] ?? '—'; }); });
  root.append(t);
}
function clearData() {
  byId('data').hidden = true;
  ['counts', 'services', 'tickets', 'events'].forEach(id => byId(id).replaceChildren());
}
byId('lock').addEventListener('click', () => {
  if (controller) controller.abort();
  byId('key').value = ''; clearData(); byId('message').textContent = 'Sessão local limpa.';
});
byId('login').addEventListener('submit', async event => {
  event.preventDefault();
  if (controller) controller.abort();
  const current = new AbortController(); controller = current;
  clearData(); byId('message').textContent = 'Consultando…';
  try {
    const response = await fetch('/api/v1/dashboard', {
      headers: {Authorization: 'Bearer ' + byId('key').value}, cache: 'no-store', signal: current.signal
    });
    if (!response.ok) throw new Error(response.status === 401 ? 'Chave inválida.' : 'Falha ao consultar a API.');
    const data = await response.json();
    if (current.signal.aborted) return;
    const labels = {tickets: 'Chamados', webhook_events: 'Eventos', audit_events: 'Requisições', errors: 'Erros'};
    Object.entries(labels).forEach(([key, label]) => {
      const card = document.createElement('div'); card.className = 'card';
      const value = document.createElement('strong'); value.textContent = data.counts[key];
      card.append(value, document.createTextNode(label)); byId('counts').append(card);
    });
    table('services', data.services, [['Código','id'],['Nome','name'],['Estado','status'],['Atualizado','updated_at']]);
    table('tickets', data.tickets, [['Protocolo','protocol'],['Serviço','service_id'],['Prioridade','priority'],['Estado','status'],['Criado','created_at']]);
    table('events', data.events, [['Tipo','type'],['Estado','state'],['Recebido','received_at']]);
    byId('data').hidden = false; byId('message').textContent = 'Dados atualizados.';
  } catch (error) {
    if (!current.signal.aborted) byId('message').textContent = error.message || 'Falha de conexão.';
  }
});
