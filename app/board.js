const el = id => document.getElementById(id);

const states = {
  open: 'Novo',
  in_progress: 'Em atendimento',
  waiting: 'Aguardando retorno',
  resolved: 'Resolvido',
};

const priorityOrder = { P1: 1, P2: 2, P3: 3, P4: 4 };
const priorityLabels = {
  P1: { text: 'P1 • Crítica', cls: 'badge-p1' },
  P2: { text: 'P2 • Alta', cls: 'badge-p2' },
  P3: { text: 'P3 • Média', cls: 'badge-p3' },
  P4: { text: 'P4 • Baixa', cls: 'badge-p4' },
};

let token = '';
let user = '';
let page = 1;
let generation = 0;
let lastResult = null;
let filterTimer = null;

el('free').checked = new URLSearchParams(location.search).get('unassigned') === '1';

// Style secondary/danger static buttons cleanly without changing HTML
if (el('refresh')) el('refresh').classList.add('btn-secondary');
if (el('back')) el('back').classList.add('btn-secondary');
if (el('next')) el('next').classList.add('btn-secondary');
if (el('exit')) el('exit').classList.add('btn-danger');

// Inject local instant filter bar into #workspace for rapid incident triage
const filterBar = document.createElement('div');
filterBar.className = 'board-filters';

const searchInput = document.createElement('input');
searchInput.type = 'search';
searchInput.id = 'board-search';
searchInput.placeholder = 'Buscar nesta página…';
searchInput.setAttribute('aria-label', 'Filtrar chamados no quadro');

const prioritySelect = document.createElement('select');
prioritySelect.id = 'board-priority';
prioritySelect.setAttribute('aria-label', 'Filtrar por prioridade');
[
  ['', 'Todas prioridades'],
  ['P1', 'P1 — Crítica'],
  ['P2', 'P2 — Alta'],
  ['P3', 'P3 — Média'],
  ['P4', 'P4 — Baixa'],
].forEach(([value, label]) => {
  const opt = document.createElement('option');
  opt.value = value;
  opt.textContent = label;
  prioritySelect.append(opt);
});

filterBar.append(searchInput, prioritySelect);
const columnsRoot = el('columns');
el('workspace').insertBefore(filterBar, columnsRoot);

function setStatus(text, stateClass = '') {
  const msg = el('message');
  msg.textContent = text;
  msg.className = stateClass;
}

function clearSession() {
  generation++;
  token = '';
  user = '';
  page = 1;
  lastResult = null;
  searchInput.value = '';
  prioritySelect.value = '';
  el('columns').replaceChildren();
  el('workspace').hidden = true;
  el('login').hidden = false;
}

async function api(path, body) {
  const options = {
    headers: { Authorization: 'Bearer ' + token },
    cache: 'no-store',
  };
  if (body) {
    options.method = 'POST';
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401) clearSession();
    throw Error(typeof data.detail === 'string' ? data.detail : 'Falha na consulta');
  }
  return data;
}

function run(action) {
  return async event => {
    event.preventDefault();
    const control = event.currentTarget;
    if (control.hasAttribute('aria-busy')) return;
    control.setAttribute('aria-busy', 'true');
    try {
      await action();
    } catch (error) {
      setStatus(error.message || 'Falha na operação.', 'is-error');
    } finally {
      control.removeAttribute('aria-busy');
    }
  };
}

