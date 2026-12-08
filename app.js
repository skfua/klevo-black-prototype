/* Black Invest — wallet prototype. Screens mirror the Figma page «Кошелёк — Klevo». */

const $ = (s, r = document) => r.querySelector(s);
const ic = n => `<i class="ms">${n}</i>`;
const fmt = (n, d = 2) => {
  const [a, b] = Math.abs(n).toFixed(d).split('.');
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? '.' + b : '');
};
const usd = (n, d = 2) => fmt(n, d) + ' $';

/* ---------- State ---------- */
const COIN = {
  BTC: { name: 'Bitcoin', t: 'BTC', icon: 'currency_bitcoin', amt: 1.2 },
  ETH: { name: 'Ethereum', t: 'ETH', icon: 'diamond', amt: 4 },
  USDT: { name: 'Tether', t: 'USDT', icon: 'toll', amt: 10000 },
};
const RATE = { BTC: 51000, ETH: 2500, USDT: 0.95 }; // credit per 1 coin, illustrative
const STEP = { BTC: 0.01, ETH: 0.01, USDT: 100 };
const PRICE = { BTC: 60000, ETH: 3000, USDT: 1 }; // illustrative
const ADDR = 'bc1q9h7g…m2k47x9a';
const ZERO = { cardOwn: 0, account: 0, bank: false, limit: 0, used: 0, due: 0, coll: {}, coins: [], rich: false, wallet: {}, pays: [], pay: 'acc' };
const PRESET = {
  signup: ZERO, nokyc: ZERO, review: ZERO, noassets: ZERO,
  full: { cardOwn: 1200, account: 5400, bank: true, limit: 55750, used: 5000, due: 5000, coll: { BTC: 1, USDT: 5000 }, coins: [COIN.BTC, COIN.ETH, COIN.USDT], rich: true, wallet: { BTC: ADDR }, pays: [['30 Nov', 'Paid', 4200], ['31 Oct', 'Paid', 3100]], pay: 'acc' },
};
const S = { stage: 'nokyc', ...ZERO, amt: '', dir: 'c2a', ecom: true, shown: 0, tab: 'wallet', pick: 0, cur: 'BTC', order: ['USDT', 'BTC', 'ETH'] };
const avail = () => S.limit - S.used;
const total = () => S.cardOwn + S.account + avail();
const noKyc = () => S.stage === 'nokyc' || S.stage === 'review' || S.stage === 'signup';
const freeOf = c => +(c.amt - (S.coll[c.t] || 0)).toFixed(4);
const coinAmt = c => fmt(c.amt, c.amt % 1 ? 1 : 0) + ' ' + c.t;
const cfmt = (v, t) => (v >= 100 ? fmt(Math.round(v), 0) : +v.toFixed(2)) + ' ' + t;
const limOf = coll => Math.round(Object.entries(coll).reduce((a, [t, v]) => a + v * RATE[t], 0));
const curCoin = () => S.coins.find(c => c.t === S.cur) || COIN[S.cur];
const pickLim = () => limOf({ ...S.coll, [S.cur]: S.pick });
const own = () => S.cardOwn + S.account;
const curBtc = () => S.coins.find(c => c.t === 'BTC') || { ...COIN.BTC, amt: 0 };

/* ---------- Scheme (static) + state switch ---------- */
let LANG = 'ru';
try { LANG = localStorage.getItem('kb-lang') || 'ru'; } catch (e) {}
const B = (ru, en) => ({ ru, en });
const tr = x => (x && typeof x === 'object' && 'ru' in x ? x[LANG] : x);
const UI = {
  k1: B('01 · Прототип', '01 · Prototype'),
  lead1: B('Кошелёк, чёрная металлическая карта и кредит под залог крипты. В прототипе кошелёк и кредит — всё нажимается.', 'A wallet, a black metal card and a credit line backed by crypto. The prototype covers the wallet and credit — everything is clickable.'),
  stateLbl: B('Состояние', 'State'),
  hint: B('Меняется и само — по ходу прототипа.', 'It also changes by itself as you go through the prototype.'),
  open: B('Открыть прототип', 'Open the prototype'),
  k3: B('03 · Блок-схема', '03 · Flowchart'),
  h3: B('Все ветки с экранами', 'Every branch with screens'),
  lead3: B('Что видит человек на каждом шаге и куда он попадает, если условие не выполнено.', 'What the user sees at each step and where they land when a condition is not met.'),
  fit: B('Вписать', 'Fit'),
  full: B('На весь экран', 'Full screen'),
  tabR: B('Регистрация', 'Sign-up'),
  tabW: B('Кошелёк', 'Wallet'),
  tabC: B('Кредит', 'Credit'),
  close: B('Закрыть', 'Close'),
  bhint: B('Тяни, чтобы двигаться · ⌘/Ctrl + колесо или щипок — масштаб', 'Drag to move · ⌘/Ctrl + wheel or pinch to zoom'),
  bopen: B('Открыть схему', 'Open the flowchart'),
  k4: B('02 · ТЗ', '02 · Spec'),
  h4: B('Коротко: как всё устроено', 'In short: how it all works'),
};
const STATES = [['signup', B('Регистрация', 'Sign-up')], ['nokyc', B('Без KYC', 'No KYC')], ['review', B('KYC на рассмотрении', 'KYC in review')], ['noassets', B('KYC пройден', 'KYC passed')], ['full', B('Кредит открыт', 'Credit open')]];

/* ---------- Spec (short, plain language) ---------- */
const SPEC = [
  [B('Регистрация', 'Sign-up'), [
    B('Только по приглашениям. У нас есть список email, которым она открыта.', 'By invitation only. We keep a list of emails that are allowed in.'),
    B('Человек вводит email — мы проверяем список.', 'The user enters an email — we check the list.'),
    B('Есть в списке — регистрируем: код из письма, аккаунт личный или корпоративный.', 'On the list — we sign them up: code from the email, personal or corporate account.'),
    B('Нет в списке — экран «Регистрация по инвайтам. Хотите инвайт — свяжитесь с нами». Кнопка «Связаться» открывает приложение «Почта».', 'Not on the list — a screen “Sign-up is by invitation. Want an invite — contact us”. The “Contact” button opens the Mail app.')]],
  [B('KYC', 'KYC'), [
    B('Сразу после регистрации предлагаем пройти KYC: без него кошелёк закрыт.', 'Right after sign-up we offer KYC: the wallet is locked without it.'),
    B('Можно пропустить — попадаешь в кошелёк с закрытыми функциями.', 'It can be skipped — you land in the wallet with functions locked.'),
    B('Прошёл — функции всё ещё закрыты, пока KYC на рассмотрении.', 'Done — functions stay locked while KYC is in review.'),
    B('KYC одобрен — полный доступ: карта, карточный счёт и текущий счёт.', 'KYC approved — full access: the card, the card account and the current account.')]],
  [B('Кошелёк', 'Wallet'), [
    B('Общий баланс = карта + текущий счёт + кредит.', 'Total balance = card + current account + credit.'),
    B('Крипта — отдельно.', 'Crypto is shown separately.'),
    B('Крипта либо свободна, и её можно вывести, либо лежит в залоге под кредит.', 'Crypto is either free and can be withdrawn, or locked as collateral for the credit.'),
    B('Из залога вывести можно после погашения кредита.', 'Collateral can be withdrawn after the credit is repaid.')]],
  [B('Пополнение и вывод', 'Top-up and withdrawal'), [
    B('Фиат — с личного счёта в австралийском банке. Сначала проверяем, что счёт твой: отправляем небольшую сумму, ты вводишь её в приложении.', 'Fiat — from a personal account at an Australian bank. First we check the account is yours: we send a small amount and you enter it in the app.'),
    B('Вывести фиат можно только на этот же счёт.', 'Fiat can be withdrawn only to that same account.'),
    B('Крипта — через Bybit Pay или прямым переводом.', 'Crypto — via Bybit Pay or a direct transfer.'),
    B('К каждой монете привязан один кошелёк: пополнять и выводить можно только с него и на него.', 'Each coin has one linked wallet: top-ups and withdrawals go only from it and to it.'),
    B('Кошелёк можно привязать заново — например, если старый скомпрометирован.', 'The wallet can be re-linked — for example, if the old one is compromised.')]],
  [B('Кредитный лимит', 'Credit limit'), [
    B('Чтобы получить лимит, надо внести крипту.', 'To get a limit you need to deposit crypto.'),
    B('После первого пополнения сами предлагаем положить её в залог. По умолчанию — всю, с максимальным лимитом. Сразу показываем, сколько кредита это даёт.', 'After the first deposit we offer to put it in as collateral. By default — all of it, with the maximum limit. We show right away how much credit it gives.'),
    B('Согласился — крипта блокируется, лимит появляется на карточном счёте.', 'Accepted — the crypto is locked and the limit appears on the card account.'),
    B('Отказался — крипта просто лежит в кошельке. Её можно только вывести на тот адрес, с которого она пришла.', 'Declined — the crypto just sits in the wallet. It can only be withdrawn to the address it came from.'),
    B('Изменить лимит — значит изменить залог: выбираешь монету и сколько её в залоге. Больше залога — больше лимит. Меньше — часть крипты разблокируется.', 'Changing the limit means changing the collateral: pick a coin and how much of it is locked. More collateral — a higher limit. Less — part of the crypto is unlocked.'),
    B('Пополнил другой монетой, когда кредит уже есть, — предлагаем добавить её в залог.', 'Deposited another coin while the credit is open — we offer to add it to the collateral.')]],
  [B('Погашение', 'Repayment'), [
    B('Своими деньгами или криптой, которая не в залоге.', 'With your own money or with crypto that is not in collateral.'),
    B('Просрочил платёж — в следующем месяце сумма больше, по условиям договора.', 'Missed a payment — next month the amount is higher, as the agreement says.')]],
  [B('Закрытие кредита', 'Closing the credit'), [
    B('Сначала надо погасить все платежи.', 'All payments have to be repaid first.'),
    B('Потом вся крипта выходит из залога — одной кнопкой.', 'Then all crypto is released from collateral — with one button.')]],
];
function renderSpec() {
  $('#spec').innerHTML = SPEC.map(([t, items], i) => `<li><span class="st-num">${i + 1}</span><div class="st-title">${tr(t)}</div>
    <ul>${items.map(x => `<li>${tr(x)}</li>`).join('')}</ul></li>`).join('');
}
function renderSwitch() {
  $('#switch').innerHTML = STATES.map(([id, t]) => `<button data-stage="${id}" class="${id === S.stage ? 'on' : ''}">${tr(t)}</button>`).join('');
}
function setStage(id) {
  S.stage = id;
  Object.assign(S, PRESET[id]); S.coins = S.coins.map(c => ({ ...c })); S.coll = { ...S.coll }; S.wallet = { ...S.wallet }; S.pays = S.pays.map(p => [...p]);
  renderSwitch();
}

