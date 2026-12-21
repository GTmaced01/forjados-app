// Protótipo desconectado. Todas as pessoas, datas e respostas são de demonstração.
const root = document.querySelector('#app');
const sheet = document.querySelector('#sheet');
const feedback = document.querySelector('#feedback');
const profiles = [
  { name: 'Gabriel Lima', initials: 'GL', role: 'Equipe' },
  { name: 'Ana Costa', initials: 'AC', role: 'Liderança' },
];
const days = ['Sexta-feira', 'Sábado', 'Domingo'];
const schedule = [
  [
    0,
    '17:30',
    '18:30',
    'Montagem do espaço',
    'Salão principal',
    'Organize as cadeiras com o pessoal de apoio.',
    true,
  ],
  [
    0,
    '19:00',
    '19:40',
    'Oração de abertura',
    'Capela',
    'Momento de oração com todos os setores.',
    false,
  ],
  [
    1,
    '08:30',
    '10:00',
    'Recepção da equipe',
    'Portão principal',
    'Chegue 15 minutos antes. Receba os voluntários, confira os nomes na lista e indique o caminho até o salão.',
    true,
  ],
  [
    1,
    '10:00',
    '10:45',
    'Devocional',
    'Capela',
    'Traga sua Bíblia e seu caderno para a leitura em grupo.',
    false,
  ],
  [
    1,
    '11:00',
    '12:00',
    'Alinhamento dos setores',
    'Salão principal',
    'Cada líder vai apresentar as atividades do dia e os pontos de encontro.',
    false,
  ],
  [
    1,
    '12:00',
    '13:30',
    'Almoço',
    'Refeitório',
    'O almoço será servido por setor. Leve sua garrafa de água.',
    false,
  ],
  [
    1,
    '14:00',
    '15:30',
    'Preparação dos kits',
    'Oficina 2',
    'Separe os materiais por grupo e confira os crachás com a equipe.',
    true,
  ],
  [
    2,
    '08:00',
    '09:30',
    'Organização da recepção',
    'Portão principal',
    'Revise as placas e distribua as listas de recepção.',
    true,
  ],
  [
    2,
    '10:00',
    '11:30',
    'Culto de encerramento',
    'Capela',
    'Encontro de todas as equipes ao final do treinamento.',
    false,
  ],
].map(([day, start, end, name, place, info, mine], id) => ({
  id,
  day,
  start,
  end,
  name,
  place,
  info,
  mine,
}));
const notices = [
  [
    'Mudança no ponto de encontro',
    'Coordenação',
    'Há 15 min',
    'Vamos nos encontrar no portão principal às 8h15, em vez do estacionamento. Procure a equipe de recepção com os crachás.',
    'Megaphone',
  ],
  [
    'O que levar para o treinamento',
    'Equipe de apoio',
    'Há 1 h',
    'Traga Bíblia, caderno, garrafa de água e calçado fechado. O almoço será servido no refeitório.',
    'ClipboardList',
  ],
  [
    'Escalas disponíveis',
    'Liderança',
    'Ontem',
    'As escalas do treinamento já estão disponíveis. Abra a Agenda e escolha Minhas escalas para conferir seus horários.',
    'CalendarCheck2',
  ],
];
const nav = {
  inicio: ['House', 'Início'],
  agenda: ['CalendarDays', 'Agenda'],
  avisos: ['Bell', 'Avisos'],
  mais: ['LayoutGrid', 'Mais'],
};
const blank = () => ({ confirmed: false, read: new Set([2]) });
let people = profiles.map(blank);
let role = 0,
  day = 1,
  mine = false,
  unreadOnly = false,
  toastTimer;
