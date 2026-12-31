const byId = id => document.getElementById(id);

let controller = null;
let latestData = null;
let searchTimer = null;

const SERVICE_STATUS = {
  operational: { label: 'Operacional', cls: 'badge-ok', dot: true },
  degraded: { label: 'Degradado', cls: 'badge-warn', dot: true },
  outage: { label: 'Indisponível', cls: 'badge-err', dot: true },
};

const PRIORITY_BADGE = {
  P1: { label: 'P1 • Crítica', cls: 'badge-err' },
  P2: { label: 'P2 • Alta', cls: 'badge-warn' },
  P3: { label: 'P3 • Média', cls: 'badge-info' },
  P4: { label: 'P4 • Baixa', cls: 'badge-neutral' },
};

const TICKET_STATUS = {
  open: { label: 'Aberto', cls: 'badge-info' },
  escalated: { label: 'Escalado', cls: 'badge-warn' },
  resolved: { label: 'Resolvido', cls: 'badge-ok' },
  closed: { label: 'Fechado', cls: 'badge-neutral' },
};

const EVENT_TYPE = {
  post_call: 'Pós-chamada',
};

const EVENT_STATE = {
  received: { label: 'Recebido', cls: 'badge-ok', dot: true },
};

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

function formatTimestamp(raw) {
  if (!raw) return '—';
  const text = String(raw);
  const normalized = text.includes('T') ? text : text.replace(' ', 'T') + 'Z';
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? text : DATE_FORMAT.format(parsed);
}

function createBadge(text, cls, withDot = false) {
  const span = document.createElement('span');
  span.className = 'badge ' + cls;
  if (withDot) {
    const dot = document.createElement('span');
    dot.className = 'badge-dot';
    dot.setAttribute('aria-hidden', 'true');
    span.append(dot);
  }
  span.append(document.createTextNode(text));
  return span;
}

function setMessage(text, state) {
  const msg = byId('message');
  msg.textContent = text;
  msg.className = 'status-banner ' + state;
}

function setSessionState(unlocked) {
  const badge = byId('session-badge');
  const refreshBtn = byId('refresh-btn');
  const lastUpdated = byId('last-updated');
  const lockedGuide = byId('locked-guide');
  const accessCard = byId('access-card');

  if (unlocked) {
    badge.textContent = 'Sessão ativa';
    badge.className = 'session-badge is-unlocked';
    refreshBtn.hidden = false;
    lastUpdated.hidden = false;
    if (lockedGuide) lockedGuide.hidden = true;
    if (accessCard) accessCard.classList.add('is-compact');
  } else {
    badge.textContent = 'Sessão bloqueada';
    badge.className = 'session-badge is-locked';
    refreshBtn.hidden = true;
    lastUpdated.hidden = true;
    lastUpdated.textContent = '';
    if (lockedGuide) lockedGuide.hidden = false;
    if (accessCard) accessCard.classList.remove('is-compact');
  }
}

function setLoading(loading) {
  const submitBtn = byId('submit-btn');
  const refreshBtn = byId('refresh-btn');
  submitBtn.disabled = loading;
  submitBtn.textContent = loading ? 'Consultando…' : 'Consultar';
  if (refreshBtn) {
    refreshBtn.disabled = loading;
  }
}

function renderEmpty(root, title, description) {
  const box = document.createElement('div');
  box.className = 'empty-state';
  const strong = document.createElement('strong');
  strong.textContent = title;
  const p = document.createElement('p');
  p.textContent = description;
  box.append(strong, p);
  root.append(box);
}

function renderTable(targetId, rows, columns, emptyTitle, emptyDesc) {
  const root = byId(targetId);
  root.replaceChildren();
  if (!rows.length) {
    renderEmpty(root, emptyTitle, emptyDesc);
    return;
  }
  const table = document.createElement('table');
  const headRow = table.createTHead().insertRow();
  columns.forEach(col => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = col.label;
    headRow.append(th);
  });
  const body = table.createTBody();
  const frag = document.createDocumentFragment();
  rows.forEach(row => {
    const tr = document.createElement('tr');
    columns.forEach(col => {
      const td = tr.insertCell();
      if (col.className) td.className = col.className;
      if (col.render) {
        const rendered = col.render(row);
        if (rendered instanceof Node) {
          td.append(rendered);
        } else {
          td.textContent = rendered ?? '—';
        }
      } else {
        td.textContent = row[col.key] ?? '—';
      }
      if (col.titleKey && row[col.titleKey]) {
        td.title = String(row[col.titleKey]);
      }
    });
    frag.append(tr);
  });
  body.append(frag);
  root.append(table);
}