function buildCard(ticket, currentStatus) {
  const card = document.createElement('article');
  card.className = 'ticket-card';

  const top = document.createElement('div');
  top.className = 'card-top';

  const prioInfo = priorityLabels[ticket.priority] || {
    text: ticket.priority || '—',
    cls: 'badge-p4',
  };
  const prioBadge = document.createElement('span');
  prioBadge.className = 'badge ' + prioInfo.cls;
  prioBadge.textContent = prioInfo.text;

  const svcPill = document.createElement('span');
  svcPill.className = 'svc-pill';
  svcPill.textContent = ticket.service_id || '—';

  top.append(prioBadge, svcPill);

  const summary = document.createElement('p');
  summary.className = 'card-summary';
  summary.textContent = ticket.summary || 'Sem resumo';

  const meta = document.createElement('div');
  meta.className = 'card-meta';

  const proto = document.createElement('span');
  proto.className = 'card-protocol';
  proto.textContent = ticket.protocol;

  const owner = document.createElement('span');
  owner.className = ticket.owner ? 'card-owner' : 'card-owner is-unassigned';
  owner.textContent = ticket.owner ? 'Resp.: ' + ticket.owner : 'Sem responsável';

  meta.append(proto, owner);
  card.append(top, summary, meta);

  const moves =
    ticket.owner === user
      ? Object.keys(states).filter(s => s !== 'open' && s !== currentStatus)
      : !ticket.owner && currentStatus === 'open'
        ? ['in_progress']
        : [];

  if (moves.length) {
    const actions = document.createElement('div');
    actions.className = 'card-actions';

    for (const nextStatus of moves) {
      const button = document.createElement('button');
      button.type = 'button';
      const isClaim = !ticket.owner;
      button.textContent = isClaim ? 'Assumir chamado' : states[nextStatus];
      if (!isClaim) button.className = 'btn-secondary';

      button.addEventListener(
        'click',
        run(async () => {
          const allBtns = Array.from(actions.querySelectorAll('button'));
          allBtns.forEach(b => {
            b.disabled = true;
          });
          button.textContent = 'Movendo…';
          setStatus('Atualizando ' + ticket.protocol + '…', 'is-loading');

          try {
            await api('/team/tickets/' + encodeURIComponent(ticket.protocol), {
              previous: currentStatus, status: nextStatus,
            });
          } catch (error) {
            renderColumns();
            throw error;
          }
          if (!token) return;
          ticket.status = nextStatus;
          if (isClaim) ticket.owner = user;
          if (el('free').checked) lastResult.tickets = lastResult.tickets.filter(t => !t.owner);
          renderColumns();
          setStatus(ticket.protocol + ' movido para ' + states[nextStatus] + '.', 'is-success');
          if (el('free').checked) await refresh(true);
        })
      );
      actions.append(button);
    }
    card.append(actions);
  }

  return card;
}

function renderColumns() {
  if (!lastResult) return;
  const query = searchInput.value.trim().toLowerCase();
  const prioFilter = prioritySelect.value;

  const filteredTickets = lastResult.tickets.filter(ticket => {
    if (prioFilter && ticket.priority !== prioFilter) return false;
    if (!query) return true;
    const haystack = [ticket.protocol, ticket.service_id, ticket.summary, ticket.owner]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  const frag = document.createDocumentFragment();
  for (const [key, title] of Object.entries(states)) {
    const column = document.createElement('section');
    column.className = 'col-' + key;

    const cards = filteredTickets
      .filter(ticket => ticket.status === key)
      .sort((a, b) => (priorityOrder[a.priority] || 9) - (priorityOrder[b.priority] || 9));

    const head = document.createElement('div');
    head.className = 'col-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'col-title-wrap';
    const dot = document.createElement('span');
    dot.className = 'col-dot';
    dot.setAttribute('aria-hidden', 'true');
    const heading = document.createElement('h2');
    heading.textContent = title;
    titleWrap.append(dot, heading);

    const count = document.createElement('span');
    count.className = 'col-count';
    count.textContent = String(cards.length);

    head.append(titleWrap, count);
    column.append(head);

    if (!cards.length) {
      const empty = document.createElement('div');
      empty.className = 'col-empty';
      empty.textContent = query || prioFilter ? 'Sem correspondências.' : 'Nenhum chamado.';
      column.append(empty);
    } else {
      for (const ticket of cards) {
        column.append(buildCard(ticket, key));
      }
    }
    frag.append(column);
  }

  el('columns').replaceChildren(frag);
  el('back').disabled = page === 1;
  el('next').disabled = !lastResult.more;
}

async function refresh(silent = false) {
  const request = ++generation;
  if (!silent) {
    setStatus('Carregando quadro…', 'is-loading');
  }
  const result = await api('/team/tickets?page=' + page + '&unassigned=' + el('free').checked);
  if (request !== generation) return;
  lastResult = result;
  renderColumns();
  if (!silent) {
    setStatus(user + ' • Página ' + page + ' (' + result.tickets.length + ' chamados)', 'is-success');
  }
}

el('login').onsubmit = run(async () => {
  setStatus('Autenticando…', 'is-loading');
  const data = await api('/team/login', {
    name: el('name').value.trim(),
    password: el('password').value,
  });
  el('password').value = '';
  token = data.token;
  user = data.name;
  el('login').hidden = true;
  el('workspace').hidden = false;
  await refresh();
});

el('exit').onclick = run(async () => {
  try { await api('/team/logout', {}); } finally { clearSession(); }
  setStatus('Você saiu.', '');
});

el('refresh').onclick = run(() => refresh(false));
el('back').onclick = run(async () => {
  page = Math.max(1, page - 1);
  await refresh(false);
});
el('next').onclick = run(async () => {
  page++;
  await refresh(false);
});
el('free').onchange = run(async () => {
  page = 1;
  await refresh(false);
});

searchInput.addEventListener('input', () => {
  clearTimeout(filterTimer);
  filterTimer = setTimeout(renderColumns, 100);
});
prioritySelect.addEventListener('change', renderColumns);