const current = () => profiles[role];
const person = () => people[role];
const unread = () => notices.length - person().read.size;
const svg = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const arrow = `<span class="arrow">${svg('ChevronRight', 18)}</span>`;
const brand = `<span class="brand"><svg aria-hidden="true" viewBox="0 0 36 46" fill="currentColor"><path d="M16 43C5 40-1 31 4 19c.3 5 3 7 4 7-3-10 7-15 8-25 7 6 11 12 8 20 4-2 5-6 5-8 9 15 4 26-9 30l6-8 2-8-6 2-4 12-5-13-5-2 2 9z"/><path fill="#111214" d="m18 11 3 5-1 6 5 1-1 3-4 1-2 12-2-12-5-2 1-3h4l-1-6z"/><path d="m18 14 1.3 3-.4 6 5 1-5 1-1 10-1-10-5-1 5-1-.3-6z"/></svg>FORJADOS</span>`;
const avatar = (p) => `<span class="avatar">${p.initials}</span>`;
const tile = (icon, ok = false) => `<span class="tile ${ok ? 'ok' : ''}">${svg(icon, 21)}</span>`;
const btn = (action, label, style = 'primary', icon = '') =>
  `<button class="${style}" data-action="${action}">${label}${icon ? svg(icon, 18) : ''}</button>`;
const section = (title, link = '') => `<div class="section-head"><h2>${title}</h2>${link}</div>`;
const item = (action, icon, title, subtitle = '') =>
  `<button class="cell" data-action="${action}">${svg(icon)}<span class="stack"><strong>${title}</strong>${subtitle ? `<small>${subtitle}</small>` : ''}</span>${arrow}</button>`;
const roleTabs = () =>
  `<div class="tabs" role="group" aria-label="Perfil de demonstração">${profiles.map((p, i) => `<button aria-pressed="${role === i}" data-action="role:${i}">${svg(i ? 'UsersRound' : 'UserRound', 17)}${p.role}</button>`).join('')}</div>`;