/* ---------- Screens ---------- */
const topbar = (title, icon = 'arrow_back') =>
  `<div class="topbar"><button class="ib" data-act="back">${ic(icon)}</button><h2>${title}</h2></div>`;
const row = ({ lead, plain, h, s, val, trail, act, over, m = true, attr = '' }) => {
  const tag = act ? 'button' : 'div';
  return `<${tag} class="row" ${act ? `data-act="${act}"` : ''} ${attr}>
    ${lead ? `<span class="lead ${plain ? 'plain' : ''}">${ic(lead)}</span>` : ''}
    <span class="txt">${over ? `<span class="over">${over}</span>` : ''}<span class="h ${m ? 'm' : ''}">${h}</span>${s ? `<span class="s">${s}</span>` : ''}</span>
    ${val ? `<span class="val">${val}</span>` : ''}${trail || ''}</${tag}>`;
};
const chev = ic('chevron_right');
const keys = () => {
  const L = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'];
  let h = '';
  for (let i = 1; i <= 9; i++) h += `<button class="key" data-key="${i}">${i}${L[i - 1] ? `<small>${L[i - 1]}</small>` : ''}</button>`;
  return `<div class="keys">${h}<button class="key" data-key=".">.</button><button class="key" data-key="0">0</button><button class="key ghost" data-key="del">${ic('backspace')}</button></div>`;
};
const amtText = () => (S.amt === '' ? '0.00' : (() => {
  const [a, b] = S.amt.split('.');
  return fmt(+a || 0, 0) + (b !== undefined ? '.' + b : '');
})()) + ' $';
const amtNum = () => parseFloat(S.amt) || 0;
const tabbar = on => `<nav class="tabbar"><button class="tab ${on === 'wallet' ? 'on' : ''}" data-tab="wallet">${ic('wallet')}Wallet</button><button class="tab ${on === 'credit' ? 'on' : ''}" data-tab="credit">${ic('database')}Credit</button></nav>`;
const repayBanner = () => `<div class="banner"><div class="txt"><b>${usd(S.due, 0)} due by ${S.dueBy || '31 Dec'}</b><span>Credit repayment</span></div><button class="btn fill sm" data-go="repay">Repay</button></div>`;
const sheet = (title, body) => `<div class="sheet-body"><div class="sheet-head"><h2>${title}</h2><button class="ib" data-act="back">${ic('close')}</button></div>${body}</div>`;
const slider = (min, max, step) => `<input class="slider" type="range" min="${min}" max="${max}" step="${step}" value="${S.pick}" style="--p:${max > min ? (S.pick - min) / (max - min) * 100 : 100}%">`;

