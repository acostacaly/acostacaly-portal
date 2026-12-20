/* =========================================================
   FINANZAS: TRM, EURO, CONVERSOR, GRÁFICO
   ========================================================= */
let trm = null, eurusd = null;   // trm: [{v,de,a}] desc ; eurusd: [{d,v}] asc
let oroD = null;                  // oro (oro.php): {v: US$ por onza troy, t, d, ant: {d, v}, h: [[fecha, US$], ...] asc}
const OZ_GR = 31.1034768;         // gramos en una onza troy
function oroHoy() {               // onza en US$ y en pesos (con la TRM), gramo en pesos y variación frente al cierre anterior
  if (!oroD || !oroD.v) return null;
  const t = trmEn(oroD.d) || (trm && trm[0].v), ta = oroD.ant ? trmEn(oroD.ant.d) || t : null;
  return { usd: oroD.v, p: oroD.ant ? (oroD.v / oroD.ant.v - 1) * 100 : null, cop: t ? oroD.v * t : null, gr: t ? oroD.v * t / OZ_GR : null,
    pCop: t && ta && oroD.ant ? (oroD.v * t / (oroD.ant.v * ta) - 1) * 100 : null };
}
function trmEn(fecha) { if (!trm) return null; const r = trm.find(x => x.de <= fecha && x.a >= fecha) || trm.find(x => x.de <= fecha); return r ? r.v : null; }
function euEn(fecha) { if (!eurusd) return null; let v = null; for (const p of eurusd) { if (p.d <= fecha) v = p.v; else break; } return v; }
async function cargarFinanzas() {
  const desde = ymd(addD(hoy0(), -372));
  const pT = datos('trm1a', `https://www.datos.gov.co/resource/32sa-8pi3.json?$select=valor,vigenciadesde,vigenciahasta&$where=vigenciadesde%3E%27${desde}%27&$order=vigenciadesde%20DESC&$limit=420`, 60,
    j => j.map(r => ({ v: +r.valor, de: r.vigenciadesde.slice(0, 10), a: r.vigenciahasta.slice(0, 10) })));
  const pE = datos('eurusd1a', `https://api.frankfurter.dev/v1/${desde}..?from=EUR&to=USD`, 360, j => Object.entries(j.rates).map(([d, r]) => ({ d, v: r.USD })).sort((a, b) => a.d < b.d ? -1 : 1));
  const pO = datos('oro1', 'oro.php', 10, j => { if (!j || !(j.v > 0) || !Array.isArray(j.h)) throw new Error('oro'); return { v: j.v, t: j.t, d: j.d, ab: j.ab, ant: j.ant, h: j.h }; });
  const [rT, rE, rO] = await Promise.allSettled([pT, pE, pO]);
  if (rT.status === 'fulfilled') trm = rT.value;
  if (rE.status === 'fulfilled') eurusd = rE.value;
  if (rO.status === 'fulfilled') oroD = rO.value;
  pintarFinanzas(); pintarCinta();
}
let fx = null; // tasas por USD: {usd, eur, cop}
// v97: valores del día compartidos por la sección y las hojas de detalle
function finHoy() {
  if (!trm) return null;
  const hoy = ymd(new Date());
  let i = trm.findIndex(r => r.de <= hoy && r.a >= hoy); if (i < 0) i = trm.findIndex(r => r.de <= hoy); if (i < 0) i = 0;
  const act = trm[i], ant = trm[i + 1], man = i > 0 && trm[i - 1].de > hoy ? trm[i - 1] : null;
  const euHoy = eurusd ? eurusd[eurusd.length - 1] : null, euAnt = eurusd ? eurusd[eurusd.length - 2] : null;
  return { act, ant, man, euHoy, euAnt, eurCop: euHoy ? act.v * euHoy.v : null, eurCopAnt: euAnt && ant ? ant.v * euAnt.v : null };
}
const finPct = (a, b) => b ? (a / b - 1) * 100 : 0;
const finVar = (p, inv) => { const cls = p > 0.005 ? (inv ? 'neg' : 'pos') : p < -0.005 ? (inv ? 'pos' : 'neg') : 'muted'; return `<span class="${cls}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${nf(Math.abs(p))} %</span>`; };
const finDia = s => { const [, M, D] = s.split('-'); return `${+D} ${MES_C[M - 1]}`; };
function pintarFinanzas() {
  if (!trm) { $('#tasas').innerHTML = '<p class="err" style="grid-column:1/-1">No se pudo cargar la TRM. Se reintenta en unos minutos.</p>'; return; }
  const { act, ant, man, euHoy, euAnt, eurCop, eurCopAnt } = finHoy();
  fx = { usd: 1, cop: act.v, eur: euHoy ? 1 / euHoy.v : null };
  $('#fFecha').textContent = `TRM vigente ${finDia(act.de)}${act.a !== act.de ? ' – ' + finDia(act.a) : ''}`;
  $('#tasas').innerHTML = `
    <button class="tasa" type="button" data-par="usd"><span class="k">Dólar · TRM</span><span class="v">$${nf(act.v)}</span><span class="d">${ant ? finVar(finPct(act.v, ant.v), true) : ''}${man ? ` <span class="faint">mañana ${nf(man.v, 0)}</span>` : ''}</span></button>
    <button class="tasa" type="button" data-par="eur"><span class="k">Euro · con TRM</span><span class="v">${eurCop ? '$' + nf(eurCop) : '—'}</span><span class="d">${eurCop && eurCopAnt ? finVar(finPct(eurCop, eurCopAnt), true) : ''}</span></button>
    <button class="tasa" type="button" data-par="eurusd"><span class="k">Euro / dólar</span><span class="v">${euHoy ? nf(euHoy.v, 4) : '—'}</span><span class="d">${euHoy && euAnt ? finVar(finPct(euHoy.v, euAnt.v)) : ''}</span></button>
    ${tasaOro()}`;
  $('#convNota').textContent = `TRM oficial: 1 USD = $${nf(act.v)}${eurCop ? ` · 1 EUR = $${nf(eurCop)}` : ''} COP. Escribe en cualquier moneda.`;
  { const v0 = store.get('convV', 1); if (v0 === null) $$('#conv .fm input').forEach(i => { i.value = ''; i.placeholder = '0'; }); else convDesde(store.get('convM', 'usd'), v0, true); }
  if (tasaAbierta) { pintarDetTasa(); pintarGrafico(); }
  if (abrirCalculadora.repinta) abrirCalculadora.repinta();
}
// Fila del oro bajo las tasas: onza en dólares y en pesos, gramo en pesos. Toca para ver su gráfica.
function tasaOro() {
  const o = oroHoy(); if (!o) return '';
  const vD = p => p == null ? '' : `<span class="${p > 0.005 ? 'pos' : p < -0.005 ? 'neg' : 'muted'}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${nf(Math.abs(p))} %</span>`;
  // Entre semana: la hora del precio. Fin de semana (mercado cerrado) o dato viejo: el día de cierre.
  const hora = oroD.t ? new Date(oroD.t) : null, abierto = hora && ('ab' in oroD ? oroD.ab : hora.toISOString().slice(0, 10) === oroD.d) && Date.now() - hora < 3 * 36e5;
  const cuando = abierto ? `a las ${hora.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })}` : `cierre del ${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][new Date(oroD.d + 'T12:00').getDay()]} ${+oroD.d.slice(8)}`;
  return `<button class="tasa oro" type="button" data-par="oro">
    <span class="oro-c"><span class="k">Oro · onza troy</span><span class="v">US$${nf(o.usd)}</span><span class="d">${vD(o.p)} <span class="faint">${esc(cuando)}</span></span></span>
    <span class="oro-c"><span class="k">En pesos (TRM)</span><span class="v">${o.cop ? '$' + nf(o.cop, 0) : '—'}</span><span class="d">${o.gr ? `gramo $${nf(o.gr, 0)}` : ''}</span></span></button>`;
}
$('#tasas').addEventListener('click', e => { const b = e.target.closest('[data-par]'); if (b) abrirTasa(b.dataset.par); });
// --- Calculadora (v82, v85 sin oro): cuentas + equivalencia en vivo en pesos, dólares y euros ---
function calcEvaluar(ex) {
  // Analizador propio (sin eval): números, + − × ÷ y paréntesis implícitos por precedencia; % = dividir entre 100
  const t = ex.replace(/,/g, '.').match(/\d*\.?\d+%?|[+\-×÷]/g) || []; let i = 0;
  const num = () => { let s = t[i++]; if (s === '-') return -num(); if (s == null) throw 0; const p = s.endsWith('%'); let v = parseFloat(p ? s.slice(0, -1) : s); if (isNaN(v)) throw 0; return p ? v / 100 : v; };
  const term = () => { let v = num(); while (t[i] === '×' || t[i] === '÷') { const o = t[i++], w = num(); v = o === '×' ? v * w : v / w; } return v; };
  let v = term(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], w = term(); v = o === '+' ? v + w : v - w; }
  if (i < t.length) throw 0; return v;
}
// Unidades por cada dólar, con las tasas que ya tiene la app (también sin señal, de lo guardado).
function tasasCalc() {
  if (!fx || !fx.cop) return null;
  const r = { cop: fx.cop, usd: 1 }; if (fx.eur) r.eur = fx.eur;
  return r;
}
const CALC_MON = { cop: ['COP', 'Pesos', '$'], usd: ['USD', 'Dólares', 'US$'], eur: ['EUR', 'Euros', '€'] };
function calcMonto(k, v) {   // cifra con su símbolo: $ 12.500 · US$ 3,20 · € 2,75
  if (!isFinite(v)) return '—';
  const a = Math.abs(v), n = a && a < 0.01 ? nfAuto(v) : nf(v, k === 'cop' && (a >= 100 || !(a % 1)) ? 0 : 2);
  return CALC_MON[k][2] + ' ' + n;
}
function calcBonito(ex) {    // 1234567.5×3 → 1.234.567,5 × 3
  return ex.replace(/\d+(\.\d*)?%?/g, m => { const p = m.endsWith('%'), [e, d] = (p ? m.slice(0, -1) : m).split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d !== undefined ? ',' + d : '') + (p ? '%' : ''); })
    .replace(/[+\-×÷]/g, o => ` ${o === '-' ? '−' : o} `).trim();
}
function abrirCalculadora() {
  metrica('calculadora');
  let ex = '', ultimo = null, mon = 'cop', salto = false;   // v87: siempre abre en pesos; el cambio de moneda dura mientras esté abierta
  abrirHoja('Calculadora', c => {
    const fmt = v => {   // dinero con 2 decimales (o ninguno si es entero); cifras pequeñas con más
      if (!isFinite(v)) return 'Error'; const a = Math.abs(v); if (a >= 1e15) return v.toExponential(6);
      const max = a && a < 1 ? 6 : 2, min = a < 1 || !(a % 1) || Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2;
      return new Intl.NumberFormat('es-CO', { minimumFractionDigits: Math.min(min, max), maximumFractionDigits: max }).format(v);
    };
    const valor = () => { try { return ex ? calcEvaluar(ex.replace(/[+\-×÷]$/, '')) : 0; } catch { return null; } };
    const base = () => ultimo !== null && !ex ? ultimo : valor();
    const hist = () => { const h = store.get('calcHist', []); return Array.isArray(h) ? h.filter(x => x && typeof x.e === 'string' && isFinite(x.r) && (!x.m || x.m in CALC_MON)) : []; };
    c.innerHTML = `<div class="calc">
      <div class="calc-mon" role="tablist" aria-label="Moneda de la cuenta"></div>
      <div class="calc-pan">
        <div class="calc-pt"><span class="calc-chip"></span><button class="calc-cop" type="button" data-copiar aria-label="Copiar resultado"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg></button></div>
        <div class="calc-exp" aria-live="polite"></div>
        <div class="calc-res" data-copiar></div>
      </div>
      <div class="calc-eqs"></div>
      <div class="calc-t">${[['C', 'fn'], ['⌫', 'fn'], ['%', 'fn'], ['÷', 'op'], ['7'], ['8'], ['9'], ['×', 'op'], ['4'], ['5'], ['6'], ['-', 'op'], ['1'], ['2'], ['3'], ['+', 'op'], ['000', 'mil'], ['0'], [','], ['=', 'ig']]
        .map(([k, cl]) => `<button type="button" data-k="${k}" class="${cl || ''}"${k === '⌫' ? ' aria-label="Borrar"' : ''}>${k === '-' ? '−' : k === '⌫' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>' : k}</button>`).join('')}</div>
      <div class="calc-his"></div>
    </div>`;
    const $c = s => c.querySelector(s);
    const pinta = () => {
      const T = tasasCalc();
      const ks = Object.keys(CALC_MON).filter(k => k === 'cop' || (T && T[k]));
      $c('.calc-mon').innerHTML = ks.map(k => `<button type="button" role="tab" data-m="${k}" class="calc-m-${k}${k === mon ? ' on' : ''}" aria-selected="${k === mon}"><b>${CALC_MON[k][0]}</b><small>${CALC_MON[k][1]}</small></button>`).join('');
      const v = valor(), b = base(), fin = ultimo !== null && !ex;
      $c('.calc-chip').innerHTML = `<i class="calc-m-${mon}"></i>${CALC_MON[mon][1]}`;
      $c('.calc-exp').textContent = fin ? (c._ultEx ? calcBonito(c._ultEx) + ' =' : '') : calcBonito(ex);
      const txt = v === null && !fin ? '…' : !isFinite(b) ? 'No se puede dividir entre 0' : CALC_MON[mon][2] + ' ' + fmt(b), r = $c('.calc-res');
      r.textContent = txt; r.style.setProperty('--fs', txt.length > 19 ? '22px' : txt.length > 15 ? '27px' : txt.length > 11 ? '33px' : '42px');
      if (salto) { r.classList.remove('salta'); void r.offsetWidth; r.classList.add('salta'); salto = false; }
      c.querySelectorAll('.calc-t .op').forEach(x => x.classList.toggle('on', ex.endsWith(x.dataset.k)));
      // Equivalencias en vivo: un toque lleva la cifra a esa moneda
      const eq = $c('.calc-eqs');
      if (!T) eq.innerHTML = '<p class="calc-nota">Las equivalencias aparecen cuando carguen las tasas del día.</p>';
      else {
        const usd = (b !== null && isFinite(b) ? b : 0) / T[mon];
        eq.innerHTML = `<div class="calc-eq-f">${ks.filter(k => k !== mon).map(k => `<button type="button" class="calc-eqv calc-m-${k}" data-eq="${k}" data-v="${usd * T[k]}"><small>${CALC_MON[k][1]}</small><b>${calcMonto(k, usd * T[k])}</b></button>`).join('')}</div>
          <p class="calc-nota">TRM $ ${nf(T.cop)}${T.eur ? ` · euro ${calcMonto('cop', T.cop / T.eur)}` : ''}. Toca una cifra para seguir la cuenta en esa moneda.</p>`;
      }
      const h = hist();
      $c('.calc-his').innerHTML = h.length ? `<div class="calc-his-h"><span>Cuentas recientes</span><button type="button" data-hborrar>Borrar</button></div>`
        + h.slice(0, 5).map((x, i) => `<button type="button" class="calc-hi" data-h="${i}"><span>${esc(calcBonito(x.e))}</span><b>${esc(calcMonto(x.m in CALC_MON ? x.m : 'cop', x.r))}</b></button>`).join('') : '';
    };
    const guarda = (e, r) => { const h = hist().filter(x => !(x.e === e && x.m === mon)); h.unshift({ e, r, m: mon }); store.set('calcHist', h.slice(0, 8)); };
    const tecla = k => {
      const op = /[+\-×÷]$/.test(ex);
      if (k === 'C') { ex = ''; ultimo = null; c._ultEx = ''; }
      else if (k === '⌫') { if (!ex && ultimo !== null) { ultimo = null; c._ultEx = ''; } else ex = ex.slice(0, -1); }
      else if (k === '=') { const v = valor(); if (v !== null && ex) { if (/[+\-×÷%]/.test(ex.slice(1)) && isFinite(v)) guarda(ex.replace(/[+\-×÷]$/, ''), v); c._ultEx = ex.replace(/[+\-×÷]$/, ''); ultimo = v; ex = ''; salto = true; metrica('calc_igual'); } }
      else if ('+-×÷'.includes(k)) { if (!ex && ultimo !== null) ex = String(+ultimo.toPrecision(15)); if (!ex && k !== '-') return; if (ex === '-') { if (k !== '-') ex = ''; return pinta(); } ex = op ? ex.slice(0, -1) + k : ex + k; }
      else if (k === '%') { if (ex && /\d$/.test(ex)) ex += '%'; }
      else if (k === ',') { if (!ex && ultimo !== null) { ultimo = null; c._ultEx = ''; } if (/%$/.test(ex)) ex += '×'; const t2 = ex.split(/[+\-×÷]/).pop(); if (!t2) ex += '0.'; else if (!t2.includes('.')) ex += '.'; }
      else {   // dígitos y 000
        if (!ex && ultimo !== null) { ultimo = null; c._ultEx = ''; }
        if (/%$/.test(ex)) ex += '×';
        const t2 = ex.split(/[+\-×÷]/).pop();
        if (k === '000' && !/[1-9]/.test(t2) && !t2.includes('.')) return pinta();
        if (t2.replace('.', '').length >= 15) return;
        if (t2 === '0') ex = ex.slice(0, -1);
        ex += k;
      }
      pinta();
    };
    c.onclick = e => {
      const b = e.target.closest('[data-k]'); if (b) { b.classList.remove('toca'); void b.offsetWidth; b.classList.add('toca'); return tecla(b.dataset.k); }
      const m = e.target.closest('[data-m]'); if (m) { mon = m.dataset.m; return pinta(); }
      const q = e.target.closest('[data-eq]');
      if (q) { const v = +q.dataset.v; if (!isFinite(v)) return; mon = q.dataset.eq; const a = Math.abs(v), d = mon === 'cop' && a >= 100 ? 0 : 2; ultimo = a && a < 0.01 && mon !== 'cop' ? +v.toPrecision(3) : Math.round(v * 10 ** d) / 10 ** d; c._ultEx = ''; ex = ''; salto = true; metrica('calc_convertir'); return pinta(); }
      const h = e.target.closest('[data-h]');
      if (h) { const x = hist()[+h.dataset.h]; if (!x) return; mon = x.m in CALC_MON ? x.m : 'cop'; ultimo = x.r; c._ultEx = x.e; ex = ''; salto = true; return pinta(); }
      if (e.target.closest('[data-hborrar]')) { store.set('calcHist', []); return pinta(); }
      if (e.target.closest('[data-copiar]')) {
        const v = base(); if (v === null || !isFinite(v)) return;
        const t = String(+v.toPrecision(12)).replace('.', ',');
        try { navigator.clipboard.writeText(t).then(() => toast('Resultado copiado: ' + t), () => toast(t)); } catch { toast(t); }
      }
    };
    const teclado = e => {
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const m = { Enter: '=', '=': '=', Backspace: '⌫', Delete: 'C', '*': '×', x: '×', '/': '÷', '.': ',', ',': ',' }; const k = m[e.key] || (/^[\d+\-%]$/.test(e.key) ? e.key : null);
      if (!k) return; e.preventDefault(); const b = c.querySelector(`[data-k="${k}"]`); if (b) { b.classList.remove('toca'); void b.offsetWidth; b.classList.add('toca'); } tecla(k);
    };
    document.addEventListener('keydown', teclado);
    abrirCalculadora.soltar = () => { document.removeEventListener('keydown', teclado); abrirCalculadora.repinta = null; };
    abrirCalculadora.repinta = pinta;   // si las tasas llegan con la hoja abierta
    pinta();
  }, () => { if (abrirCalculadora.soltar) abrirCalculadora.soltar(); });
}
$('#calcAbrir').addEventListener('click', abrirCalculadora);
// --- Conversor (como el de Google) ---
const fmtConv = (m, v) => !isFinite(v) ? '' : nf(v, m === 'cop' && Math.abs(v) >= 100 ? 0 : 2);
function convDesde(m, v, init) {
  if (!fx || !fx[m]) return;
  const usd = v / fx[m];
  $$('#conv .fm').forEach(f => { const k = f.dataset.m, inp = f.querySelector('input'); if (k === m && !init && document.activeElement === inp) return; inp.value = fx[k] ? fmtConv(k, usd * fx[k]) : '—'; });
  store.set('convM', m); store.set('convV', v);
}
// v144: «Limpiar» solo aparece cuando hay una cifra escrita (no con el 1 dólar de entrada ni con todo en cero).
function convLimpiarVer() {
  const b = $('#convLimpiar'); if (!b) return;
  const v = store.get('convV', 1), m = store.get('convM', 'usd');
  b.hidden = v === null || !v || (m === 'usd' && v === 1);
}
$$('#conv .fm input').forEach(inp => {
  inp.addEventListener('focus', () => setTimeout(() => { try { inp.select(); } catch (e) { fallo(e); } }, 0));
  inp.addEventListener('input', () => { convDesde(inp.closest('.fm').dataset.m, parseMonto(inp.value)); convLimpiarVer(); });
  inp.addEventListener('blur', () => {
    const v = inp._v; inp._v = undefined;
    if (!inp.value.trim()) return; const m = inp.closest('.fm').dataset.m; inp.value = fmtConv(m, v !== undefined ? v : parseMonto(inp.value));
  });
});
$('#convLimpiar').onclick = () => {
  $$('#conv .fm input').forEach(i => { i.value = ''; }); store.set('convV', null); convLimpiarVer();
  const u = $('#conv .fm[data-m="usd"] input'); if (u) u.focus();
};
convLimpiarVer();
// v144: en celular el conversor trae su propio teclado numérico (dígitos, coma, borrar) debajo de las cifras,
// así no se abre el teclado del teléfono, que tapa media pantalla. Con ratón o teclado físico se escribe como siempre.
if (matchMedia('(hover: none) and (pointer: coarse)').matches) {
  const conv = $('#conv'), kp = document.createElement('div');
  kp.className = 'conv-tec'; kp.hidden = true; kp.setAttribute('role', 'group'); kp.setAttribute('aria-label', 'Teclado numérico');
  const BOR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';
  kp.innerHTML = ['7', '8', '9', 'b', '4', '5', '6', '000', '1', '2', '3', 'ok', '0', ','].map(k =>
    k === 'b' ? `<button type="button" data-t="b" class="ct-fn" aria-label="Borrar (mantén para borrar todo)">${BOR}</button>`
    : k === 'ok' ? '<button type="button" data-t="ok" class="ct-ok">Listo</button>'
    : `<button type="button" data-t="${k}" class="${k === '0' ? 'ct-cero' : k === '000' ? 'ct-fn' : ''}">${k}</button>`).join('');
  conv.after(kp);
  let act = null, ent = '', dec = null, nuevo = true;
  const muestra = () => {
    if (!act) return;
    const vacio = !ent && dec === null, v = +((ent || '0') + '.' + (dec || '0'));
    act.value = vacio ? '' : (ent || '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec !== null ? ',' + dec : '');
    act._v = vacio ? undefined : v;
    convDesde(act.closest('.fm').dataset.m, v); convLimpiarVer();
  };
  const tecla = k => {
    if (!act) return;
    if (k === 'ok') { act.blur(); return; }
    if (nuevo) { ent = ''; dec = null; nuevo = false; if (k === 'b') return muestra(); }   // la cifra de antes se reemplaza, como al tenerla seleccionada
    if (k === 'b') { if (dec !== null) dec = dec ? dec.slice(0, -1) : null; else ent = ent.slice(0, -1); }
    else if (k === ',') { if (dec === null) dec = ''; }
    else if (dec !== null) dec = (dec + k).slice(0, 2);
    else { if (k === '000' && !ent) return; const e2 = (ent + k).replace(/^0+(?=\d)/, ''); if (e2.length > 12) return; ent = e2; }
    muestra();
  };
  let hold = 0, holdHizo = false;
  const soltar = () => { clearTimeout(hold); hold = 0; };
  kp.addEventListener('pointerdown', e => {
    e.preventDefault();   // el campo no pierde el foco
    const b = e.target.closest('[data-t]'); if (!b || b.dataset.t !== 'b') return;
    holdHizo = false; soltar();
    hold = setTimeout(() => { holdHizo = true; if (act) { ent = ''; dec = null; nuevo = false; muestra(); try { navigator.vibrate && navigator.vibrate(15); } catch { } } }, 550);
  });
  kp.addEventListener('mousedown', e => e.preventDefault());
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => kp.addEventListener(t, soltar));
  kp.addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    if (b.dataset.t === 'b' && holdHizo) { holdHizo = false; return; }
    tecla(b.dataset.t);
  });
  $$('#conv .fm input').forEach(inp => {
    inp.setAttribute('inputmode', 'none');
    inp.addEventListener('focus', () => {
      act = inp; nuevo = true; ent = ''; dec = null;
      if (kp.hidden) { kp.hidden = false; requestAnimationFrame(() => { try { kp.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { fallo(e); } }); }
    });
    inp.addEventListener('blur', () => setTimeout(() => {
      if (conv.contains(document.activeElement)) return;
      act = null; kp.hidden = true; soltar();
    }, 0));
  });
}
// --- Gráfico ---
let gPar = 'usd', gRango = 30;
function serieGraf() {
  if (gPar === 'usd') return trm ? trm.slice().reverse().map(r => ({ d: r.de, v: r.v })) : [];
  if (gPar === 'eurusd') return eurusd || [];
  if (gPar === 'oro') return oroD ? oroD.h.map(([d, v]) => ({ d, v })) : [];
  if (!eurusd || !trm) return [];
  return eurusd.map(p => { const t = trmEn(p.d); return t ? { d: p.d, v: t * p.v } : null; }).filter(Boolean);
}
function pintarGrafico() {
  const lim = ymd(addD(hoy0(), -gRango));
  const s = serieGraf().filter(p => p.d >= lim && p.d <= ymd(new Date()));
  const box = $('#gSvg'); if (!box) return;
  if (s.length < 2) { box.innerHTML = '<p class="err" style="padding-top:30px">Sin datos suficientes para este rango.</p>'; $('#gInfo').innerHTML = ''; $('#gEj').innerHTML = ''; return; }
  const W = 600, H = 200, vs = s.map(p => p.v), mn = Math.min(...vs), mx = Math.max(...vs), rg = (mx - mn) || 1;
  const X = i => i / (s.length - 1) * W, Y = v => H - 8 - (v - mn) / rg * (H - 20);
  const line = s.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const dec = gPar === 'eurusd' ? 4 : 2, pre = gPar === 'eurusd' ? '' : gPar === 'oro' ? 'US$' : '$';
  const ch = (vs[vs.length - 1] / vs[0] - 1) * 100;
  const fd = d => { const [y, m, dd] = d.split('-'); return `${+dd} ${MES_C[m - 1]}${gRango > 200 ? ' ' + y.slice(2) : ''}`; };
  const info = (i, fijo) => { const p = s[i]; $('#gInfo').innerHTML = `<span class="v">${pre}${nf(p.v, dec)}</span>${fijo ? `<span class="c ${ch >= 0 ? 'pos' : 'neg'}">${ch >= 0 ? '+' : '−'}${nf(Math.abs(ch))} % en el periodo</span>` : ''}<span class="f">${fijo ? 'último · ' : ''}${fd(p.d)}</span>`; };
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".25"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
    <polygon points="0,${H} ${line} ${W},${H}" fill="url(#gg)"/><polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
    <line id="gx" x1="0" x2="0" y1="0" y2="${H}" stroke="var(--muted)" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="3 3" opacity="0"/>
    <circle id="gp" r="4" fill="var(--accent)" stroke="var(--bg)" stroke-width="2" vector-effect="non-scaling-stroke" cx="${X(s.length - 1)}" cy="${Y(vs[vs.length - 1])}"/></svg>`;
  $('#gEj').innerHTML = `<span>${fd(s[0].d)}</span><span>mín ${pre}${nf(mn, gPar === 'eurusd' ? 4 : 0)} · máx ${pre}${nf(mx, gPar === 'eurusd' ? 4 : 0)}</span><span>${fd(s[s.length - 1].d)}</span>`;
  info(s.length - 1, true);
  const svg = box.querySelector('svg'), gx = svg.querySelector('#gx'), gp = svg.querySelector('#gp');
  const mover = e => { const r = svg.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), i = Math.round(f * (s.length - 1));
    gx.setAttribute('x1', X(i)); gx.setAttribute('x2', X(i)); gx.setAttribute('opacity', 1); gp.setAttribute('cx', X(i)); gp.setAttribute('cy', Y(s[i].v)); info(i, false); };
  const salir = () => { gx.setAttribute('opacity', 0); gp.setAttribute('cx', X(s.length - 1)); gp.setAttribute('cy', Y(vs[vs.length - 1])); info(s.length - 1, true); };
  box.onpointermove = mover; box.onpointerdown = mover; box.onpointerleave = salir; box.onpointerup = e => { if (e.pointerType !== 'mouse') salir(); };
}
$('#gRango').onclick = e => { const b = e.target.closest('button'); if (!b) return; gRango = +b.dataset.r; $$('#gRango button').forEach(x => x.classList.toggle('on', x === b)); pintarGrafico(); };

// --- v97: cada valor abre su hoja con gráfica, detalle, equivalencias y fuentes ---
let tasaAbierta = null;
const grafEl = $('#graf');   // la gráfica se mueve entre la hoja abierta y #gHold; se guarda la referencia por si la hoja ya se quitó
const TASA_INFO = {
  usd: { t: 'Dólar · TRM', c: '#2dd4bf', ic: '<path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.5 1.3-4.5 3.2 0 4.3 9 2.3 9 6.6 0 2-2 3.2-4.5 3.2-2.2 0-3.9-.8-4.7-2.2"/>' },
  eur: { t: 'Euro en pesos', c: '#4cc3ff', ic: '<path d="M17.5 6.5a6.5 6.5 0 1 0 0 11M4 10.5h9M4 13.5h9"/>' },
  eurusd: { t: 'Euro / dólar', c: '#b89cff', ic: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>' },
  oro: { t: 'Oro · onza troy', c: '#e0a526', ic: '<path d="M3 18l3.2-7h11.6L21 18zM8 11l1.8-4h4.4L16 11"/>' },
};
const FUENTE_TRM = 'TRM certificada por la <a href="https://www.superfinanciera.gov.co/publicaciones/60819/trm/" target="_blank" rel="noopener">Superintendencia Financiera</a> (verifícala también en el <a href="https://suameca.banrep.gov.co/estadisticas-economicas/informacionSerie/1/tasa_cambio_peso_colombiano_trm_dolar_usd" target="_blank" rel="noopener">Banco de la República</a>).';
const FUENTE_BCE = 'EUR/USD de referencia del <a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener">Banco Central Europeo</a>.';
function abrirTasa(par) {
  if (!TASA_INFO[par]) return;
  metrica('tasa:' + par);
  gPar = par; gRango = 30; $$('#gRango button').forEach(x => x.classList.toggle('on', x.dataset.r === '30'));
  tasaAbierta = par;
  abrirHoja(TASA_INFO[par].t, c => {
    c.innerHTML = '<div class="td-g" id="tdCab"></div><div id="tdGraf"></div><div id="tdDet"></div>';
    if (grafEl) c.querySelector('#tdGraf').appendChild(grafEl);
    pintarDetTasa(); pintarGrafico();
    c.onclick = e => { if (e.target.closest('[data-tdcalc]')) abrirCalculadora(); };
  }, () => { tasaAbierta = null; setTimeout(() => { const h = $('#gHold'); if (!tasaAbierta && grafEl && h) h.appendChild(grafEl); }, 280); });   // antes de que la hoja se borre (340 ms)
  try { marcaHojaHx(TASA_INFO[par]); } catch (e) { fallo(e); }
}
function pintarDetTasa() {
  const cab = $('#tdCab'), det = $('#tdDet'); if (!cab || !det) return;
  const f = finHoy(), par = tasaAbierta;
  const celda = (k, v, d = '') => `<div><small>${k}</small><b>${v}</b>${d ? `<em>${d}</em>` : ''}</div>`;
  const tabla = (filas, cabe) => `<div class="cardx td-t"><div class="lbl">${cabe}</div>${filas.map(([a, b]) => `<div class="td-f"><span>${a}</span><b class="mono">${b}</b></div>`).join('')}</div>`;
  const links = l => `<div class="td-l">${l}</div>`;
  const btnCalc = '<button type="button" data-tdcalc="1">Hacer cuentas en la calculadora ›</button>';
  if (!f && par !== 'oro') { cab.innerHTML = ''; det.innerHTML = '<p class="err">No se pudo cargar la TRM. Se reintenta en unos minutos.</p>'; return; }
  if (par === 'usd') {
    const { act, ant, man } = f;
    cab.innerHTML = celda('Hoy', '$' + nf(act.v), ant ? finVar(finPct(act.v, ant.v), true) : '') + celda('Anterior', ant ? '$' + nf(ant.v) : '—', ant ? finDia(ant.de) : '') + celda('Mañana', man ? '$' + nf(man.v) : '—', man ? finDia(man.de) : 'sin publicar');
    det.innerHTML = tabla([1, 10, 100, 1000].map(n => [`US$${nf(n, 0)}`, '$' + nf(n * act.v, 0)]), 'Dólares a pesos') + tabla([10000, 100000, 1000000].map(n => [`$${nf(n, 0)}`, 'US$' + nf(n / act.v)]), 'Pesos a dólares')
      + links(`${btnCalc}<a href="/dolar-hoy/">Más sobre el dólar hoy ›</a>`) + `<div class="fuente-of">Vigente ${finDia(act.de)}${act.a !== act.de ? ' – ' + finDia(act.a) : ''}. ${FUENTE_TRM} Es la tasa oficial; en bancos y casas de cambio compran y venden con un margen.</div>`;
  } else if (par === 'eur') {
    const { eurCop, eurCopAnt, euHoy } = f;
    cab.innerHTML = celda('Hoy', eurCop ? '$' + nf(eurCop) : '—', eurCop && eurCopAnt ? finVar(finPct(eurCop, eurCopAnt), true) : '') + celda('Anterior', eurCopAnt ? '$' + nf(eurCopAnt) : '—') + celda('Euro / dólar', euHoy ? nf(euHoy.v, 4) : '—');
    det.innerHTML = (eurCop ? tabla([1, 10, 100, 1000].map(n => [`€${nf(n, 0)}`, '$' + nf(n * eurCop, 0)]), 'Euros a pesos') + tabla([10000, 100000, 1000000].map(n => [`$${nf(n, 0)}`, '€' + nf(n / eurCop)]), 'Pesos a euros') : '')
      + links(btnCalc) + `<div class="fuente-of">El euro en pesos se calcula con la TRM del día por el cambio euro/dólar. ${FUENTE_TRM} ${FUENTE_BCE}</div>`;
  } else if (par === 'eurusd') {
    const { euHoy, euAnt } = f;
    cab.innerHTML = celda('1 euro', euHoy ? 'US$' + nf(euHoy.v, 4) : '—', euHoy && euAnt ? finVar(finPct(euHoy.v, euAnt.v)) : '') + celda('1 dólar', euHoy ? '€' + nf(1 / euHoy.v, 4) : '—') + celda('Anterior', euAnt ? nf(euAnt.v, 4) : '—', euAnt ? finDia(euAnt.d) : '');
    det.innerHTML = (euHoy ? tabla([1, 10, 100, 1000].map(n => [`€${nf(n, 0)}`, 'US$' + nf(n * euHoy.v)]), 'Euros a dólares') : '') + links(btnCalc) + `<div class="fuente-of">${FUENTE_BCE} Se publica en días hábiles europeos.</div>`;
  } else if (par === 'oro') {
    const o = oroHoy(); if (!o) { cab.innerHTML = ''; det.innerHTML = '<p class="err">No se pudo cargar el precio del oro.</p>'; return; }
    const vD = p => p == null ? '' : finVar(p);
    cab.innerHTML = celda('Onza', 'US$' + nf(o.usd), vD(o.p)) + celda('Onza en pesos', o.cop ? '$' + nf(o.cop, 0) : '—', vD(o.pCop)) + celda('Gramo', o.gr ? '$' + nf(o.gr, 0) : '—', 'en pesos');
    det.innerHTML = (o.gr ? tabla([['24 quilates (oro puro)', 1], ['18 quilates (75 %)', 0.75], ['14 quilates (58,5 %)', 0.585]].map(([k, x]) => [k, '$' + nf(o.gr * x, 0)]), 'Gramo según la pureza') : '')
      + `<div class="fuente-of">Precio internacional de referencia de la onza troy (31,1 gramos) de <a href="https://gold-api.com/" target="_blank" rel="noopener">gold-api.com</a>, pasado a pesos con la TRM. Es el valor del metal: en compraventa y joyerías pagan menos.</div>`;
  }
}

