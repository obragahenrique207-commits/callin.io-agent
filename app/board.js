const el = id => document.getElementById(id);

const I18N = {
  pt: {
    navHome: 'Início & Voz',
    navDashboard: 'Monitoramento',
    navKanban: 'Quadro Kanban',
    envPill: 'Ambiente local seguro',
    sideNote: 'Console único de atendimento, triagem e operação.',
    sideVoice: 'Atendimento por voz →',
    shortcuts: ["Consulte a saúde dos serviços, os chamados e os eventos de voz.", "Organize a fila e acompanhe cada chamado até a resolução.", "Sem responsável", "Veja quais chamados ainda precisam de alguém da equipe.", "Ver fila"],
    homeTabFlow: 'Como funciona',
    homeTabModules: 'Acesso rápido',
    allColsTab: 'Todas colunas',
    homeEyebrow: 'OPERAÇÕES / ATENDIMENTO POR VOZ',
    homeTitle: 'Central CallSafe Desk',
    homeSubtitle: 'Canal unificado de suporte por voz, monitoramento e resposta rápida a incidentes.',
    heroBadge: 'SUPORTE POR VOZ · CALLIN.IO',
    heroHeading: 'Como podemos ajudar você?',
    heroCopy: 'Conte à nossa IA o que aconteceu. Ela consulta o serviço e pede sua confirmação antes de abrir um chamado.',
    callAgentPrefix: 'Ligar para o agente · ',
    openKanban: 'Abrir quadro Kanban',
    viewMonitor: 'Ver monitoramento',
    phoneUnavailable: 'Telefone de atendimento ainda indisponível.',
    step1Title: 'Identifique o serviço',
    step1Desc: 'Informe se o problema afeta a rede, VPN, Microsoft 365 ou ERP.',
    step2Title: 'Descreva o impacto',
    step2Desc: 'Diga quem foi afetado e o que parou de funcionar. Evite compartilhar senhas.',
    step3Title: 'Confirme e acompanhe',
    step3Desc: 'Revise o resumo com a IA e acompanhe o protocolo no Kanban ou no Monitoramento.',
    kanbanEyebrow: 'OPERAÇÕES / RESPOSTA A INCIDENTES',
    kanbanTitle: 'Quadro de chamados',
    kanbanSubtitle: 'Assuma, priorize e mitigue incidentes abertos pelo atendimento por voz.',
    authTitle: 'Acesso do operador',
    authDesc: 'Entre com sua conta local para assumir e mover chamados no quadro.',
    operatorLabel: 'Operador',
    passwordLabel: 'Senha',
    signIn: 'Entrar',
    unassignedOnly: 'Somente sem responsável',
    refresh: 'Atualizar',
    prevPage: 'Anterior',
    nextPage: 'Próxima',
    signOut: 'Sair',
    searchPlaceholder: 'Filtrar protocolo, serviço ou resumo…',
    allPriorities: 'Todas prioridades',
    priorities: {
      P1: 'P1 • Crítica',
      P2: 'P2 • Alta',
      P3: 'P3 • Média',
      P4: 'P4 • Baixa',
    },
    states: {
      open: 'Novo',
      in_progress: 'Em atendimento',
      waiting: 'Aguardando retorno',
      resolved: 'Resolvido',
    },
    kpiTotal: 'Carregados na página',
    claim: 'Assumir chamado',
    moving: 'Movendo…',
    noSummary: 'Sem resumo',
    ownerPrefix: 'Resp.: ',
    unassigned: 'Sem responsável',
    noMatches: 'Sem correspondências.',
    emptyCol: 'Nenhum chamado.',
    loadingBoard: 'Carregando quadro…',
    authenticating: 'Autenticando…',
    loggedOut: 'Você saiu.',
    pageWord: 'Página',
    ticketsWord: 'chamados',
    movedTo: 'movido para',
    updating: 'Atualizando',
    auditEmpty: 'Nenhuma movimentação nesta sessão.',
    auditPrefix: 'Última ação:',
  },
  en: {
    navHome: 'Home & Voice',
    navDashboard: 'Monitoring',
    navKanban: 'Kanban Board',
    envPill: 'Secure local environment',
    sideNote: 'Unified console for voice support, triage, and operations.',
    sideVoice: 'Voice support →',
    shortcuts: ["Check service health, tickets and voice events.", "Organize the queue and track each ticket through resolution.", "Unassigned", "Find tickets that still need an owner.", "View queue"],
    homeTabFlow: 'How it works',
    homeTabModules: 'Quick access',
    allColsTab: 'All columns',
    homeEyebrow: 'OPERATIONS / VOICE SUPPORT',
    homeTitle: 'CallSafe Desk Hub',
    homeSubtitle: 'Unified channel for voice support, service telemetry, and rapid incident response.',
    heroBadge: 'VOICE SUPPORT · CALLIN.IO',
    heroHeading: 'How can we help you?',
    heroCopy: 'Tell our AI what stopped working. It checks service status and asks for confirmation before opening a ticket.',
    callAgentPrefix: 'Call the agent · ',
    openKanban: 'Open Kanban board',
    viewMonitor: 'View monitoring',
    phoneUnavailable: 'Support phone number is not configured yet.',
    step1Title: 'Identify the service',
    step1Desc: 'Specify whether the issue affects Network, VPN, Microsoft 365, or ERP.',
    step2Title: 'Describe the impact',
    step2Desc: 'Mention who is affected and what stopped working. Avoid sharing passwords.',
    step3Title: 'Confirm and track',
    step3Desc: 'Review the AI summary and follow the ticket on the Kanban board or Monitoring.',
    kanbanEyebrow: 'OPERATIONS / INCIDENT RESPONSE',
    kanbanTitle: 'Incident Kanban Board',
    kanbanSubtitle: 'Claim, prioritize, and mitigate incidents opened via voice support.',
    authTitle: 'Operator access',
    authDesc: 'Sign in with your local operator account to claim and move tickets.',
    operatorLabel: 'Operator',
    passwordLabel: 'Password',
    signIn: 'Sign in',
    unassignedOnly: 'Unassigned only',
    refresh: 'Refresh',
    prevPage: 'Previous',
    nextPage: 'Next',
    signOut: 'Sign out',
    searchPlaceholder: 'Filter protocol, service, or summary…',
    allPriorities: 'All priorities',
    priorities: {
      P1: 'P1 • Critical',
      P2: 'P2 • High',
      P3: 'P3 • Medium',
      P4: 'P4 • Low',
    },
    states: {
      open: 'New',
      in_progress: 'In progress',
      waiting: 'Waiting reply',
      resolved: 'Resolved',
    },
    kpiTotal: 'Loaded on page',
    claim: 'Claim ticket',
    moving: 'Moving…',
    noSummary: 'No summary',
    ownerPrefix: 'Owner: ',
    unassigned: 'Unassigned',
    noMatches: 'No matching tickets.',
    emptyCol: 'No tickets.',
    loadingBoard: 'Loading board…',
    authenticating: 'Signing in…',
    loggedOut: 'Signed out.',
    pageWord: 'Page',
    ticketsWord: 'tickets',
    movedTo: 'moved to',
    updating: 'Updating',
    auditEmpty: 'No moves in this session.',
    auditPrefix: 'Last action:',
  },
  it: {
    navHome: 'Home & Voce',
    navDashboard: 'Monitoraggio',
    navKanban: 'Bacheca Kanban',
    envPill: 'Ambiente locale sicuro',
    sideNote: 'Console unificata per supporto vocale, triage e operazioni.',
    sideVoice: 'Supporto vocale →',
    shortcuts: ["Controlla servizi, ticket ed eventi vocali.", "Organizza la coda e segui ogni ticket fino alla risoluzione.", "Da assegnare", "Trova i ticket ancora in attesa di un operatore.", "Vedi coda"],
    homeTabFlow: 'Come funziona',
    homeTabModules: 'Accesso rapido',
    allColsTab: 'Tutte le colonne',
    homeEyebrow: 'OPERAZIONI / SUPPORTO VOCALE',
    homeTitle: 'Centro CallSafe Desk',
    homeSubtitle: 'Canale unificato di supporto vocale, monitoraggio e risposta rapida agli incidenti.',
    heroBadge: 'SUPPORTO VOCALE · CALLIN.IO',
    heroHeading: 'Come possiamo aiutarti?',
    heroCopy: 'Racconta alla nostra IA cosa non funziona. Verifica lo stato del servizio e chiede conferma prima di aprire un ticket.',
    callAgentPrefix: 'Chiama l’agente · ',
    openKanban: 'Apri bacheca Kanban',
    viewMonitor: 'Vedi monitoraggio',
    phoneUnavailable: 'Numero di assistenza non ancora disponibile.',
    step1Title: 'Identifica il servizio',
    step1Desc: 'Indica se il problema riguarda Rete, VPN, Microsoft 365 o ERP.',
    step2Title: 'Descrivi l’impatto',
    step2Desc: 'Specifica chi è coinvolto e cosa si è fermato. Evita di condividere password.',
    step3Title: 'Conferma e monitora',
    step3Desc: 'Controlla il riepilogo con l’IA e segui il protocollo su Kanban o Monitoraggio.',
    kanbanEyebrow: 'OPERAZIONI / RISPOSTA AGLI INCIDENTI',
    kanbanTitle: 'Bacheca ticket Kanban',
    kanbanSubtitle: 'Prendi in carico, dai priorità e risolvi gli incidenti aperti dal supporto vocale.',
    authTitle: 'Accesso operatore',
    authDesc: 'Accedi con il tuo account locale per gestire e spostare i ticket.',
    operatorLabel: 'Operatore',
    passwordLabel: 'Password',
    signIn: 'Accedi',
    unassignedOnly: 'Solo non assegnati',
    refresh: 'Aggiorna',
    prevPage: 'Precedente',
    nextPage: 'Successiva',
    signOut: 'Esci',
    searchPlaceholder: 'Filtra protocollo, servizio o riepilogo…',
    allPriorities: 'Tutte le priorità',
    priorities: {
      P1: 'P1 • Critica',
      P2: 'P2 • Alta',
      P3: 'P3 • Media',
      P4: 'P4 • Bassa',
    },
    states: {
      open: 'Nuovo',
      in_progress: 'In gestione',
      waiting: 'In attesa',
      resolved: 'Risolto',
    },
    kpiTotal: 'Caricati nella pagina',
    claim: 'Prendi in carico',
    moving: 'Spostamento…',
    noSummary: 'Nessun riepilogo',
    ownerPrefix: 'Resp.: ',
    unassigned: 'Non assegnato',
    noMatches: 'Nessuna corrispondenza.',
    emptyCol: 'Nessun ticket.',
    loadingBoard: 'Caricamento bacheca…',
    authenticating: 'Accesso in corso…',
    loggedOut: 'Disconnesso.',
    pageWord: 'Pagina',
    ticketsWord: 'ticket',
    movedTo: 'spostato in',
    updating: 'Aggiornamento',
    auditEmpty: 'Nessuna azione in questa sessione.',
    auditPrefix: 'Ultima azione:',
  },
};