const SCREENS = {
  home() {
    const st = S.stage;
    const banner = st === 'nokyc'
      ? `<div class="banner"><div class="txt"><b>Verify your identity</b><span>Required to use your wallet</span></div><button class="btn fill sm" data-act="verify">Verify</button></div>`
      : st === 'review'
        ? `<div class="banner"><div class="txt"><b>Verification in review</b><span>Your documents are being checked</span></div></div><button class="demo" data-act="approve">${ic('bolt')}Demo · KYC approved</button>`
        : S.due ? repayBanner() : '';
    const tiles = noKyc()
      ? `<button class="tile" data-act="lockedTile"><span class="mini mc"></span>${ic('lock').replace('ms', 'ms lk')}<span><span class="lbl">Card</span><span class="after">After verification</span></span></button>
         <button class="tile" data-act="lockedTile"><span class="mini">${ic('account_balance')}</span>${ic('lock').replace('ms', 'ms lk')}<span><span class="lbl">Account</span><span class="after">After verification</span></span></button>`
      : `<button class="tile" data-go="card"><span class="mini mc"></span><span><span class="lbl">Card</span><span class="amt">${usd(S.cardOwn + avail())}</span></span></button>
         <button class="tile" data-go="aud"><span class="mini">${ic('account_balance')}</span><span><span class="lbl">Account</span><span class="amt">${usd(S.account)}</span></span></button>`;
    const assets = S.coins.length
      ? S.coins.map(c => row({ lead: c.icon, h: c.name, s: S.coll[c.t] > 0 ? cfmt(S.coll[c.t], c.t) + ' locked' : c.t, val: coinAmt(c), act: c.t === 'BTC' ? 'go:btc' : '', m: false })).join('')
      : `<div class="empty"><b>No assets yet</b><span>Top up to add your first asset</span></div>`;
    const txs = S.rich
      ? row({ lead: 'call_received', h: 'Deposit', s: '12 Dec, 14:33', val: '+1 600.00 $', act: 'go:tx', m: false }) +
        row({ lead: 'shopping_bag', h: 'Farfetch', s: '11 Dec, 20:05', val: '−2 600.00 $', m: false }) +
        row({ lead: 'shopping_cart', h: 'Amazon', s: '10 Dec, 09:12', val: '−2 400.00 $', m: false })
      : `<div class="empty"><b>No transactions yet</b><span>Payments and top-ups will appear here</span></div>`;
    return `<div class="scroll">
      <div class="home-head"><span class="avatar">A</span><button id="to-map">Close</button><button class="ib" data-act="noop">${ic('info')}</button></div>
      <div class="bal"><div class="lbl">Total Balance</div><div class="big" id="total">${usd(S.shown)}</div>
        <div class="sub">Own ${usd(own(), 0)} &nbsp;•&nbsp; Credit ${usd(avail(), 0)}</div></div>
      <div class="actions">
        <button class="act" data-act="topup"><i>${ic('add')}</i>Top up</button>
        <button class="act" data-act="withdraw"><i>${ic('call_made')}</i>Withdraw</button>
        <button class="act" data-act="swap"><i>${ic('swap_horiz')}</i>Swap</button>
      </div>
      <div class="home-body">${banner}<div class="tiles">${tiles}</div>
        <div class="card"><h3>My Assets</h3>${assets}</div>
        <div class="card"><h3>Transactions</h3>${txs}</div>
        ${S.bank ? `<div class="card"><h3>Linked bank</h3>${row({ lead: 'account_balance', h: 'Bank name', s: '252-000', m: false })}</div>` : ''}
      </div></div>${tabbar('wallet')}`;
  },

  /* ----- Sign-up ----- */
  welcome() {
    return `<div class="scroll"><div class="home-head"><span></span><button id="to-map">Close</button><span></span></div>
      <div class="pad"><div class="wcard"></div>
        <div><div class="lbl">Klevo Black</div><h2 class="hl">Wallet, Metal Card And Credit</h2></div>
        <p class="para">A wallet, a black metal card and a credit line backed by your crypto.</p></div>
      <div class="grow"></div><div class="bottom"><div class="two"><button class="btn tonal" data-act="noop">Log in</button><button class="btn fill" data-go="acctype">Sign up</button></div></div></div>`;
  },
  acctype() {
    return topbar('') + `<div class="scroll"><div class="pad"><h2 class="hl">Choose account type</h2><div class="card">
      ${row({ lead: 'person', plain: 1, h: 'Personal', s: 'For yourself', trail: chev, act: 'accType', attr: 'data-biz=""' })}
      ${row({ lead: 'business_center', plain: 1, h: 'Business', s: 'For your company', trail: chev, act: 'accType', attr: 'data-biz="1"' })}
    </div></div></div>`;
  },
  email() {
    return topbar('') + `<div class="scroll"><div class="pad"><h2 class="hl">Enter your email</h2>
      <label class="field"><span>Email</span><input inputmode="email" value="email@email.com"></label>
      <button class="demo" data-go="notinv">${ic('bolt')}Demo · email is not on the invite list</button></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-go="code">Continue</button></div></div>`;
  },
  notinv() {
    return topbar('') + `<div class="scroll"><div class="pad"><h2 class="hl">Sign-up is by invitation</h2>
      <p class="para">This email is not on the invite list. If you would like an invite, contact us.</p></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-act="contact">Contact us</button></div></div>`;
  },
  code() {
    return topbar('') + `<div class="scroll"><div class="pad"><h2 class="hl">Enter the code</h2>
      <p class="para">We sent a code to email@email.com</p>
      <label class="field"><span>6-digit code</span><input inputmode="numeric" value="123456"></label>
      <button class="btn text sm" data-act="noop">Send code again (00:50)</button></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-go="terms">Continue</button></div></div>`;
  },
  terms() {
    return topbar('') + `<div class="scroll"><div class="pad"><h2 class="hl">Terms and conditions</h2>
      <p class="para">Agreement text goes here. To be provided by legal.</p></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-go="kycoffer">Accept</button></div></div>`;
  },
  kycoffer() {
    return topbar('') + `<div class="scroll"><div class="pad"><h2 class="hl">Verify your identity</h2>
      <p class="para">You need to pass verification to use your wallet. It takes a few minutes.</p></div>
      <div class="grow"></div><div class="bottom" style="display:grid;gap:8px"><button class="btn fill block" data-act="offerVerify">Verify</button><button class="btn text block" data-act="offerSkip">Skip</button></div></div>`;
  },

  /* ----- Credit ----- */
  credit() {
    const has = S.limit > 0;
    const steps = [['Choose a coin', 'Crypto you put in as collateral'], ['Enter the amount', 'We show the credit limit you get'], ['Spend with the card', 'Repay by the due date']];
    const inC = S.coins.filter(c => S.coll[c.t] > 0);
    const coll = inC.length
      ? inC.map(c => row({ lead: c.icon, h: c.name, s: 'Locked', val: cfmt(S.coll[c.t], c.t), m: false })).join('')
      : `<div class="empty"><b>No collateral yet</b><span>Crypto you pledge will appear here</span></div>`;
    return `<div class="scroll">
      <div class="home-head"><button id="to-map">Close</button><span></span><button class="ib" data-go="info">${ic('info')}</button></div>
      <div class="center"><div class="lbl">Credit limit • AUD</div><div class="big">${usd(S.limit)}</div>
        <div class="sub">${has ? `Used ${usd(S.used, 0)} &nbsp;•&nbsp; Available ${usd(avail(), 0)}` : 'Add crypto as collateral to get a credit limit'}</div></div>
      <div class="pad" style="padding-top:24px;padding-bottom:120px">
        ${has ? `<div class="two"><button class="btn tonal sm" data-act="changeOpen">Change limit</button><button class="btn tonal sm" data-act="closeCredit">Close credit</button></div>`
              : `<button class="btn fill sm block" data-act="getLimit">Get credit limit</button>`}
        ${has && S.due ? repayBanner() : ''}
        ${has ? '' : `<div class="card steps"><h3>How to get credit</h3>${steps.map((s, i) => `<div class="step"><i></i><div><small>Step ${i + 1}</small><b>${s[0]}</b><span>${s[1]}</span></div></div>`).join('')}</div>`}
        <div class="card"><h3>Collateral</h3>${coll}</div>
        ${has ? `<div class="card"><h3>Payments</h3>${S.pays.length ? S.pays.map(p => row({ h: p[0], s: p[1] === 'Missed' ? '<span class="miss">Missed</span>' : p[1], val: usd(p[2], 0), m: false })).join('') : `<div class="empty"><b>No payments yet</b><span>Your repayments will appear here</span></div>`}</div>` : ''}
      </div></div>${tabbar('credit')}`;
  },
  cadd() {
    return topbar('Add asset', 'close') + `<div class="scroll"><div class="pad"><div class="card">
      ${row({ lead: 'currency_bitcoin', plain: 1, h: 'Bitcoin', s: 'BTC', trail: chev, act: 'go:method' })}
      ${row({ lead: 'toll', plain: 1, h: 'Tether', s: 'USDT', trail: chev, act: 'noop' })}
    </div></div></div>`;
  },
  pick() {
    const has = S.limit > 0, r = c => row({ lead: c.icon, plain: 1, h: c.name, s: c.t, trail: chev, act: 'pickCoin', attr: `data-t="${c.t}"` });
    const inC = S.coins.filter(c => S.coll[c.t] > 0), rest = S.coins.filter(c => !(S.coll[c.t] > 0));
    return topbar(has ? 'Change limit' : 'Add collateral', 'close') + `<div class="scroll"><div class="pad">
      ${has ? `<p class="note">Change how much of a coin is in your collateral, or add a new coin.</p>
        <div class="card"><h3>In collateral</h3>${inC.map(r).join('')}</div>
        ${rest.length ? `<div class="card"><h3>Add a coin</h3>${rest.map(r).join('')}</div>` : ''}`
      : `<div class="card">${S.coins.map(r).join('')}</div>`}
    </div></div>`;
  },
  collat() {
    const has = S.limit > 0, c = curCoin(), t = c.t, st = STEP[t];
    const other = limOf({ ...S.coll, [t]: 0 }), min = Math.max(0, Math.ceil((S.used - other) / RATE[t] / st) * st);
    const lv = (a, cls, v) => `<div class="row lv"><span class="h">${a}</span><span class="v ${cls}">${v}</span></div>`;
    return sheet(has ? 'Change limit' : 'Add collateral', `
      <div class="center"><div class="lbl">Collateral • ${t}</div><div class="big pick-amt">${cfmt(S.pick, t)}</div></div>
      <div class="pad" style="padding:20px 16px 0">${slider(+min.toFixed(2), c.amt, st)}
        <div class="card">${has ? lv('Credit from ' + t, 'cr-coin', usd(Math.round(S.pick * RATE[t]), 0)) + lv('Total credit limit', 'cr-tot', usd(pickLim(), 0)) : lv('Credit limit', 'cr-tot', usd(pickLim()))}</div></div>
      <div class="grow"></div><div class="bottom" style="padding:0 16px 24px">
        ${has ? `<button class="btn fill block" data-act="acceptLimit">Confirm</button>` : `<button class="btn fill block" data-go="agreement">Next</button>`}</div>`);
  },
  kyc() {
    const steps = [['Personal details', 'Name, date of birth, address'], ['Identity document', 'Passport or driver licence'], ['Selfie', 'To match your document']];
    return sheet('Verify identity', `<div class="pad" style="padding:0 16px">
      <p class="note">Verification takes a few minutes. We check your documents after you submit them.</p>
      <div class="card steps">${steps.map((s, i) => `<div class="step"><i></i><div><small>Step ${i + 1}</small><b>${s[0]}</b><span>${s[1]}</span></div></div>`).join('')}</div>
      <p class="note">Placeholder — KYC screens are not designed yet.</p></div>
      <div class="grow"></div><div class="bottom" style="padding:0 16px 24px"><button class="btn fill block" data-act="kycSubmit">Submit documents</button></div>`);
  },
  agreement() {
    return sheet('Credit agreement', `<div class="pad" style="padding:0 16px"><p class="note">Agreement text goes here. To be provided by legal.</p></div>
      <div class="grow"></div><div class="bottom" style="padding:0 16px 24px"><p class="note">By accepting, you agree to the terms of the credit agreement.</p>
        <button class="btn fill block" data-act="acceptLimit">Accept</button></div>`);
  },
  repay() {
    return sheet('Repay', `
      <div class="center"><div class="lbl">Repayment • AUD</div><div class="big amount">${usd(S.due)}</div><div class="sub">Due by 31 Dec</div></div>
      <div class="pad" style="padding:20px 16px 0;gap:8px">
        <div class="card">${S.pay === 'acc' ? row({ lead: 'account_balance', plain: 1, h: 'Current account', s: 'Pay from', trail: chev, act: 'go:payfrom' }) : row({ lead: COIN[S.pay].icon, plain: 1, h: COIN[S.pay].name, s: 'Pay from', trail: chev, act: 'go:payfrom' })}</div>
        <div class="card">${row({ lead: 'history', plain: 1, h: 'Auto-repayment', s: 'On 31 Dec, from your collateral', trail: chev, act: 'go:auto' })}</div></div>
      <div class="grow"></div><div class="bottom" style="padding:0 16px 24px"><button class="btn fill block" data-act="repayGo">Repay</button></div>`);
  },
  payfrom() {
    const free = S.coins.filter(c => freeOf(c) > 0);
    return topbar('Pay from', 'close') + `<div class="scroll"><div class="pad">
      <p class="note">Repay with your own money or with crypto that is not in collateral.</p>
      <div class="card"><h3>Your money</h3>${row({ lead: 'account_balance', plain: 1, h: 'Current account', s: 'AUD', val: usd(S.account), act: 'payPick', attr: 'data-t="acc"', m: false })}</div>
      ${free.length ? `<div class="card"><h3>Crypto not in collateral</h3>${free.map(c => row({ lead: c.icon, plain: 1, h: c.name, s: c.t, val: cfmt(freeOf(c), c.t), act: 'payPick', attr: `data-t="${c.t}"`, m: false })).join('')}</div>` : ''}
    </div></div>`;
  },
  auto() {
    const ord = ['first', 'second', 'third'], list = S.order.filter(t => S.coll[t] > 0).map(t => S.coins.find(c => c.t === t)).filter(Boolean);
    return sheet('Auto-repayment', `<div class="pad" style="padding:0 16px">
      <p class="note">If you don't repay by the last day of the month, the amount is taken from your collateral automatically, in this order.</p>
      <div class="card">${list.map((c, i) => row({ lead: c.icon, plain: 1, h: c.name, s: 'Charged ' + ord[i], trail: `<button class="ib" data-act="orderUp" data-t="${c.t}">${ic('drag_handle')}</button>` })).join('')}</div>
      <p class="note">Drag to change the order.</p></div>
      <div class="grow"></div><div class="bottom" style="padding:0 16px 24px"><button class="btn fill block" data-act="back">Save</button></div>`);
  },
  info() {
    const lv = (a, b) => `<div class="row lv"><span class="h m">${a}</span><span class="s">${b}</span></div>`;
    return sheet('How credit works', `<div class="pad" style="padding:0 16px">
      <p class="note">You pay interest only on the credit you have used. Repay by the last day of each month — yourself, or we take it from your collateral.</p>
      <div class="card"><h3>Interest</h3>${lv('Rate', '12% per year')}${lv('Charged on', 'Used credit, daily')}${lv('Added to repayment', 'Monthly')}</div>
      <div class="card"><h3>Repayment</h3>${lv('Due date', 'Last day of the month')}${lv('If not repaid', 'Taken from collateral')}</div>
      <div class="card">${row({ h: 'How we calculate your limit', trail: chev, act: 'go:calc' })}</div></div>`);
  },
  calc() {
    const lv = (i, a, b) => `<div class="row lv"><span class="lead plain">${ic(i)}</span><span class="txt"><span class="h m">${a}</span></span><span class="s">${b}</span></div>`;
    return sheet('Your credit limit', `<div class="pad" style="padding:0 16px">
      <p class="note">Your limit is a share of the value of your crypto. The more volatile the coin, the lower the share.</p>
      <div class="card"><h3>Credit limit, % of collateral value</h3>${lv('currency_bitcoin', 'Bitcoin', '85%')}${lv('toll', 'Tether', '95%')}</div>
      <p class="note">Example: 100 000 $ in Bitcoin gives a limit of 85 000 $.</p></div>`);
  },

  card() {
    return topbar('Card') + `<div class="scroll">
      <div class="center"><div class="lbl">Card balance • AUD</div><div class="big">${usd(S.cardOwn + avail())}</div>
        <div class="sub">Own ${usd(S.cardOwn, 0)} &nbsp;•&nbsp; Credit ${usd(avail(), 0)}</div></div>
      <div class="pad" style="padding-top:20px"><div class="persp"><div class="plastic"><img src="assets/klevo-logo.png" alt="Klevo"><span class="cr">Credit</span><span class="num">4441 5543 9864 9152</span><span class="mcl"></span></div></div>
      <div class="card">
        ${row({ lead: 'add_card', plain: 1, h: 'Activate physical card', s: 'If you received card already', trail: chev, act: 'noop' })}
        ${row({ lead: 'local_shipping', plain: 1, h: 'Order physical card', s: 'For increase cashback and offline purchases', trail: chev, act: 'noop' })}
        ${row({ lead: 'history', plain: 1, h: 'Transactions', s: 'View all spendings', trail: chev, act: 'noop' })}
        ${row({ lead: 'shopping_basket', plain: 1, h: 'Ecom', s: 'Enabled for online shopping', trail: `<span class="switch ${S.ecom ? '' : 'offs'}"></span>`, act: 'ecom' })}
        ${row({ lead: 'assignment', plain: 1, h: 'View terms and conditions', s: 'Document signed during the card issuing', trail: chev, act: 'noop' })}
        ${row({ lead: 'ac_unit', plain: 1, h: 'Freeze the card', s: 'If card is compromised', trail: chev, act: 'noop' })}
      </div></div></div>`;
  },

  btc() {
    return topbar('Bitcoin') + `<div class="scroll"><div class="pad">
      <div><div class="hero-ic">${ic('currency_bitcoin')}</div>
        <div class="center" style="padding-top:20px"><div class="lbl">Bitcoin • BTC</div><div class="big">${cfmt(curBtc().amt, 'BTC')}</div><div class="sub">≈ ${usd(curBtc().amt * PRICE.BTC)}</div></div></div>
      <div class="two"><button class="btn fill sm" data-go="method">Add</button><button class="btn tonal sm" data-act="wdCrypto">Withdraw</button></div>
      <div class="card"><h3>Collateral</h3>
        ${row({ over: 'Locked as collateral', h: cfmt(S.coll.BTC || 0, 'BTC') })}${row({ over: 'Available to withdraw', h: cfmt(freeOf(curBtc()), 'BTC') })}</div>
    </div></div>`;
  },

  aud() {
    return topbar('Australian dollar') + `<div class="scroll"><div class="pad">
      <div><div class="hero-ic">${ic('attach_money')}</div>
        <div class="center" style="padding-top:20px"><div class="lbl">Australian dollar • AUD</div><div class="big">${usd(own())}</div></div></div>
      <div class="two"><button class="btn fill sm" data-act="audFlow">Top up</button><button class="btn tonal sm" data-act="swap">Swap</button></div>
      <div class="card"><h3>Accounts</h3>
        ${row({ lead: 'credit_card', h: 'Card account', s: '•••• 9152', val: usd(S.cardOwn) })}
        ${row({ lead: 'account_balance', h: 'Current account', s: '252-000 • 123456789', val: usd(S.account) })}</div>
    </div></div>`;
  },

  tx() {
    return topbar('Transaction', 'close') + `<div class="scroll">
      <div class="center"><div class="lbl">Deposit • 12 Dec, 14:33</div><div class="big">+1 600.00 $</div></div>
      <div class="pad" style="padding-top:24px"><div class="card">
        ${row({ over: 'To account', h: 'Current account • AUD' })}${row({ over: 'Balance', h: '1 600.00 $' })}</div></div>
      <div class="grow"></div><div class="bottom"><button class="btn out block" data-act="noop">Show receipt</button></div></div>`;
  },

  add() {
    const a = noKyc() ? 'needKyc' : null;
    return topbar('Add asset', 'close') + `<div class="scroll"><div class="pad"><div class="card">
      ${row({ lead: 'attach_money', plain: 1, h: 'Australian dollar', s: 'AUD • Bank transfer', trail: chev, act: a || 'audFlow' })}
      ${row({ lead: 'currency_bitcoin', plain: 1, h: 'Bitcoin', s: 'BTC', trail: chev, act: a || 'go:method' })}
      ${row({ lead: 'toll', plain: 1, h: 'Tether', s: 'USDT', trail: chev, act: a || 'noop' })}
    </div></div></div>`;
  },

  method() {
    return topbar('Add Bitcoin') + `<div class="scroll"><div class="pad"><div class="hero-ic">${ic('currency_bitcoin')}</div>
      <div class="card"><h3>Method</h3>
        ${row({ lead: 'call_received', plain: 1, h: 'From your wallet', s: 'Send to your deposit address', trail: chev, act: 'fromWallet' })}
        ${row({ lead: 'account_balance_wallet', plain: 1, h: 'Bybit Pay', s: 'Pay from your Bybit account', trail: chev, act: 'go:bybit' })}
      </div></div></div>`;
  },

  address() {
    return topbar('Add Bitcoin') + `<div class="scroll"><div class="pad">
      <div class="qr"><img src="assets/qr.png" alt="QR"></div>
      <p class="note">Send Bitcoin to this address. You can top up only from your linked wallet.</p>
      <div class="card">${row({ over: 'Coin', h: 'Bitcoin • BTC' })}${row({ over: 'Network', h: 'Bitcoin' })}
        ${row({ over: 'Address', h: 'bc1qxy2kgdyg…kkfjhx0wlh', trail: ic('content_copy'), act: 'noop' })}</div>
      <div class="card"><h3>Your wallet</h3>${row({ lead: 'currency_bitcoin', plain: 1, h: S.wallet.BTC || ADDR, s: 'Linked • Change', trail: chev, act: 'go:relink' })}</div>
      <button class="demo" data-act="receiveBtc">${ic('bolt')}Demo · receive 1.2 BTC</button>
    </div></div>`;
  },

  link() {
    return topbar('Add Bitcoin') + `<div class="scroll"><div class="pad"><div class="hero-ic">${ic('currency_bitcoin')}</div>
      <p class="para">Tell us the wallet address you will send Bitcoin from. You can top up and withdraw Bitcoin only with this wallet.</p>
      <label class="field"><span>Wallet address</span><input value="${ADDR}"></label></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-act="linkDone">Continue</button></div></div>`;
  },
  relink() {
    return topbar('Change wallet') + `<div class="scroll"><div class="pad"><div class="hero-ic">${ic('currency_bitcoin')}</div>
      <p class="para">Enter the new wallet address for Bitcoin. After that you can top up and withdraw Bitcoin only with the new wallet.</p>
      <label class="field"><span>New wallet address</span><input value="bc1qa7d2…u8n3q4fz"></label></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-act="relinkDone">Save</button></div></div>`;
  },
  bybit() {
    return topbar('Add Bitcoin') + `<div class="scroll">
      <div class="center"><div class="lbl">Amount • BTC</div><div class="big">0.5 BTC</div></div>
      <div class="pad" style="padding-top:24px"><div class="card"><h3>Pay with</h3>${row({ lead: 'account_balance_wallet', h: 'Bybit Pay', s: 'Your Bybit account' })}</div></div>
      <div class="grow"></div><div class="bottom"><p class="note">You will confirm the payment in the Bybit app.</p>
        <button class="btn fill block" data-go="bybit2">Continue</button></div></div>`;
  },
  bybit2() {
    return topbar('Add Bitcoin') + `<div class="scroll"><div class="pad">
      <div class="qr"><img src="assets/qr.png" alt="QR"></div>
      <p class="note">Scan the code in the Bybit app or open Bybit on this phone.</p>
      <div class="card">${row({ over: 'Coin', h: 'Bitcoin • BTC' })}${row({ over: 'Amount', h: '0.5 BTC' })}${row({ over: 'Valid for', h: '14:59' })}</div>
      <button class="btn fill block" data-act="noop">Open Bybit</button>
      <button class="demo" data-act="receiveBtc" data-amt="0.5">${ic('bolt')}Demo · payment confirmed</button>
    </div></div>`;
  },
  wdc() {
    const c = curBtc(), free = freeOf(c), a = Math.min(0.5, free);
    return topbar('Withdraw Bitcoin') + `<div class="scroll">
      <div class="center"><div class="lbl">Amount • BTC</div><div class="big">${cfmt(a, 'BTC')}</div></div>
      <div class="pad" style="padding-top:24px;gap:8px">
        <div class="card"><h3>From</h3>${row({ lead: 'currency_bitcoin', h: 'Bitcoin', s: 'Available to withdraw', val: cfmt(free, 'BTC') })}</div>
        <div class="card"><h3>To</h3>${row({ lead: 'currency_bitcoin', h: 'Your wallet', s: 'Linked • ' + (S.wallet.BTC || ADDR) })}</div></div>
      <div class="grow"></div><div class="bottom"><p class="note">You can withdraw only crypto that is not in collateral, and only to your linked wallet.</p>
        <button class="btn fill block" data-act="wdcConfirm">Withdraw</button></div></div>`;
  },

  bank1() {
    return topbar('Top up') + `<div class="scroll"><div class="pad"><div class="hero-ic">${ic('account_balance')}</div>
      <p class="para">Tell us which Australian bank account you will send money from. You can top up only from this account. You can change it later.</p>
      <div class="fields"><label class="field"><span>BSB</span><input inputmode="numeric" value="062-000"></label>
      <label class="field"><span>Account number</span><input inputmode="numeric" value="1234 5678"></label></div></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-go="bank2">Continue</button></div></div>`;
  },
  bank2() {
    return topbar('Top up') + `<div class="scroll"><div class="pad"><div class="hero-ic">${ic('account_balance')}</div>
      <p class="para">We sent a random amount of up to 3 $ to your bank account. Enter the amount you received.</p>
      <label class="field"><span>Amount received</span><input inputmode="decimal" value="2.37 $"></label></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-go="bank3">Verify</button></div></div>`;
  },
  bank3() {
    return topbar('Top up') + `<div class="scroll"><div class="pad"><div class="hero-ic">${ic('attach_money')}</div>
      <p class="para">Your current account is open and becomes active in 24 hours. We will email you the amount to transfer from your bank account. Once the sender name matches, the account is fully working.</p>
      <div class="card"><h3>Your account</h3>
        ${row({ over: 'BSB code', h: '252-000', trail: ic('content_copy'), act: 'noop' })}
        ${row({ over: 'Account number', h: '123456789', trail: ic('content_copy'), act: 'noop' })}</div></div>
      <div class="grow"></div><div class="bottom"><button class="btn fill block" data-act="bankDone">Done</button></div></div>`;
  },
  topup() {
    return topbar('Top up') + `<div class="scroll"><div class="pad"><div class="hero-ic">${ic('attach_money')}</div>
      <p class="para">Send a bank transfer from your linked bank account to these details. The money goes to your current account.</p>
      <div class="card"><h3>Account details</h3>
        ${row({ over: 'BSB code', h: '252-000', trail: ic('content_copy'), act: 'noop' })}
        ${row({ over: 'Account number', h: '123456789', trail: ic('content_copy'), act: 'noop' })}
        ${row({ over: 'Account name', h: 'John Smith', trail: ic('content_copy'), act: 'noop' })}</div>
      <div class="card"><h3>Bank account</h3>${row({ lead: 'account_balance', plain: 1, h: '•••• 5678', s: 'Linked • Change', trail: chev, act: 'noop' })}</div>
      ${noKyc() ? '' : `<button class="demo" data-act="receiveAud">${ic('bolt')}Demo · receive 1 000 $</button>`}
    </div></div>`;
  },

  withdraw() {
    const av = noKyc() ? 'Available after verification' : 'Available ' + usd(S.account);
    return `<div class="sheet-body"><div class="sheet-head"><h2>Withdraw</h2><button class="ib" data-act="back">${ic('close')}</button></div>
      <div class="center"><div class="lbl">Amount • AUD</div><div class="big amount ${S.amt ? '' : 'zero'}">${amtText()}</div><div class="sub" style="font-size:14px">${av}</div></div>
      <div class="grow"></div><div class="bottom" style="padding:0 16px 44px"><button class="btn fill block" data-act="wdNext">Next</button></div>${keys()}</div>`;
  },
  wd2() {
    return `<div class="topbar"><button class="ib" data-act="wdBack">${ic('arrow_back')}</button><h2>Withdraw</h2></div><div class="scroll">
      <div class="center"><div class="lbl">Amount • AUD</div><div class="big">${usd(amtNum())}</div></div>
      <div class="pad" style="padding-top:24px;gap:8px">
        <div class="card"><h3>From</h3>${row({ lead: 'account_balance', h: 'Current account', s: '252-000 • 123456789', val: usd(S.account) })}</div>
        <div class="card"><h3>To</h3>${row({ lead: 'credit_card', h: 'Bank account', s: 'Linked • •••• 5678' })}</div></div>
      <div class="grow"></div><div class="bottom"><p class="note">You can withdraw only your own AUD, and only to your linked bank account.</p>
        <button class="btn fill block" data-act="wdConfirm">Withdraw</button></div></div>`;
  },

  swap() {
    const from = S.dir === 'c2a' ? S.cardOwn : S.account;
    const av = noKyc() ? 'Available after verification' : 'Available: ' + usd(from);
    const c = `<span class="mini xs mc"></span>Card`, a = `<span class="mini xs">${ic('account_balance')}</span>Account`;
    const off = own() > 0 && !amtNum();
    return topbar('Swap') + `<div class="scroll">
      <div class="center"><div class="lbl">Amount • AUD</div><div class="big amount ${S.amt ? '' : 'zero'}">${amtText()}</div></div>
      <div class="pad" style="padding-top:24px">
        <div class="maxwrap"><button class="btn tonal sm" data-act="max">Max ${usd(from, 0)}</button></div>
        <div class="dir"><div><div class="line"><span class="side">${S.dir === 'c2a' ? c : a}</span>${ic('arrow_forward')}<span class="side">${S.dir === 'c2a' ? a : c}</span></div>
          <div class="av">${av}</div></div><button class="ib" data-act="flip" aria-label="Swap direction">${ic('swap_horiz')}</button></div>
      </div><div class="grow"></div>
      <div class="bottom" style="padding-bottom:16px"><button class="btn fill block ${off ? 'off' : ''}" id="swap-btn" data-act="swapGo">Swap</button></div>${keys()}</div>`;
  },
};
const KIND = { tx: 'modal', add: 'modal', cadd: 'modal', withdraw: 'sheet', pick: 'modal', collat: 'sheet', kyc: 'sheet', agreement: 'sheet', repay: 'sheet', payfrom: 'modal', auto: 'sheet', info: 'sheet', calc: 'sheet' };