function slot(e) {
  return `<button class="cell slot ${e.mine ? 'mine' : ''}" data-action="event:${e.id}">
    <time>${e.start}</time><span class="pin"></span>
    <span class="stack"><span class="row"><strong>${e.name}</strong>${e.mine ? '<b class="mini">Minha escala</b>' : ''}</span><small>${e.place}</small></span>${arrow}</button>`;
}
function notice(i) {
  const [title, from, when, , icon] = notices[i];
  return `<button class="cell notice" data-action="notice:${i}">${tile(icon)}<span class="stack"><strong>${title}</strong><small class="when">${person().read.has(i) ? '' : '<i class="fresh" aria-label="Não lido"></i>'}${from} · ${when}</small></span>${arrow}</button>`;
}
function presence() {
  const ok = person().confirmed;
  return `<button class="panel banner" data-action="presence">${tile(ok ? 'CircleCheck' : 'CalendarCheck2', ok)}
    <span class="grow stack"><strong>${ok ? 'Presença confirmada' : 'Confirme sua presença'}</strong><small>${ok ? 'Você vai participar do próximo retiro.' : 'Sua resposta para o retiro está pendente.'}</small></span>
    <span class="outline">${ok ? 'Ver resposta' : 'Confirmar presença'}</span>${arrow}</button>`;
}
function leadership() {
  if (!role) return '';
  return `<button class="panel banner" data-action="team">${tile('UsersRound')}<span class="grow stack"><strong>2 confirmações pendentes</strong><small>Recepção · 6 de 8 pessoas confirmaram</small></span><span class="outline">Ver equipe</span>${arrow}</button>`;
}
function home() {
  const e = schedule[2];
  return `<div class="between intro"><h1 tabindex="-1">Bom dia, ${current().name.split(' ')[0]}<span class="gold">.</span></h1>
    <span class="stamp">${svg('CalendarDays', 18)} Sábado, 13 de fevereiro</span></div>
    <section class="hero"><div class="hero-copy"><span class="eyebrow">${svg('CalendarClock', 17)} Próxima escala</span>
      <h2>${e.name}</h2>
      <div class="meta"><span>${svg('Clock3', 16)}${e.start} – ${e.end}</span><span>${svg('MapPin', 16)}${e.place}</span></div>
      ${btn('event:2', 'Ver minha escala', 'primary', 'ArrowRight')}
    </div></section>
    ${leadership()}${presence()}
    <div class="columns">
      <section>${section('Agenda de hoje', btn('agenda', 'Ver agenda', 'link', 'ChevronRight'))}<div class="panel">${schedule.slice(2, 5).map(slot).join('')}</div></section>
      <section>${section('Avisos', btn('avisos', 'Ver todos', 'link', 'ChevronRight'))}<div class="panel">${notice(0)}${notice(1)}</div></section>
    </div>`;
}
function agenda() {
  const entries = schedule.filter((e) => e.day === day && (!mine || e.mine));
  return `<div class="narrow"><div class="intro between"><div><h1 tabindex="-1">Agenda</h1><p>Treinamento da equipe · Fevereiro</p></div>
   <div class="tabs" aria-label="Filtrar agenda" role="group"><button data-action="filter:0" aria-pressed="${!mine}">Tudo</button><button data-action="filter:1" aria-pressed="${mine}">Minhas escalas</button></div></div>
   <div class="days">${days.map((d, i) => `<button data-action="day:${i}" aria-pressed="${day === i}" aria-label="${d}, ${12 + i} de fevereiro">${i === 1 ? 'Hoje' : d.split('-')[0]}<b>${12 + i}</b></button>`).join('')}</div>
   ${section(days[day], `<small>${entries.length} ${entries.length === 1 ? 'atividade' : 'atividades'}</small>`)}
   <div class="panel">${entries.map(slot).join('')}</div></div>`;
}
function alerts() {
  const list = notices.map((_, i) => i).filter((i) => !unreadOnly || !person().read.has(i));
  return `<div class="narrow"><div class="between intro"><h1 tabindex="-1">Avisos</h1>${unread() ? btn('read', 'Marcar todos como lidos', 'link', 'CheckCheck') : ''}</div>
    <div class="tabs"><button data-action="unread:0" aria-pressed="${!unreadOnly}">Todos</button><button data-action="unread:1" aria-pressed="${unreadOnly}">Não lidos (${unread()})</button></div>
    ${section('Mural da equipe')}<div class="panel">${list.map(notice).join('') || `<div class="empty">${tile('CheckCheck', true)}<strong>Você está em dia</strong><p>Não há avisos novos para ler.</p>${btn('unread:0', 'Ver todos', 'link')}</div>`}</div></div>`;
}
function more() {
  return `<div class="narrow"><div class="intro"><h1 tabindex="-1">Mais</h1></div><div class="profile row panel">${avatar(current())}<span class="stack grow"><strong>${current().name}</strong><small>${current().role} · Recepção</small></span>${btn('account', 'Trocar perfil', 'secondary')}</div>
    ${role ? section('Liderança') + leadership() : ''}
    ${section('Minha jornada')}<div class="panel list">
    ${item('presence', 'CalendarCheck2', 'Minha inscrição', person().confirmed ? 'Presença confirmada' : 'Confirmação pendente')}
    ${item('shifts', 'CalendarDays', 'Minhas escalas')}${item('avisos', 'Megaphone', 'Avisos da equipe', unread() ? unread() + ' por ler' : 'Todos lidos')}
    </div>${section('Demonstração')}<div class="panel list">${item('info', 'Info', 'Sobre esta prévia')}${item('reset', 'RefreshCw', 'Reiniciar demonstração')}${item('login', 'LogOut', 'Voltar ao login')}</div></div>`;
}
function login() {
  return `<div class="login"><div class="welcome"><h2>Forjados no fogo.<br><span class="gold">Firmes na fé.</span></h2></div>
    <main class="access"><img src="../logo-forjados.png" alt="FORJADOS"><span class="eyebrow">Acesso de demonstração</span>
    <h1 tabindex="-1">Boas-vindas!</h1><p>Escolha um perfil para conhecer o aplicativo.</p>${roleTabs()}
    <div class="stack"><strong>${current().name}</strong><small>${current().role} de recepção</small></div>
    ${btn('inicio', 'Entrar na prévia', 'primary', 'ArrowRight')}<p class="demo">Dados fictícios · Nenhuma senha necessária</p></main></div>`;
}
const screens = { inicio: home, agenda, avisos: alerts, mais: more, login };
function header(page) {
  return `<header><div class="shell top">
    <button data-action="inicio" aria-label="FORJADOS · Início">${brand}</button>
    <nav aria-label="Navegação principal">${Object.entries(nav)
      .map(
        ([id, [icon, text]]) =>
          `<button data-action="${id}" ${id === page ? 'aria-current="page"' : ''}>${svg(icon, 18)}${text}</button>`,
      )
      .join('')}</nav>
    <div class="account"><button class="circle ${unread() ? 'unread' : ''}" aria-label="Abrir avisos, ${unread()} não lidos" data-action="avisos">${svg('Bell', 21)}</button>
    <button data-action="account" aria-label="Trocar perfil ou abrir login">${avatar(current())}<span class="stack"><strong>${current().name}</strong><small>${current().role}</small></span>${svg('ChevronDown', 15)}</button></div>
    </div></header>`;
}
const detailLine = (icon, text) => `<div class="row">${svg(icon, 18)}${text}</div>`;
function content(code) {
  const [action, val] = code.split(':');
  const i = Number(val);
  if (action === 'event' && schedule[i]) {
    const e = schedule[i];
    return [
      e.name,
      `<span class="eyebrow">${e.mine ? 'Minha escala' : 'Programação geral'}</span><div class="detail">${detailLine('CalendarDays', days[e.day] + ', ' + (12 + e.day) + ' de fevereiro')}${detailLine('Clock3', e.start + ' – ' + e.end)}${detailLine('MapPin', e.place)}</div><p>${e.info}</p>${btn('openDay:' + e.day, 'Ver agenda do dia', 'primary', 'ArrowRight')}${btn('close', 'Voltar', 'secondary')}`,
    ];
  }
  if (action === 'notice' && notices[i]) {
    const [title, from, when, msg] = notices[i];
    return [
      title,
      `<span class="eyebrow">${from} · ${when}</span><p>${msg}</p>${btn(i === 2 ? 'shifts' : 'agenda', i === 2 ? 'Ver minhas escalas' : 'Abrir agenda', 'primary', 'ArrowRight')}${btn('close', 'Fechar', 'secondary')}`,
    ];
  }
  switch (action) {
    case 'account':
      return [
        'Perfil de demonstração',
        `<p>Alterne entre as visões de equipe e liderança. Cada perfil tem suas próprias respostas e avisos.</p>${roleTabs()}<div class="panel list">${item('login', 'LogOut', 'Voltar ao login')}${item('info', 'Info', 'Sobre esta prévia')}</div>`,
      ];
    case 'presence':
      return [
        'Presença no retiro',
        `<div class="detail">${detailLine('UserRound', current().name)}${detailLine('Flag', 'Próxima edição do FORJADOS')}</div><p>${person().confirmed ? 'Você confirmou presença. Se precisar, pode desfazer sua resposta nesta prévia.' : 'Você vai participar do próximo retiro com a equipe de recepção?'}</p><small>Simulação local. Nenhuma inscrição real será alterada.</small>${person().confirmed ? btn('cancel', 'Desfazer confirmação', 'secondary') : btn('confirm', 'Confirmar presença', 'primary', 'Check')}${btn('close', person().confirmed ? 'Voltar' : 'Responder depois', 'secondary')}`,
      ];
    case 'team':
      if (role)
        return [
          'Equipe de recepção',
          `<p>6 de 8 pessoas já confirmaram a participação no retiro.</p><span class="eyebrow">Aguardando resposta</span><div class="detail">${detailLine('UserRound', 'Marina Silva')}${detailLine('UserRound', 'Felipe Souza')}</div>${btn('close', 'Voltar', 'secondary')}`,
        ];
      break;
    case 'info':
      return [
        'Sobre esta prévia',
        `<p>Esta é uma proposta visual para o FORJADOS. Os nomes, as datas e as escalas são fictícios.</p><p>Use o perfil no topo para explorar a liderança. As alterações ficam apenas nesta sessão e desaparecem ao recarregar a página.</p>${btn('close', 'Entendi')}`,
      ];
    case 'reset':
      return [
        'Reiniciar demonstração?',
        `<p>As confirmações e leituras dos dois perfis voltarão ao estado inicial da prévia.</p>${btn('resetAll', 'Reiniciar')}${btn('close', 'Cancelar', 'secondary')}`,
      ];
  }
}
let page = 'inicio',
  modal = '',
  lastFocus = '',
  lastScroll = 0;