const priorityOrder = { P1: 1, P2: 2, P3: 3, P4: 4 };
const priorityClasses = { P1: 'badge-p1', P2: 'badge-p2', P3: 'badge-p3', P4: 'badge-p4' };

const params = new URLSearchParams(location.search);
let lang = I18N[params.get('lang')] ? params.get('lang') : 'pt';
let token = '';
let user = '';
let page = 1;
let generation = 0;
let lastResult = null;
let filterTimer = null;
let lastAuditText = '';

function t() {
  return I18N[lang];
}

function updateLinkLangParams() {
  document.querySelectorAll('a[href^="/"]').forEach(link => {
    const url = new URL(link.getAttribute('href'), location.origin);
    if (lang === 'pt') {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', lang);
    }
    link.setAttribute('href', url.pathname + url.search + url.hash);
  });
}

function applyCommonTranslations() {
  const dict = t();
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  const setText = (sel, text) => {
    const node = document.querySelector(sel);
    if (node) node.textContent = text;
  };
  setText('[data-nav="home"] span', dict.navHome);
  setText('[data-nav="dashboard"] span', dict.navDashboard);
  setText('[data-nav="kanban"] span', dict.navKanban);
  setText('.env-pill span:last-child', dict.envPill);
  setText('.sidefoot-note', dict.sideNote);
  setText('#side-voice-cta', dict.sideVoice);

  document.querySelectorAll('#lang-switch .lang-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.lang === lang);
  });
  updateLinkLangParams();
}