/* ---------- Navigation ---------- */
const stack = [];
const stackEl = $('#stack'), overlay = $('#overlay');

function build(name) {
  const el = document.createElement('section');
  el.className = 'screen ' + (KIND[name] || '');
  el.dataset.name = name;
  el.innerHTML = SCREENS[name]();
  return el;
}
function go(name, anim = 'in-push') {
  const prev = stack[stack.length - 1];
  const el = build(name);
  if (anim) el.classList.add(anim);
  stackEl.appendChild(el);
  if (prev && !KIND[name]) prev.el.classList.add('under');
  stack.push({ name, el });
  el.addEventListener('animationend', () => el.classList.remove('in-push', 'in-fade'), { once: true });
}
function back() {
  if (stack.length < 2) return;
  const top = stack.pop();
  stack[stack.length - 1].el.classList.remove('under');
  top.el.classList.add('out-push');
  setTimeout(() => top.el.remove(), 400);
}
function reset(names = [S.stage === 'signup' ? 'welcome' : S.tab === 'credit' ? 'credit' : 'home']) {
  const old = [...stackEl.children];
  S.shown = total();
  stack.length = 0;
  names.forEach((n, i) => go(n, i === names.length - 1 ? 'in-fade' : ''));
  stack.slice(0, -1).forEach(s => s.el.classList.add('under'));
  setTimeout(() => old.forEach(e => e.remove()), 60);
}
function refresh() { // re-render top screen in place
  const top = stack[stack.length - 1];
  top.el.innerHTML = SCREENS[top.name]();
}
/* ---------- Overlays ---------- */
const dialogHTML = (title, text, ok, single) => `<div class="scrim"></div><div class="dialog"><h3>${title}</h3><p>${text}</p>
    <div class="two">${single ? '' : '<button class="btn out" data-dlg="no">Not now</button>'}<button class="btn fill" data-dlg="ok">${ok}</button></div></div>`;
