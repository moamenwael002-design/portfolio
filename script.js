(() => {
  'use strict';
  const theme = document.querySelector('.mw-theme');
  const button = document.querySelector('.mw-motion');
  if (!theme || !button) return;
  button.addEventListener('click', () => {
    const paused = theme.classList.toggle('mw-paused');
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Resume motion' : 'Pause motion';
  });
  // Text remains visible without JavaScript, or if motion is reduced.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const elements = Array.from(document.querySelectorAll('.mw-reveal'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  elements.forEach(element => observer.observe(element));
  document.documentElement.classList.add('mw-animate');
})();

document.documentElement.classList.add('mw-js');
(() => {
  const root = document.querySelector('.b3d-bcd'); if (!root) return;
  const names = ['A3','A2','A1','A0','B3','B2','B1','B0','M'];
  const state = {}; names.forEach(n => { const e = root.querySelector('.grp.sw[data-sw="'+n+'"]'); state[n] = e && e.classList.contains('on') ? 1 : 0; });
  const bin = (v,n) => v.toString(2).padStart(n,'0');
  function calc(a, b, sub) {
    if (a > 9 || b > 9) return { err: true };
    const bo = sub ? 9 - b : b, cin = sub ? 1 : 0, raw = a + bo + cin, corr = raw > 9;
    const res = corr ? (raw + 6) & 15 : raw, cout = corr ? 1 : 0;
    let value, tens;
    if (!sub) { value = cout * 10 + res; }
    else if (cout) { value = res; } else { value = -(10 - res); }
    return { err: false, bo, cin, raw, corr, res, cout, value };
  }
  window.__bcdCalc = calc;
  function render() {
    const a = state.A3*8 + state.A2*4 + state.A1*2 + state.A0, b = state.B3*8 + state.B2*4 + state.B1*2 + state.B0, sub = state.M;
    const r = calc(a, b, sub);
    root.querySelectorAll('[data-sw]').forEach(e => {
      const on = !!state[e.dataset.sw];
      if (e.classList.contains('sw')) e.classList.toggle('on', on);
      else { e.classList.toggle('on', on); e.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    });
    const mode = root.querySelector('#bcd-mode'); if (mode) mode.textContent = sub ? 'SUBTRACT' : 'ADD';
    const disp = root.querySelector('#bcd-disp'), l1 = root.querySelector('#bcd-l1'), l2 = root.querySelector('#bcd-l2'), l3 = root.querySelector('#bcd-l3');
    const leds = root.querySelectorAll('.grp.led'), cx = root.querySelector('.chip.cx'), cf = root.querySelector('.chip.cf');
    l1.textContent = 'A = ' + a + ' (' + bin(a,4) + ')  ' + (sub ? '-' : '+') + '  B = ' + b + ' (' + bin(b,4) + ')';
    if (r.err) {
      disp.textContent = 'E r'; disp.classList.add('err');
      l2.textContent = 'input above 9 is not a BCD digit'; l3.textContent = 'result: error';
      leds.forEach(l => l.classList.remove('lit')); cx.classList.toggle('on', !!sub); cf.classList.remove('on'); return;
    }
    disp.classList.remove('err');
    l2.textContent = sub ? 'adder: A + (9-B) + 1 = ' + a + ' + ' + r.bo + ' + 1 = ' + r.raw + (r.corr ? ' > 9, so +6' : ', no correction')
                         : 'adder: A + B = ' + r.raw + (r.corr ? ' > 9, so +6' : ', no correction');
    let text;
    if (!sub) text = r.value >= 10 ? '1 ' + r.res : '0 ' + r.res;
    else text = r.value < 0 ? '- ' + (-r.value) : '0 ' + r.value;
    disp.textContent = text;
    l3.textContent = 'result: ' + (r.value > 0 && !sub ? '+' : '') + r.value + '  (S3..S0 = ' + bin(r.res,4) + ', Cout = ' + r.cout + (sub ? (r.cout ? ', no borrow' : ', borrow') : '') + ')';
    leds.forEach(l => { const i = +l.dataset.led; const on = i < 4 ? (r.res >> (3 - i)) & 1 : r.cout; l.classList.toggle('lit', !!on); });
    cx.classList.toggle('on', !!sub); cf.classList.toggle('on', r.corr);
  }
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-sw]'); if (!t || !root.contains(t)) return;
    state[t.dataset.sw] ^= 1; render();
  });
  render();
})();