let applyKanbanTranslations;
let applyHomeTranslations = () => {
  const dict = t();
  const setById = (id, text) => {
    const node = el(id);
    if (node) node.textContent = text;
  };
  setById('home-eyebrow', dict.homeEyebrow);
  setById('home-title', dict.homeTitle);
  setById('home-subtitle', dict.homeSubtitle);
  setById('hero-badge', dict.heroBadge);
  setById('hero-heading', dict.heroHeading);
  setById('hero-copy', dict.heroCopy);
  setById('open-kanban-cta', dict.openKanban);
  setById('open-dash-cta', dict.viewMonitor);
  setById('phone-unavailable', dict.phoneUnavailable);

  const callCta = el('call-cta');
  if (callCta) {
    const phone = (callCta.getAttribute('href') || '').replace(/^tel:/, '');
    callCta.textContent = dict.callAgentPrefix + phone;
  }

  const stepMap = {
    '01': [dict.step1Title, dict.step1Desc],
    '02': [dict.step2Title, dict.step2Desc],
    '03': [dict.step3Title, dict.step3Desc],
  };
  Object.entries(stepMap).forEach(([step, [title, desc]]) => {
    const card = document.querySelector(`[data-step="${step}"]`);
    if (!card) return;
    const h3 = card.querySelector('h3');
    const p = card.querySelector('p');
    if (h3) h3.textContent = title;
    if (!p) return;
    if (step !== '03') { p.textContent = desc; return; }
    const [board, monitor] = p.querySelectorAll('a');
    const [intro, join, end] = desc.split(/Kanban|Monitoramento|Monitoring|Monitoraggio/);
    monitor.textContent = dict.navDashboard;
    p.replaceChildren(intro, board, join, monitor, end);
    updateLinkLangParams();
  });
};