function dialog({ title, text, ok, onOk, single }) {
  overlay.innerHTML = `<div class="dlg">${dialogHTML(title, text, ok, single)}</div>`;
  overlay._ok = onOk;
}
function closeDialog(then) {
  const d = $('.dlg', overlay); if (!d) return then && then();
  d.classList.add('closing');
  setTimeout(() => { d.remove(); then && then(); }, 220);
}
function snack(text) {
  const el = document.createElement('div');
  el.className = 'snack'; el.textContent = text; overlay.appendChild(el);
  setTimeout(() => { el.classList.add('bye'); setTimeout(() => el.remove(), 300); }, 3200);
}
const kycDialog = (text = 'Pass verification to top up, withdraw and swap.') => S.stage === 'review'
  ? dialog({ title: 'Verification In Review', text: 'Your documents are being checked.', ok: 'OK', single: true })
  : dialog({ title: 'Verify Your Identity', text, ok: 'Verify', onOk: ACT.verify });

/* ---------- Actions ---------- */
const ACT = {
  noop() {},
  back,
  topup() { go('add'); },
  withdraw() { S.amt = ''; go('withdraw'); },
  swap() { S.amt = ''; S.dir = 'c2a'; go('swap'); },
  lockedTile() { kycDialog('Your card and account open after verification.'); },
  needKyc() { kycDialog(); },
  verify() { go('kyc'); },                                 // placeholder: KYC screens are not designed yet
  kycSubmit() { setStage('review'); reset(); setTimeout(() => snack('Documents submitted'), 500); },
  approve() { setStage('noassets'); reset(); },
  audFlow() { go(S.bank ? 'topup' : 'bank1'); },
  bankDone() { S.bank = true; reset(); },
  ecom() { S.ecom = !S.ecom; $('.switch').classList.toggle('offs', !S.ecom); $('.switch').parentElement.querySelector('.s').textContent = S.ecom ? 'Enabled for online shopping' : 'Disabled for online shopping'; },
  receiveBtc(el) {
    const a = +(el && el.dataset && el.dataset.amt) || 1.2, has = S.limit > 0;
    const c = S.coins.find(c => c.t === 'BTC'); if (c) c.amt = +(c.amt + a).toFixed(4); else S.coins.push({ ...COIN.BTC, amt: a });
    if (!S.wallet.BTC) S.wallet.BTC = ADDR;
    reset();
    setTimeout(() => dialog({ title: `You Received ${a} BTC`, text: has ? 'Add it to your collateral to raise your credit limit?' : 'Put it in as collateral to get a credit limit?',
      ok: has ? 'Add to collateral' : 'Get credit limit', onOk() { S.cur = 'BTC'; S.pick = curBtc().amt; go('collat'); } }), 600);
  },
  accType(el) { S.biz = !!el.dataset.biz; go('email'); },
  contact() { snack('Opens your email app'); },
  offerVerify() { setStage('nokyc'); reset(); setTimeout(() => go('kyc'), 350); },
  offerSkip() { setStage('nokyc'); reset(); },
  fromWallet() { go(S.wallet.BTC ? 'address' : 'link'); },
  linkDone() { S.wallet.BTC = $('input', stack.at(-1).el).value || ADDR; back(); setTimeout(() => go('address'), 200); },
  relinkDone() { S.wallet.BTC = $('input', stack.at(-1).el).value || ADDR; back(); setTimeout(() => { refresh(); snack('Wallet changed'); }, 420); },
  wdCrypto() { if (freeOf(curBtc()) <= 0) return dialog({ title: 'Nothing To Withdraw', text: 'All your Bitcoin is in collateral. Lower your credit limit to unlock it.', ok: 'OK', single: true }); go('wdc'); },
  wdcConfirm() { const c = curBtc(), a = Math.min(0.5, freeOf(c)); c.amt = +(c.amt - a).toFixed(4); reset(); setTimeout(() => snack(`${cfmt(a, 'BTC')} sent to your wallet`), 500); },
  payPick(el) { S.pay = el.dataset.t; back(); setTimeout(refresh, 420); },
  getLimit() {
    if (noKyc()) return kycDialog('Pass verification to get a credit limit.');
    go(S.coins.length ? 'pick' : 'cadd');
  },
  pickCoin(el) { S.cur = el.dataset.t; const c = curCoin(); S.pick = S.coll[c.t] > 0 ? S.coll[c.t] : c.amt; go('collat'); },
  acceptLimit() {
    if (S.pick > 0) S.coll[S.cur] = S.pick; else delete S.coll[S.cur];
    S.limit = limOf(S.coll); S.tab = 'credit'; if (S.limit > 0 && S.stage !== 'full') { S.stage = 'full'; renderSwitch(); } reset();
  },
  changeOpen() { go('pick'); },
  closeCredit() {
    if (S.used > 0) return dialog({ title: 'Repay To Close Credit', text: `You have used ${usd(S.used, 0)}. Repay it in full to close your credit.`, ok: 'Repay', onOk() { go('repay'); } });
    dialog({ title: 'Close Credit?', text: 'Your credit limit will be closed and your crypto unlocked.', ok: 'Close credit', onOk() { S.coll = {}; S.limit = 0; S.used = 0; S.due = 0; reset(); setTimeout(() => snack('Credit closed'), 500); } });
  },
  repayGo() {
    if (S.pay === 'acc') { if (S.account < S.due) return shake(); S.account -= S.due; }
    else { const c = S.coins.find(c => c.t === S.pay), need = S.due / PRICE[S.pay]; if (!c || freeOf(c) < need) return shake(); c.amt = +(c.amt - need).toFixed(4); }
    S.pays.unshift(['31 Dec', 'Paid', S.due]); S.used -= S.due; S.due = 0; S.pay = 'acc'; reset();
  },
  orderUp(t) { const i = S.order.indexOf(t.dataset.t); if (i > 0) { S.order.splice(i, 1); S.order.splice(i - 1, 0, t.dataset.t); refresh(); } },
  receiveAud() { S.account += 1000; reset(); setTimeout(() => snack('You received 1 000.00 $'), 500); },
  wdNext() {
    if (noKyc()) return kycDialog();
    if (!S.account) return dialog({ title: 'Nothing To Withdraw Yet', text: 'Top up AUD first. You can withdraw only your own AUD.', ok: 'Top up', onOk() { back(); setTimeout(() => go('add'), 320); } });
    if (!amtNum() || amtNum() > S.account) return shake();
    back(); setTimeout(() => go('wd2'), 120);
  },
  wdBack() { back(); setTimeout(() => go('withdraw'), 200); },
  wdConfirm() { const a = amtNum(); S.account -= a; reset(); setTimeout(() => snack(`${usd(a)} sent to your bank account`), 500); },
  max() { const from = S.dir === 'c2a' ? S.cardOwn : S.account; S.amt = from ? String(from) : ''; paintAmount(); },
  flip() {
    S.dir = S.dir === 'c2a' ? 'a2c' : 'c2a'; S.amt = '';
    const top = stack.at(-1).el, btn = $('.dir .ib', top), sides = top.querySelectorAll('.dir .side');
    btn.classList.toggle('spun');
    const dx = (sides[1].getBoundingClientRect().left - sides[0].getBoundingClientRect().left) / (top.getBoundingClientRect().width / top.offsetWidth);
    sides[0].style.transform = `translateX(${dx}px)`; sides[1].style.transform = `translateX(${-dx}px)`;
    setTimeout(() => { const spun = btn.classList.contains('spun'); refresh(); if (spun) { const b = $('.dir .ib', top); b.style.transition = 'none'; b.classList.add('spun'); } }, 340);
  },
  swapGo() {
    if (noKyc()) return kycDialog();
    if (!own()) return dialog({ title: 'Nothing To Swap Yet', text: 'Top up AUD to move money between your card and account.', ok: 'Top up', onOk() { back(); setTimeout(() => go('add'), 320); } });
    const a = amtNum(), from = S.dir === 'c2a' ? S.cardOwn : S.account;
    if (!a || a > from) return shake();
    if (S.dir === 'c2a') { S.cardOwn -= a; S.account += a; } else { S.account -= a; S.cardOwn += a; }
    S.shown = total(); reset(['home', 'aud']);
  },
};