function draw(focus = false) {
  document.title = 'FORJADOS · ' + (nav[page]?.[1] || 'Login') + ' · Prévia';
  root.innerHTML =
    page === 'login'
      ? login()
      : header(page) +
        `<main class="shell">${screens[page]()}<footer>Prévia · Dados fictícios <span>·</span>${btn('account', 'Trocar perfil')}</footer></main>`;
  if (focus) root.querySelector('h1')?.focus({ preventScroll: true });
}
function show(code) {
  const body = content(code);
  if (!body) return;
  lastScroll = window.scrollY;
  lastFocus = document.activeElement?.dataset?.action || '';
  modal = code;
  sheet.innerHTML = `<div class="sheet"><div class="between"><h2 id="sheet-title">${body[0]}</h2><button aria-label="Fechar janela" class="circle" data-action="close">${svg('X')}</button></div>${body[1]}</div>`;
  if (code.startsWith('notice:')) person().read.add(Number(code.split(':')[1]));
  sheet.showModal();
}
function toast(message) {
  clearTimeout(toastTimer);
  feedback.textContent = message;
  toastTimer = setTimeout(() => (feedback.textContent = ''), 2600);
}
// O histórico contém apenas destinos desta cópia. Voltar fecha o detalhe antes de sair da tela.
const initialPage = location.hash.slice(1);
if (Object.hasOwn(screens, initialPage)) page = initialPage;
function record(replace = false) {
  const state = { page, day, mine, unreadOnly, modal, role };
  try {
    history[replace ? 'replaceState' : 'pushState'](state, '', '#' + page);
  } catch {
    /* visualizador sem histórico */
  }
}
function dismiss() {
  sheet.close();
  modal = '';
  draw();
  window.scrollTo(0, lastScroll);
  Array.from(root.querySelectorAll('button'))
    .find((el) => el.dataset.action === lastFocus)
    ?.focus({ preventScroll: true });
}
function closeModal() {
  if (history.state?.modal) history.back();
  else dismiss();
}
function go(next, replace = false) {
  if (sheet.open) {
    sheet.close();
    modal = '';
    replace = true;
  }
  page = next;
  draw(true);
  window.scrollTo(0, 0);
  record(replace);
}
function handle(code) {
  const [action, value] = code.split(':');
  const i = Number(value);
  if (Object.hasOwn(screens, action)) {
    if (action === 'agenda') {
      day = 1;
      mine = false;
    }
    if (action === 'avisos') unreadOnly = false;
    go(action, action === page);
    return;
  }
  switch (action) {
    case 'close':
      closeModal();
      return;
    case 'role':
      role = i;
      day = 1;
      mine = false;
      unreadOnly = false;
      if (page === 'login') break;
      go('inicio', true);
      toast('Visão de ' + current().role.toLowerCase());
      return;
    case 'openDay':
      day = i;
      mine = false;
      go('agenda');
      return;
    case 'shifts':
      day = 1;
      mine = true;
      go('agenda');
      return;
    case 'filter':
      mine = !!i;
      break;
    case 'day':
      day = i;
      break;
    case 'unread':
      unreadOnly = !!i;
      break;
    case 'read':
      person().read = new Set(notices.keys());
      toast('Avisos marcados como lidos');
      break;
    case 'confirm':
    case 'cancel':
      person().confirmed = action === 'confirm';
      toast(person().confirmed ? 'Presença confirmada na prévia' : 'Confirmação desfeita');
      closeModal();
      return;
    case 'resetAll':
      people = profiles.map(blank);
      role = 0;
      day = 1;
      mine = false;
      unreadOnly = false;
      go('inicio', true);
      toast('Demonstração reiniciada');
      return;
    default: {
      const replace = sheet.open;
      show(code);
      if (modal) record(replace);
      return;
    }
  }
  draw();
  record(true);
  root.querySelector('[data-action="' + code + '"]')?.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const command = e.target.closest('[data-action]');
  if (command) handle(command.dataset.action);
  else if (e.target === sheet) closeModal();
});
sheet.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeModal();
});
window.addEventListener('popstate', (e) => {
  const s = e.state;
  if (!s || !Object.hasOwn(screens, s.page)) return;
  const same = page === s.page;
  page = s.page;
  day = s.day;
  mine = s.mine;
  unreadOnly = s.unreadOnly;
  if (sheet.open && same && !s.modal) {
    dismiss();
    return;
  }
  if (sheet.open) sheet.close();
  modal = '';
  draw(true);
  window.scrollTo(0, 0);
  if (s.modal && s.role === role) show(s.modal);
});
draw();
record(true);