// Language switch wiring across both / and /kanban
document.querySelectorAll('#lang-switch .lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const code = btn.dataset.lang;
    if (!I18N[code]) return;
    lang = code;
    applyCommonTranslations();
    if (el('columns')) {
      applyKanbanTranslations();
    } else {
      applyHomeTranslations();
    }
  });
});

applyCommonTranslations();

if (!el('columns')) {
  // Home page mode (/) — add interactive tab switcher between Flow Guide and System Modules
  const homeGrid = document.querySelector('.home-grid');
  let homeTab = 'flow';
  let moduleCards = null;

  if (homeGrid) {
    const tabBar = document.createElement('div');
    tabBar.className = 'tab-bar';
    tabBar.setAttribute('role', 'group');

    const flowBtn = document.createElement('button');
    flowBtn.type = 'button';
    flowBtn.className = 'tab-btn is-active';
    flowBtn.dataset.homeTab = 'flow';
    flowBtn.textContent = t().homeTabFlow;

    const modBtn = document.createElement('button');
    modBtn.type = 'button';
    modBtn.className = 'tab-btn';
    modBtn.dataset.homeTab = 'modules';
    modBtn.textContent = t().homeTabModules;

    flowBtn.setAttribute('aria-pressed', 'true');
    modBtn.setAttribute('aria-pressed', 'false');
    tabBar.append(flowBtn, modBtn);
    homeGrid.parentNode.insertBefore(tabBar, homeGrid);

    const stepNodes = Array.from(homeGrid.children);

    const buildModules = () => {
      const dict = t();
      const defs = [
        { href: '/dashboard', title: dict.navDashboard, desc: dict.shortcuts[0], link: dict.viewMonitor + ' →' },
        { href: '/kanban', title: dict.navKanban, desc: dict.shortcuts[1], link: dict.openKanban + ' →' },
        { href: '/kanban?unassigned=1', title: dict.shortcuts[2], desc: dict.shortcuts[3], link: dict.shortcuts[4] + ' →' },
      ];
      return defs.map((d, i) => {
        const a = document.createElement('a');
        a.className = 'action-card tab-panel';
        a.href = d.href;
        const h3 = document.createElement('h3');
        h3.textContent = d.title;
        const p = document.createElement('p');
        p.textContent = d.desc;
        const span = document.createElement('span');
        span.className = 'action-link';
        span.textContent = d.link;
        const icon = document.querySelector(i === 1 ? '[data-nav="kanban"] svg' : '[data-nav="dashboard"] svg').cloneNode(true);
        if (i === 2) {
          const path = document.createElementNS(icon.namespaceURI, 'path');
          path.setAttribute('d', 'M2 4h16M2 10h10M2 16h6M16 9v8m-4-4h8');
          icon.replaceChildren(path);
        }
        a.append(icon, h3, p, span);
        return a;
      });
    };

    const switchHomeTab = target => {
      if (homeTab === target) return;
      homeTab = target;
      flowBtn.setAttribute('aria-pressed', String(target === 'flow'));
      modBtn.setAttribute('aria-pressed', String(target === 'modules'));
      flowBtn.classList.toggle('is-active', target === 'flow');
      modBtn.classList.toggle('is-active', target === 'modules');
      if (target === 'flow') {
        homeGrid.replaceChildren(...stepNodes);
        applyHomeTranslations();
      } else {
        moduleCards = buildModules();
        homeGrid.replaceChildren(...moduleCards);
        updateLinkLangParams();
      }
    };

    flowBtn.addEventListener('click', () => switchHomeTab('flow'));
    modBtn.addEventListener('click', () => switchHomeTab('modules'));

    const origApplyHome = applyHomeTranslations;
    applyHomeTranslations = () => {
      origApplyHome();
      flowBtn.textContent = t().homeTabFlow;
      modBtn.textContent = t().homeTabModules;
      if (homeTab === 'modules') {
        moduleCards = buildModules();
        homeGrid.replaceChildren(...moduleCards);
        updateLinkLangParams();
      }
    };
  }

  applyHomeTranslations();
} else {
  // Kanban page mode (/kanban)
  el('free').checked = params.get('unassigned') === '1';
  let activeBoardTab = 'all';

  const boardTabs = document.createElement('div');
  boardTabs.className = 'tab-bar';
  boardTabs.id = 'board-tabs';
  boardTabs.setAttribute('role', 'tablist');
  el('workspace').insertBefore(boardTabs, el('workspace').firstChild);

  const filterBar = document.createElement('div');
  filterBar.className = 'board-filters';

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.id = 'board-search';

  const prioritySelect = document.createElement('select');
  prioritySelect.id = 'board-priority';
  ['', 'P1', 'P2', 'P3', 'P4'].forEach(val => {
    const opt = document.createElement('option');
    opt.value = val;
    prioritySelect.append(opt);
  });

  const auditStrip = document.createElement('span');
  auditStrip.className = 'audit-strip';

  filterBar.append(searchInput, prioritySelect, auditStrip);
  el('workspace').insertBefore(filterBar, el('columns'));

  function setStatus(text, stateClass = '') {
    const msg = el('message');
    msg.textContent = text;
    msg.className = stateClass;
  }

  applyKanbanTranslations = () => {
    const dict = t();
    if (el('kanban-eyebrow')) el('kanban-eyebrow').textContent = dict.kanbanEyebrow;
    if (el('kanban-title')) el('kanban-title').textContent = dict.kanbanTitle;
    if (el('kanban-subtitle')) el('kanban-subtitle').textContent = dict.kanbanSubtitle;
    if (el('kanban-auth-title')) el('kanban-auth-title').textContent = dict.authTitle;
    if (el('kanban-auth-desc')) el('kanban-auth-desc').textContent = dict.authDesc;

    const loginLabels = document.querySelectorAll('#login label');
    if (loginLabels[0] && loginLabels[0].firstChild) {
      loginLabels[0].firstChild.textContent = dict.operatorLabel + ' ';
    }
    if (loginLabels[1] && loginLabels[1].firstChild) {
      loginLabels[1].firstChild.textContent = dict.passwordLabel + ' ';
    }
    const loginBtn = document.querySelector('#login button');
    if (loginBtn) loginBtn.textContent = dict.signIn;

    const freeLabel = el('free')?.parentElement;
    if (freeLabel && freeLabel.lastChild) {
      freeLabel.lastChild.textContent = ' ' + dict.unassignedOnly;
    }

    if (el('refresh')) el('refresh').textContent = dict.refresh;
    if (el('back')) el('back').textContent = dict.prevPage;
    if (el('next')) el('next').textContent = dict.nextPage;
    if (el('exit')) el('exit').textContent = dict.signOut;

    searchInput.placeholder = dict.searchPlaceholder;
    searchInput.setAttribute('aria-label', dict.searchPlaceholder);
    prioritySelect.setAttribute('aria-label', dict.allPriorities);

    Array.from(prioritySelect.options).forEach(opt => {
      opt.textContent = opt.value ? dict.priorities[opt.value] : dict.allPriorities;
    });

    auditStrip.textContent = lastAuditText || dict.auditEmpty;

    if (lastResult) {
      renderBoardKpis(lastResult.tickets);
      renderColumns();
    }
  }

  function clearSession() {
    generation++;
    token = '';
    user = '';
    page = 1;
    lastResult = null;
    lastAuditText = '';
    searchInput.value = '';
    prioritySelect.value = '';
    el('columns').replaceChildren();
    if (el('board-kpis')) el('board-kpis').replaceChildren();
    el('workspace').hidden = true;
    const access = el('kanban-access');
    if (access) access.hidden = false;
    el('login').hidden = false;
    auditStrip.textContent = t().auditEmpty;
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
      throw Error(typeof data.detail === 'string' ? data.detail : 'HTTP ' + response.status);
    }
    return data;
  }

  function run(action) {
    return async event => {
      event.preventDefault();
      const control = event.currentTarget;
      if (control.ariaBusy === 'true') return;
      control.ariaBusy = 'true';
      try {
        await action();
      } catch (error) {
        setStatus(error.message || 'Erro', 'is-error');
      } finally {
        control.ariaBusy = 'false';
      }
    };
  }

  function renderBoardKpis(tickets) {
    const kpiRoot = el('board-kpis');
    if (!kpiRoot) return;
    const dict = t();
    const counts = { open: 0, in_progress: 0, waiting: 0, resolved: 0 };
    tickets.forEach(tk => {
      if (Object.hasOwn(counts, tk.status)) counts[tk.status]++;
    });

    const items = [
      { label: dict.kpiTotal, val: tickets.length, cls: 'is-accent' },
      { label: dict.states.open, val: counts.open, cls: '' },
      { label: dict.states.in_progress, val: counts.in_progress, cls: 'is-warn' },
      { label: dict.states.resolved, val: counts.resolved, cls: 'is-ok' },
    ];
    const frag = document.createDocumentFragment();
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'card ' + item.cls;
      const lbl = document.createElement('span');
      lbl.className = 'card-label';
      lbl.textContent = item.label;
      const strong = document.createElement('strong');
      strong.textContent = String(item.val);
      card.append(lbl, strong);
      frag.append(card);
    });
    kpiRoot.replaceChildren(frag);
  }

  function buildCard(ticket, currentStatus) {
    const dict = t();
    const card = document.createElement('article');
    card.className = 'ticket-card prio-' + (ticket.priority || 'P4');

    const top = document.createElement('div');
    top.className = 'card-top';

    const prioBadge = document.createElement('span');
    prioBadge.className = 'badge ' + (priorityClasses[ticket.priority] || 'badge-p4');
    prioBadge.textContent = dict.priorities[ticket.priority] || ticket.priority || '—';

    const svcPill = document.createElement('span');
    svcPill.className = 'svc-pill';
    svcPill.textContent = ticket.service_id || '—';

    top.append(prioBadge, svcPill);

    const summary = document.createElement('p');
    summary.className = 'card-summary';
    summary.textContent = ticket.summary || dict.noSummary;

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    const proto = document.createElement('span');
    proto.className = 'card-protocol';
    proto.textContent = ticket.protocol;

    const owner = document.createElement('span');
    owner.className = ticket.owner ? 'card-owner' : 'card-owner is-unassigned';
    owner.textContent = ticket.owner ? dict.ownerPrefix + ticket.owner : dict.unassigned;

    meta.append(proto, owner);
    card.append(top, summary, meta);

    const moves =
      ticket.owner === user
        ? Object.keys(dict.states).filter(s => s !== 'open' && s !== currentStatus)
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
        button.textContent = isClaim ? dict.claim : dict.states[nextStatus];
        if (!isClaim) button.className = 'btn-secondary';

        button.addEventListener(
          'click',
          run(async () => {
            const allBtns = Array.from(actions.querySelectorAll('button'));
            allBtns.forEach(b => {
              b.disabled = true;
            });
            button.textContent = dict.moving;
            setStatus(dict.updating + ' ' + ticket.protocol + '…', 'is-loading');

            const session = token;
            try {
              await api('/team/tickets/' + encodeURIComponent(ticket.protocol), {
                previous: currentStatus, status: nextStatus,
              });
            } catch (error) {
              if (session === token) renderColumns();
              throw error;
            }
            if (session !== token) return;
            ticket.status = nextStatus;
            if (isClaim) ticket.owner = user;
            const now = new Date().toLocaleTimeString();
            lastAuditText = dict.auditPrefix + ' ' + ticket.protocol + ' → ' + dict.states[nextStatus] + ' (' + now + ')';
            auditStrip.textContent = lastAuditText;

            renderBoardKpis(lastResult.tickets);
            renderColumns();
            setStatus(ticket.protocol + ' ' + dict.movedTo + ' ' + dict.states[nextStatus] + '.', 'is-success');

            await refresh(true);
          })
        );
        actions.append(button);
      }
      card.append(actions);
    }

    return card;
  }

  function renderBoardTabs(filteredTickets) {
    const dict = t();
    const frag = document.createDocumentFragment();
    const entries = [['all', dict.allColsTab, filteredTickets.length]];
    Object.entries(dict.states).forEach(([key, title]) => {
      entries.push([key, title, filteredTickets.filter(tk => tk.status === key).length]);
    });
    entries.forEach(([key, label, countVal]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn' + (activeBoardTab === key ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeBoardTab === key));
      btn.append(document.createTextNode(label + ' '));
      const badge = document.createElement('span');
      badge.className = 'tab-count';
      badge.textContent = String(countVal);
      btn.append(badge);
      btn.addEventListener('click', () => {
        activeBoardTab = key;
        renderColumns();
        boardTabs.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
      });
      frag.append(btn);
    });
    boardTabs.replaceChildren(frag);
  }

  function renderColumns() {
    if (!lastResult) return;
    const dict = t();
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

    renderBoardTabs(filteredTickets);
    const colsRoot = el('columns');
    colsRoot.classList.toggle('is-single-col', activeBoardTab !== 'all');

    const frag = document.createDocumentFragment();
    for (const [key, title] of Object.entries(dict.states)) {
      if (activeBoardTab !== 'all' && activeBoardTab !== key) continue;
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
        empty.textContent = query || prioFilter ? dict.noMatches : dict.emptyCol;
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
    const dict = t();
    const request = ++generation;
    if (!silent) {
      setStatus(dict.loadingBoard, 'is-loading');
    }
    const result = await api('/team/tickets?page=' + page + '&unassigned=' + el('free').checked);
    if (request !== generation) return;
    lastResult = result;
    renderBoardKpis(result.tickets);
    renderColumns();
    if (!silent) {
      setStatus(user + ' • ' + dict.pageWord + ' ' + page + ' (' + result.tickets.length + ' ' + dict.ticketsWord + ')', 'is-success');
    }
  }

  el('login').onsubmit = run(async () => {
    setStatus(t().authenticating, 'is-loading');
    const data = await api('/team/login', {
      name: el('name').value.trim(),
      password: el('password').value,
    });
    el('password').value = '';
    token = data.token;
    user = data.name;
    el('login').hidden = true;
    const access = el('kanban-access');
    if (access) access.hidden = true;
    el('workspace').hidden = false;
    await refresh();
  });

  el('exit').onclick = run(async () => {
    await api('/team/logout', {});
    clearSession();
    setStatus(t().loggedOut, '');
  });

  el('refresh').onclick = run(() => refresh(false));
  el('back').onclick = run(async () => {
    page--;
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
    filterTimer = setTimeout(renderColumns, 80);
  });
  prioritySelect.addEventListener('change', renderColumns);

  applyKanbanTranslations();
}