function shake() { const el = $('.amount', stack.at(-1).el); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function paintAmount() {
  const top = stack.at(-1).el, el = $('.amount', top); if (!el) return;
  el.textContent = amtText(); el.classList.toggle('zero', !S.amt);
  const b = $('#swap-btn', top); if (b && own() > 0) b.classList.toggle('off', !amtNum());
}
function key(k) {
  let a = S.amt;
  if (k === 'del') a = a.slice(0, -1);
  else if (k === '.') { if (!a.includes('.')) a = (a || '0') + '.'; }
  else {
    const [i, d] = a.split('.');
    if (d !== undefined ? d.length >= 2 : i.length >= 7) return;
    a = a === '0' ? k : a + k;
  }
  S.amt = a; paintAmount();
}

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-stage],[data-go],[data-act],[data-key],[data-dlg],[data-open],[data-board],[data-btab],[data-lang],[data-tab],#to-map');
  if (!t) return;
  if (t.id === 'to-map') return void (document.body.dataset.view = 'page');
  if (t.hasAttribute('data-open')) return void (document.body.dataset.view = 'app');
  if (t.dataset.board) return boardCmd(t.dataset.board);
  if (t.dataset.btab) { BTAB = t.dataset.btab; buildBoard(); V.y = isFull() ? 64 : 0; paint(); return; }
  if (t.dataset.lang) return setLang(t.dataset.lang);
  if (t.dataset.tab) { if (t.dataset.tab !== S.tab) { S.tab = t.dataset.tab; reset(); } return; }
  if (t.dataset.stage) { overlay.innerHTML = ''; setStage(t.dataset.stage); return reset(); }
  if (t.dataset.dlg) return closeDialog(t.dataset.dlg === 'ok' ? overlay._ok : null);
  if (t.dataset.key) return key(t.dataset.key);
  if (t.dataset.go) return go(t.dataset.go);
  const a = t.dataset.act;
  if (a.startsWith('go:')) return go(a.slice(3));
  ACT[a] && ACT[a](t);
});
document.addEventListener('input', e => {
  const sl = e.target.closest('.slider'); if (!sl) return;
  S.pick = +sl.value; sl.style.setProperty('--p', (+sl.max > +sl.min ? (S.pick - sl.min) / (sl.max - sl.min) * 100 : 100) + '%');
  const top = stack.at(-1).el, has = S.limit > 0, q = (s, v) => { const el = $(s, top); if (el) el.textContent = v; };
  q('.pick-amt', cfmt(S.pick, S.cur)); q('.cr-coin', usd(Math.round(S.pick * RATE[S.cur]), 0)); q('.cr-tot', usd(pickLim(), has ? 0 : 2));
});

function fit() { document.documentElement.style.setProperty('--scale', Math.min(1, (innerHeight - 80) / 876)); }
addEventListener('resize', fit); fit();