function updateCountPill(id, visibleCount, totalCount) {
  const el = byId(id);
  if (!el) return;
  if (visibleCount === totalCount) {
    el.textContent = totalCount === 1 ? '1 registro' : totalCount + ' registros';
  } else {
    el.textContent = visibleCount + ' de ' + totalCount;
  }
}

function renderCounts(counts) {
  const root = byId('counts');
  const frag = document.createDocumentFragment();
  const defs = [
    { key: 'tickets', label: 'Chamados', meta: 'Protocolos registrados', cls: 'is-accent' },
    { key: 'webhook_events', label: 'Eventos pós-chamada', meta: 'Webhooks recebidos', cls: '' },
    { key: 'audit_events', label: 'Requisições', meta: 'Operações auditadas', cls: '' },
    {
      key: 'errors',
      label: 'Erros',
      meta: Number(counts.errors) > 0 ? 'Respostas fora de 2xx' : 'Sem falhas registradas',
      cls: Number(counts.errors) > 0 ? 'is-danger' : 'is-ok',
    },
  ];
  defs.forEach(def => {
    const card = document.createElement('div');
    card.className = 'card ' + def.cls;
    const label = document.createElement('span');
    label.className = 'card-label';
    label.textContent = def.label;
    const value = document.createElement('strong');
    value.textContent = counts[def.key] ?? 0;
    const meta = document.createElement('span');
    meta.className = 'card-meta';
    meta.textContent = def.meta;
    card.append(label, value, meta);
    frag.append(card);
  });
  root.replaceChildren(frag);
}

function renderServices(services) {
  updateCountPill('services-count', services.length, services.length);
  renderTable(
    'services',
    services,
    [
      { label: 'Código', key: 'id', className: 'mono' },
      { label: 'Serviço', key: 'name' },
      {
        label: 'Estado',
        render: row => {
          const info = SERVICE_STATUS[row.status] || {
            label: row.status || 'Desconhecido',
            cls: 'badge-neutral',
            dot: false,
          };
          return createBadge(info.label, info.cls, info.dot);
        },
      },
      {
        label: 'Atualizado',
        className: 'date-cell',
        titleKey: 'updated_at',
        render: row => formatTimestamp(row.updated_at),
      },
    ],
    'Nenhum serviço cadastrado.',
    'Os serviços monitorados aparecerão aqui após a inicialização do catálogo.'
  );
}