/* ---------- Flow board: every branch with live screens ---------- */
const STATUS = `<div class="status"><span>9:41</span><i class="st-icons"><b></b><b></b><b></b><b></b><u></u></i></div>`;
function snap(name, stage, extra, over = '') { // render a screen in a given state without touching the live prototype
  const keep = { ...S };
  Object.assign(S, PRESET[stage], { stage, amt: '', dir: 'c2a' }, extra || {}); S.shown = total();
  const html = `<div class="thumb"><div class="thumb-in">${STATUS}<section class="screen ${KIND[name] || ''}">${SCREENS[name]()}</section>${over ? `<div class="ov">${over}</div>` : ''}</div></div>`;
  Object.assign(S, keep);
  return html;
}
const KYCD = dialogHTML('Verify Your Identity', 'Pass verification to top up, withdraw and swap.', 'Verify');
const CW = 300, RH = 560, SIZE = { screen: [197, 426], dec: [200, 112], note: [200, 72], title: [0, 0] };
const KY = B('KYC пройден?', 'KYC passed?'), OWN = B('Есть свои AUD?', 'Any own AUD?'), SOON = B('экраны позже', 'screens later');
const DK = B('Диалог: нужен KYC', 'Dialog: KYC needed'), VK = 'Verify → KYC', TA = 'Top up → Add asset', NTF = B('Уведомление', 'Notification');
const ONE = { coins: [COIN.BTC], coll: {}, cur: 'BTC', pick: 1.2, limit: 0, used: 0, due: 0, rich: false, cardOwn: 0, account: 0 };
const NODES = [
  // wallet states
  { id: 'T0', t: 'title', c: 0, r: 0, text: B('Состояния', 'States'), sub: B('Три состояния главной и что переводит из одного в другое', 'Three states of the home screen and what moves the user between them') },
  { id: 'reg', t: 'note', c: 1, r: 0, text: B('Регистрация по email', 'Sign-up by email'), sub: B('по инвайтам, см. вкладку «Регистрация»', 'by invitation, see the Sign-up tab') },
  { id: 'h1', t: 'screen', c: 2, r: 0, cap: B('Главная · KYC не пройден', 'Home · no KYC'), html: () => snap('home', 'nokyc') },
  { id: 'sub', t: 'note', c: 3, r: 0, text: B('KYC отправлен', 'KYC submitted'), sub: SOON, soon: 1 },
  { id: 'hr', t: 'screen', c: 4, r: 0, cap: B('Главная · KYC на рассмотрении', 'Home · KYC in review'), html: () => snap('home', 'review') },
  { id: 'kyc', t: 'note', c: 5, r: 0, text: B('KYC одобрен', 'KYC approved'), sub: B('открываются карта и счета', 'the card and accounts open') },
  { id: 'h2', t: 'screen', c: 6, r: 0, cap: B('Главная · ассетов нет', 'Home · no assets'), html: () => snap('home', 'noassets') },
  { id: 'first', t: 'note', c: 7, r: 0, text: B('Первая крипта и лимит', 'First crypto and limit'), sub: B('монета → сумма → соглашение, см. Credit', 'coin → amount → agreement, see Credit') },
  { id: 'h3', t: 'screen', c: 8, r: 0, cap: B('Главная · кредит открыт', 'Home · credit open'), html: () => snap('home', 'full') },
  // top up
  { id: 'T1', t: 'title', c: 0, r: 1, text: 'Top up', sub: B('Крипта или AUD. Первый AUD — через привязку банка', 'Crypto or AUD. The first AUD goes through bank linking') },
  { id: 'add', t: 'screen', c: 1, r: 1, cap: 'Add asset', html: () => snap('add', 'noassets') },
  { id: 'd1', t: 'dec', c: 2, r: 1, text: KY },
  { id: 'v1', t: 'screen', c: 2, r: 2, cap: DK, sub: VK, html: () => snap('add', 'nokyc', null, KYCD) },
  { id: 'd2', t: 'dec', c: 3, r: 1, text: B('Что пополняем?', 'Crypto or AUD?') },
  { id: 'met', t: 'screen', c: 4, r: 1, cap: B('Способ', 'Method'), html: () => snap('method', 'noassets') },
  { id: 'lnk', t: 'screen', c: 5, r: 1, cap: B('Привязка кошелька', 'Link your wallet'), sub: B('только при первом пополнении монеты', 'only on the first top-up of a coin'), html: () => snap('link', 'noassets') },
  { id: 'adr', t: 'screen', c: 6, r: 1, cap: B('Адрес и QR', 'Address and QR'), sub: B('только с привязанного кошелька', 'from the linked wallet only'), html: () => snap('address', 'noassets', { wallet: { BTC: ADDR } }) },
  { id: 'n1', t: 'note', c: 7, r: 1, text: B('Крипта пришла', 'Crypto received') },
  { id: 'rcv', t: 'screen', c: 8, r: 1, cap: B('Предлагаем положить в залог', 'We offer to put it in collateral'), sub: B('Not now — крипта просто лежит', 'Not now — the crypto just sits'), html: () => snap('home', 'noassets', { coins: [COIN.BTC] }, dialogHTML('You Received 1.2 BTC', 'Put it in as collateral to get a credit limit?', 'Get credit limit')) },
  { id: 'rcv2', t: 'screen', c: 9, r: 1, cap: B('То же, если кредит уже открыт', 'Same when the credit is open'), html: () => snap('home', 'full', null, dialogHTML('You Received 1.2 BTC', 'Add it to your collateral to raise your credit limit?', 'Add to collateral')) },
  { id: 'by1', t: 'screen', c: 4, r: 2, cap: B('Bybit Pay · сумма', 'Bybit Pay · amount'), html: () => snap('bybit', 'noassets') },
  { id: 'by2', t: 'screen', c: 5, r: 2, cap: B('Bybit Pay · оплата', 'Bybit Pay · payment'), html: () => snap('bybit2', 'noassets') },
  { id: 'by3', t: 'note', c: 6, r: 2, text: B('Оплата подтверждена', 'Payment confirmed'), sub: B('→ крипта пришла', '→ crypto received') },
  { id: 'd4', t: 'dec', c: 3, r: 3, text: B('Банк привязан?', 'Bank linked?') },
  { id: 'tu', t: 'screen', c: 7, r: 3, cap: B('Реквизиты для перевода', 'Transfer details'), html: () => snap('topup', 'noassets', { bank: true }) },
  { id: 'b1', t: 'screen', c: 4, r: 4, cap: B('1 · Привязка банка', '1 · Link bank account'), html: () => snap('bank1', 'noassets') },
  { id: 'b2', t: 'screen', c: 5, r: 4, cap: B('2 · Проверка счёта', '2 · Verify the account'), html: () => snap('bank2', 'noassets') },
  { id: 'b3', t: 'screen', c: 6, r: 4, cap: B('3 · Счёт открыт', '3 · Account opened'), html: () => snap('bank3', 'noassets') },
  { id: 'n2', t: 'note', c: 8, r: 3, text: B('AUD пришли', 'AUD received') },
  { id: 'ha', t: 'screen', c: 9, r: 3, cap: NTF, html: () => snap('home', 'full', { account: 1400 }, '<div class="snack">You received 1 000.00 $</div>') },
  // withdraw
  { id: 'T2', t: 'title', c: 0, r: 5, text: 'Withdraw', sub: B('Только свои AUD и только на привязанный банк', 'Own AUD only, and only to the linked bank') },
  { id: 'w1', t: 'screen', c: 1, r: 5, cap: B('1 · Сумма', '1 · Amount'), html: () => snap('withdraw', 'full', { amt: '400' }) },
  { id: 'd5', t: 'dec', c: 2, r: 5, text: KY },
  { id: 'v2', t: 'screen', c: 2, r: 6, cap: DK, sub: VK, html: () => snap('withdraw', 'nokyc', null, KYCD) },
  { id: 'd6', t: 'dec', c: 3, r: 5, text: OWN },
  { id: 'nw', t: 'screen', c: 3, r: 6, cap: B('Диалог: выводить нечего', 'Dialog: nothing to withdraw'), sub: TA, html: () => snap('withdraw', 'noassets', null, dialogHTML('Nothing To Withdraw Yet', 'Top up AUD first. You can withdraw only your own AUD.', 'Top up')) },
  { id: 'w2', t: 'screen', c: 4, r: 5, cap: B('2 · Подтверждение', '2 · Confirmation'), html: () => snap('wd2', 'full', { amt: '400' }) },
  { id: 'ws', t: 'screen', c: 5, r: 5, cap: NTF, html: () => snap('home', 'full', { account: 0 }, '<div class="snack">400.00 $ sent to your bank account</div>') },
  // swap
  { id: 'T3', t: 'title', c: 0, r: 7, text: 'Swap', sub: B('Между картой и счётом, направление меняется кнопкой', 'Between card and account, a button flips the direction') },
  { id: 's1', t: 'screen', c: 1, r: 7, cap: B('Swap · пусто', 'Swap · empty'), html: () => snap('swap', 'full') },
  { id: 'd7', t: 'dec', c: 2, r: 7, text: KY },
  { id: 'v3', t: 'screen', c: 2, r: 8, cap: DK, sub: VK, html: () => snap('swap', 'nokyc', null, KYCD) },
  { id: 'd8', t: 'dec', c: 3, r: 7, text: OWN },
  { id: 'ns', t: 'screen', c: 3, r: 8, cap: B('Диалог: менять нечего', 'Dialog: nothing to swap'), sub: TA, html: () => snap('swap', 'noassets', null, dialogHTML('Nothing To Swap Yet', 'Top up AUD to move money between your card and account.', 'Top up')) },
  { id: 's2', t: 'screen', c: 4, r: 7, cap: B('Сумма введена, направление изменено', 'Amount entered, direction flipped'), html: () => snap('swap', 'full', { amt: '400', dir: 'a2c' }) },
  { id: 's3', t: 'screen', c: 5, r: 7, cap: 'Australian dollar', sub: B('балансы обновились', 'balances updated'), html: () => snap('aud', 'full', { cardOwn: 1600, account: 0 }) },
  // crypto: withdraw and linked wallet
  { id: 'T8', t: 'title', c: 0, r: 9, tab: 'wallet', text: B('Крипта: вывод и кошелёк', 'Crypto: withdrawal and wallet'), sub: B('Только свободная крипта и только на привязанный кошелёк', 'Free crypto only, and only to the linked wallet') },
  { id: 'q1', t: 'screen', c: 1, r: 9, tab: 'wallet', cap: 'Bitcoin', html: () => snap('btc', 'full') },
  { id: 'q2', t: 'screen', c: 2, r: 9, tab: 'wallet', cap: B('Вывод крипты', 'Withdraw crypto'), html: () => snap('wdc', 'full') },
  { id: 'q3', t: 'note', c: 3, r: 9, tab: 'wallet', text: B('Отправлено', 'Sent'), sub: B('на привязанный кошелёк', 'to the linked wallet') },
  { id: 'q4', t: 'screen', c: 5, r: 9, tab: 'wallet', cap: B('Адрес · Linked • Change', 'Address · Linked • Change'), html: () => snap('address', 'full') },
  { id: 'q5', t: 'screen', c: 6, r: 9, tab: 'wallet', cap: B('Смена кошелька', 'Change wallet'), html: () => snap('relink', 'full') },
  // sign-up
  { id: 'R0', t: 'title', c: 0, r: 0, tab: 'reg', text: B('Регистрация', 'Sign-up'), sub: B('Только по инвайтам: email должен быть в списке', 'By invitation only: the email must be on the list') },
  { id: 'r1', t: 'screen', c: 1, r: 0, tab: 'reg', cap: 'Welcome', html: () => snap('welcome', 'signup') },
  { id: 'r2', t: 'screen', c: 2, r: 0, tab: 'reg', cap: B('Тип аккаунта', 'Account type'), html: () => snap('acctype', 'signup') },
  { id: 'r3', t: 'screen', c: 3, r: 0, tab: 'reg', cap: 'Email', html: () => snap('email', 'signup') },
  { id: 'rd1', t: 'dec', c: 4, r: 0, tab: 'reg', text: B('Email в списке?', 'Email on the list?') },
  { id: 'rn', t: 'screen', c: 4, r: 1, tab: 'reg', cap: B('Нет инвайта', 'No invite'), sub: B('Contact us → письмо', 'Contact us → email'), html: () => snap('notinv', 'signup') },
  { id: 'r4', t: 'screen', c: 5, r: 0, tab: 'reg', cap: B('Код из письма', 'Code from the email'), html: () => snap('code', 'signup') },
  { id: 'r5', t: 'screen', c: 6, r: 0, tab: 'reg', cap: B('Соглашение', 'Terms'), html: () => snap('terms', 'signup') },
  { id: 'r6', t: 'screen', c: 7, r: 0, tab: 'reg', cap: B('Предложение KYC', 'KYC offer'), html: () => snap('kycoffer', 'signup') },
  { id: 'r7', t: 'note', c: 8, r: 0, tab: 'reg', text: B('Verify → KYC', 'Verify → KYC'), sub: B('Skip → кошелёк с закрытыми функциями', 'Skip → wallet with locked functions') },
  // credit: getting a limit
  { id: 'T4', t: 'title', c: 0, r: 9, text: 'Credit', sub: B('Получение лимита: монета → сумма залога → соглашение', 'Getting a limit: coin → collateral amount → agreement') },
  { id: 'c0', t: 'screen', c: 1, r: 9, cap: B('Состояние 0', 'State 0'), html: () => snap('credit', 'noassets', { tab: 'credit' }) },
  { id: 'd9', t: 'dec', c: 2, r: 9, text: KY },
  { id: 'ck', t: 'screen', c: 2, r: 10, cap: DK, sub: VK, html: () => snap('credit', 'nokyc', { tab: 'credit' }, dialogHTML('Verify Your Identity', 'Pass verification to get a credit limit.', 'Verify')) },
  { id: 'dc', t: 'dec', c: 3, r: 9, text: B('Крипта есть?', 'Any crypto?') },
  { id: 'ca', t: 'screen', c: 3, r: 10, cap: B('Пополнение: только крипта', 'Top-up: crypto only'), html: () => snap('cadd', 'noassets') },
  { id: 'cad', t: 'screen', c: 4, r: 10, cap: B('Адрес и QR', 'Address and QR'), html: () => snap('address', 'noassets') },
  { id: 'cn', t: 'note', c: 5, r: 10, text: B('Крипта пришла', 'Crypto received'), sub: B('предлагаем положить её в залог', 'we offer to put it in collateral') },
  { id: 'cp', t: 'screen', c: 4, r: 9, cap: B('Выбор монеты', 'Pick a coin'), html: () => snap('pick', 'full', ONE) },
  { id: 'co', t: 'screen', c: 5, r: 9, cap: B('Сколько положить в залог', 'How much to put in'), html: () => snap('collat', 'full', ONE) },
  { id: 'cg', t: 'screen', c: 6, r: 9, cap: 'Credit agreement', html: () => snap('agreement', 'full', ONE) },
  { id: 'cc', t: 'screen', c: 7, r: 9, cap: B('Кредит открыт', 'Credit is open'), html: () => snap('credit', 'full', { ...ONE, coll: { BTC: 1.2 }, limit: 61200, tab: 'credit' }) },
  // credit: with a limit
  { id: 'T5', t: 'title', c: 0, r: 11, text: B('Credit · лимит есть', 'Credit · with a limit'), sub: B('Изменение лимита, погашение, условия', 'Changing the limit, repayment, terms') },
  { id: 'k1', t: 'screen', c: 1, r: 11, cap: B('Лимит и использовано', 'Limit and used'), html: () => snap('credit', 'full', { tab: 'credit' }) },
  { id: 'k2', t: 'screen', c: 2, r: 11, cap: B('Change limit · монета', 'Change limit · coin'), html: () => snap('pick', 'full') },
  { id: 'k2b', t: 'screen', c: 3, r: 11, cap: B('Change limit · слайдер', 'Change limit · slider'), sub: B('вправо — добавить, влево — забрать', 'right adds, left takes back'), html: () => snap('collat', 'full', { cur: 'BTC', pick: 0.8 }) },
  { id: 'k3', t: 'screen', c: 5, r: 11, cap: 'Repay', html: () => snap('repay', 'full') },
  { id: 'k4', t: 'screen', c: 6, r: 11, cap: B('Порядок авто-погашения', 'Auto-repayment order'), html: () => snap('auto', 'full') },
  { id: 'km', t: 'screen', c: 1, r: 12, cap: B('После пропущенного платежа', 'After a missed payment'), sub: B('с 1-го числа — новая сумма, пропуск виден в Payments', 'from the 1st — a new amount, the miss shows in Payments'), html: () => snap('credit', 'full', { tab: 'credit', due: 5250, dueBy: '31 Jan', pays: [['31 Dec', 'Missed', 5000], ['30 Nov', 'Paid', 4200]] }) },
  { id: 'kp', t: 'screen', c: 5, r: 12, cap: 'Pay from', sub: B('свои деньги или крипта не в залоге', 'own money or crypto not in collateral'), html: () => snap('payfrom', 'full') },
  { id: 'T6', t: 'title', c: 0, r: 13, text: B('Credit · закрытие', 'Credit · closing'), sub: B('Close credit: с долгом и без', 'Close credit: with and without debt') },
  { id: 'x1', t: 'screen', c: 1, r: 13, cap: 'Close credit', html: () => snap('credit', 'full', { tab: 'credit' }) },
  { id: 'dx', t: 'dec', c: 2, r: 13, text: B('Долг есть?', 'Any debt?') },
  { id: 'x2', t: 'screen', c: 3, r: 13, cap: B('Долга нет → подтверждение', 'No debt → confirmation'), html: () => snap('credit', 'full', { tab: 'credit', used: 0, due: 0 }, dialogHTML('Close Credit?', 'Your credit limit will be closed and your crypto unlocked.', 'Close credit')) },
  { id: 'x3', t: 'screen', c: 4, r: 13, cap: B('Кредит закрыт', 'Credit closed'), html: () => snap('credit', 'full', { tab: 'credit', coll: {}, limit: 0, used: 0, due: 0 }) },
  { id: 'x4', t: 'screen', c: 2, r: 14, cap: B('Долг есть → погасить', 'Debt → repay first'), html: () => snap('credit', 'full', { tab: 'credit' }, dialogHTML('Repay To Close Credit', 'You have used 5 000 $. Repay it in full to close your credit.', 'Repay')) },
  { id: 'x5', t: 'screen', c: 3, r: 14, cap: 'Repay', html: () => snap('repay', 'full') },
  { id: 'k5', t: 'screen', c: 8, r: 11, cap: 'How credit works', html: () => snap('info', 'full') },
  { id: 'k6', t: 'screen', c: 9, r: 11, cap: B('Как считаем лимит', 'How the limit is calculated'), html: () => snap('calc', 'full') },
];

// [from, to, label, fromSide, toSide]
const Y = B('да', 'yes'), N = B('нет', 'no'), CR = B('крипта', 'crypto');
const EDGES = [
  ['reg', 'h1'], ['h1', 'sub'], ['sub', 'hr'], ['hr', 'kyc'], ['kyc', 'h2'], ['h2', 'first'], ['first', 'h3'],
  ['add', 'd1'], ['d1', 'v1', N, 'b', 't'], ['d1', 'd2', Y], ['d2', 'met', CR], ['met', 'lnk'], ['lnk', 'adr'], ['adr', 'n1'], ['n1', 'rcv'], ['met', 'by1', 'Bybit Pay', 'b', 't'], ['by1', 'by2'], ['by2', 'by3'],
  ['q1', 'q2'], ['q2', 'q3'], ['q4', 'q5'],
  ['r1', 'r2'], ['r2', 'r3'], ['r3', 'rd1'], ['rd1', 'rn', N, 'b', 't'], ['rd1', 'r4', Y], ['r4', 'r5'], ['r5', 'r6'], ['r6', 'r7'],
  ['d2', 'd4', 'AUD', 'b', 't'], ['d4', 'tu', Y], ['d4', 'b1', N, 'b', 'l'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'tu', '', 'r', 'b'], ['tu', 'n2'], ['n2', 'ha'],
  ['w1', 'd5'], ['d5', 'v2', N, 'b', 't'], ['d5', 'd6', Y], ['d6', 'nw', N, 'b', 't'], ['d6', 'w2', Y], ['w2', 'ws'],
  ['s1', 'd7'], ['d7', 'v3', N, 'b', 't'], ['d7', 'd8', Y], ['d8', 'ns', N, 'b', 't'], ['d8', 's2', Y], ['s2', 's3'],
  ['c0', 'd9'], ['d9', 'ck', N, 'b', 't'], ['d9', 'dc', Y], ['dc', 'ca', N, 'b', 't'], ['ca', 'cad'], ['cad', 'cn'], ['dc', 'cp', Y], ['cp', 'co'], ['co', 'cg'], ['cg', 'cc'],
  ['k1', 'k2'], ['k2', 'k2b'], ['k3', 'k4'], ['k5', 'k6'], ['k1', 'km', '', 'b', 't'], ['k3', 'kp', '', 'b', 't'],
  ['x1', 'dx'], ['dx', 'x2', N], ['x2', 'x3'], ['dx', 'x4', Y, 'b', 't'], ['x4', 'x5'],
];
const WORLD = { w: 10 * CW + 80, h: 15 * RH + 40, pad: 60 };
let BTAB = 'wallet';
const CR0 = 9; // first credit row
const V = { x: 0, y: 0, k: 1 };
const board = $('#board'), world = $('#world');

function buildBoard() {
  const box = {};
  let html = '';
  const cred = BTAB === 'credit', mine = n => (n.tab || (n.r >= CR0 ? 'credit' : 'wallet')) === BTAB;
  WORLD.h = ({ reg: 2, wallet: 10, credit: 6 })[BTAB] * RH + 90;
  document.querySelectorAll('[data-btab]').forEach(b => b.classList.toggle('on', b.dataset.btab === BTAB));
  for (const n of NODES.filter(mine)) {
    const [w, h] = SIZE[n.t], cx = WORLD.pad + n.c * CW + 100, cy = WORLD.pad + 90 + (n.r - (cred ? CR0 : 0)) * RH + 213;
    const x = n.t === 'title' ? cx - 100 : cx - w / 2, y = n.t === 'title' ? cy - 60 : cy - h / 2;
    box[n.id] = { x, y, w, h };
    const pos = `style="left:${x}px;top:${y}px"`;
    if (n.t === 'screen') html += `<div class="node n-screen" ${pos}><div class="cap">${tr(n.cap)}</div>${n.html()}${n.sub ? `<div class="subcap">${tr(n.sub)}</div>` : ''}</div>`;
    else if (n.t === 'dec') html += `<div class="node n-dec" ${pos}>${tr(n.text)}</div>`;
    else if (n.t === 'note') html += `<div class="node n-note ${n.soon ? 'soon' : ''}" ${pos}>${tr(n.text)}${n.sub ? `<small>${tr(n.sub)}</small>` : ''}</div>`;
    else html += `<div class="node n-title" ${pos}>${tr(n.text)}<small>${tr(n.sub)}</small></div>`;
  }
  const pt = (b, s) => s === 'r' ? [b.x + b.w, b.y + b.h / 2] : s === 'l' ? [b.x, b.y + b.h / 2] : s === 't' ? [b.x + b.w / 2, b.y] : [b.x + b.w / 2, b.y + b.h];
  let paths = '', labels = '';
  for (const [f, t, label, fs = 'r', ts = 'l'] of EDGES) {
    if (!box[f] || !box[t]) continue;
    const [x1, y1] = pt(box[f], fs); let [x2, y2] = pt(box[t], ts);
    const g = 7; // gap for the arrow head
    let d;
    if (fs === 'r' && ts === 'l') { x2 -= g; const m = (x1 + x2) / 2; d = `M${x1},${y1}H${m}V${y2}H${x2}`; }
    else if (fs === 'b' && ts === 't') { y2 -= g + (box[t].w === 197 ? 30 : 0); d = `M${x1},${y1}V${y2}`; }
    else if (fs === 'b' && ts === 'l') { x2 -= g; d = `M${x1},${y1}V${y2}H${x2}`; }
    else { y2 += g + 28; d = `M${x1},${y1}H${x2}V${y2}`; }
    paths += `<path d="${d}" marker-end="url(#arr)"/>`;
    if (label) { const lx = fs === 'r' ? x1 + 26 : x1, ly = fs === 'r' ? y1 : y1 + 24; labels += `<span class="e-lbl" style="left:${lx}px;top:${ly}px">${tr(label)}</span>`; }
  }
  world.style.width = WORLD.w + 'px'; world.style.height = WORLD.h + 'px';
  world.innerHTML = `<svg width="${WORLD.w}" height="${WORLD.h}"><defs><marker id="arr" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:#222;stroke:none"/></marker></defs>${paths}</svg>${html}${labels}`;
}
const paint = () => { world.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.k})`; };
function fitBoard() {
  const r = board.getBoundingClientRect();
  V.k = Math.min(1, r.width / WORLD.w); V.x = (r.width - WORLD.w * V.k) / 2; V.y = 0; paint();
}
function zoomAt(f, cx, cy) {
  const k = Math.min(2.5, Math.max(0.08, V.k * f)), r = board.getBoundingClientRect();
  const px = cx - r.left, py = cy - r.top;
  V.x = px - (px - V.x) * (k / V.k); V.y = py - (py - V.y) * (k / V.k); V.k = k; paint();
}
function boardCmd(c) {
  const r = board.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2;
  if (c === 'in') zoomAt(1.3, mx, my);
  else if (c === 'out') zoomAt(1 / 1.3, mx, my);
  else if (c === 'fit') fitBoard();
  else if (c === 'full') {
    const on = document.body.classList.toggle('full');
    paintUI();
    fitBoard();
    if (V.k < 0.35) { V.k = 0.35; V.x = 8; V.y = on ? 64 : 0; paint(); }
  }
}
const isFull = () => document.body.classList.contains('full');
const ptrs = new Map(); let pinch = 0;
board.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !isFull()) return;
  board.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); board.classList.add('drag');
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
});
board.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  if (ptrs.size === 1) { V.x += e.clientX - p[0]; V.y += e.clientY - p[1]; paint(); }
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    pinch = d;
  }
});
const drop = e => { ptrs.delete(e.pointerId); if (!ptrs.size) board.classList.remove('drag'); pinch = 0; };
board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
board.addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY); }
  else if (isFull()) { e.preventDefault(); V.x -= e.deltaX; V.y -= e.deltaY; paint(); }
}, { passive: false });
addEventListener('keydown', e => { if (e.key === 'Escape' && isFull()) boardCmd('full'); });
addEventListener('resize', fitBoard);

function paintUI() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(UI[el.dataset.i18n]); });
  $('.b-full').textContent = tr(isFull() ? UI.close : UI.full);
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
}
function setLang(l) {
  LANG = l; try { localStorage.setItem('kb-lang', l); } catch (e) {}
  paintUI(); renderSpec(); renderSwitch(); buildBoard();
}
paintUI();
renderSpec();
renderSwitch();
reset();
buildBoard();
fitBoard();
if (V.k < 0.4) { V.k = 0.4; V.x = 0; paint(); }