function renderTickets() {
  if (!latestData) return;
  const allTickets = latestData.tickets || [];
  const query = (byId('ticket-search').value || '').trim().toLowerCase();
  const priorityFilter = byId('ticket-priority').value || '';

  const filtered = allTickets.filter(ticket => {
    if (priorityFilter && ticket.priority !== priorityFilter) return false;
    if (!query) return true;
    const haystack = [ticket.protocol, ticket.service_id, ticket.status, ticket.priority]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  updateCountPill('tickets-count', filtered.length, allTickets.length);
  const isFiltered = Boolean(query || priorityFilter);
  renderTable(
    'tickets',
    filtered,
    [
      { label: 'Protocolo', key: 'protocol', className: 'mono' },
      { label: 'Serviço', key: 'service_id', className: 'mono' },
      {
        label: 'Prioridade',
        render: row => {
          const info = PRIORITY_BADGE[row.priority] || {
            label: row.priority || '—',
            cls: 'badge-neutral',
          };
          return createBadge(info.label, info.cls);
        },
      },
      {
        label: 'Estado',
        render: row => {
          const info = TICKET_STATUS[row.status] || {
            label: row.status || '—',
            cls: 'badge-neutral',
          };
          return createBadge(info.label, info.cls);
        },
      },
      {
        label: 'Criado em',
        className: 'date-cell',
        titleKey: 'created_at',
        render: row => formatTimestamp(row.created_at),
      },
    ],
    isFiltered ? 'Nenhum chamado corresponde ao filtro.' : 'Nenhum chamado registrado.',
    isFiltered
      ? 'Ajuste a busca ou a prioridade selecionada para visualizar outros registros.'
      : 'Os chamados confirmados pelo atendimento por voz aparecerão aqui.'
  );
}

function renderEvents() {
  if (!latestData) return;
  const allEvents = latestData.events || [];
  const stateFilter = byId('event-state').value || '';
  const filtered = allEvents.filter(ev => !stateFilter || ev.state === stateFilter);

  updateCountPill('events-count', filtered.length, allEvents.length);
  renderTable(
    'events',
    filtered,
    [
      {
        label: 'Tipo',
        render: row => EVENT_TYPE[row.type] || row.type || '—',
      },
      {
        label: 'Estado',
        render: row => {
          const info = EVENT_STATE[row.state] || {
            label: row.state || '—',
            cls: 'badge-neutral',
            dot: false,
          };
          return createBadge(info.label, info.cls, info.dot);
        },
      },
      {
        label: 'Recebido em',
        className: 'date-cell',
        titleKey: 'received_at',
        render: row => formatTimestamp(row.received_at),
      },
    ],
    stateFilter ? 'Nenhum evento corresponde ao filtro.' : 'Nenhum evento pós-chamada.',
    stateFilter
      ? 'Altere o filtro de estado para visualizar outros eventos.'
      : 'Eventos autenticados enviados pela Callin.io serão listados aqui.'
  );
}

function clearData() {
  latestData = null;
  byId('data').hidden = true;
  ['counts', 'services', 'tickets', 'events'].forEach(id => byId(id).replaceChildren());
  ['services-count', 'tickets-count', 'events-count'].forEach(id => {
    const el = byId(id);
    if (el) el.textContent = '';
  });
  setSessionState(false);
}

async function fetchDashboard() {
  const apiKey = byId('key').value;
  if (!apiKey) {
    setMessage('Informe a chave administrativa para consultar.', 'is-error');
    byId('key').focus();
    return;
  }

  if (controller) controller.abort();
  const current = new AbortController();
  controller = current;

  setLoading(true);
  clearData();
  setMessage('Consultando…', 'is-loading');

  try {
    const response = await fetch('/api/v1/dashboard', {
      headers: { Authorization: 'Bearer ' + apiKey },
      cache: 'no-store',
      signal: current.signal,
    });
    if (!response.ok) {
      throw new Error(
        response.status === 401
          ? 'Chave inválida.'
          : 'Falha ao consultar a API (HTTP ' + response.status + ').'
      );
    }
    const data = await response.json();
    if (current.signal.aborted) return;

    latestData = data;
    renderCounts(data.counts || {});
    renderServices(data.services || []);
    renderTickets();
    renderEvents();

    byId('data').hidden = false;
    byId('last-updated').textContent = 'Atualizado às ' + DATE_FORMAT.format(new Date());
    setSessionState(true);
    setMessage('Dados atualizados.', 'is-success');
  } catch (error) {
    if (!current.signal.aborted) {
      setSessionState(false);
      setMessage(error.message || 'Falha de conexão.', 'is-error');
    }
  } finally {
    if (controller === current) {
      setLoading(false);
    }
  }
}

function setupNavigation() {
  const links = Array.from(document.querySelectorAll('#sidebar-nav .nav-link'));
  const setActive = targetId => {
    links.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + targetId);
    });
  };

  links.forEach(link => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) setActive(href.slice(1));
    });
  });

  if ('IntersectionObserver' in window) {
    const sections = ['overview', 'services-section', 'tickets-section', 'events-section']
      .map(id => byId(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.find(entry => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
    );
    sections.forEach(sec => observer.observe(sec));
  }
}

byId('lock').addEventListener('click', () => {
  if (controller) controller.abort();
  byId('key').value = '';
  byId('ticket-search').value = '';
  byId('ticket-priority').value = '';
  byId('event-state').value = '';
  setLoading(false);
  clearData();
  setMessage('Sessão local limpa.', 'is-idle');
});

byId('login').addEventListener('submit', event => {
  event.preventDefault();
  fetchDashboard();
});

byId('refresh-btn').addEventListener('click', () => {
  fetchDashboard();
});

byId('toggle-key').addEventListener('click', () => {
  const input = byId('key');
  const btn = byId('toggle-key');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.setAttribute('aria-label', show ? 'Ocultar chave' : 'Mostrar chave');
  btn.setAttribute('aria-pressed', String(show));
});

byId('ticket-search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(renderTickets, 120);
});
byId('ticket-priority').addEventListener('change', renderTickets);
byId('event-state').addEventListener('change', renderEvents);

setupNavigation();
