/**
 * Panel de errores en pantalla, solo con `?dbg` en la URL: junta lo que sale por
 * console.error/warn, errores de pagina, promesas rechazadas y fallos de WebGL, para
 * poder leerlos en un telefono sin herramientas de desarrollo.
 */
const enabled = (() => {
  try {
    return new URLSearchParams(location.search).has('dbg');
  } catch {
    return false;
  }
})();

const safeJson = (v: unknown): string => {
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
};

if (enabled) {
  const lines: string[] = [];
  let box: HTMLPreElement | undefined;
  const render = () => {
    if (!box) {
      box = document.createElement('pre');
      box.style.cssText =
        'position:fixed;left:0;right:0;bottom:0;max-height:45vh;overflow:auto;margin:0;padding:6px;z-index:2147483647;' +
        'background:rgba(0,0,0,.85);color:#ff8;font:11px/1.3 monospace;white-space:pre-wrap;word-break:break-all;';
      box.onclick = () => box?.remove();
      document.body.appendChild(box);
    }
    if (!box.isConnected) document.body.appendChild(box);
    box.textContent = `[toca para cerrar] ${lines.length} mensajes\n` + lines.slice(-8).join('\n');
  };
  const push = (s: string) => {
    if (/i18n/.test(s)) return;
    if (lines[lines.length - 1] === s) return;
    lines.push(s.slice(0, 900));
    if (document.body) render();
  };
  for (const level of ['error', 'warn'] as const) {
    const orig = console[level].bind(console);
    console[level] = (...a: unknown[]) => {
      orig(...a);
      push(`${level}: ${a.map(x => (x !== null && typeof x === 'object' && !(x instanceof Error) ? safeJson(x) : x instanceof Error ? `${x.message} | ${(x.stack ?? '').split('\n').slice(1, 6).map(l => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '')).join(' < ')}` : String(x))).join(' ')}`);
    };
  }
  window.addEventListener('error', e => push(`PAGE: ${e.message} ${e.filename?.split('/').pop() ?? ''}:${e.lineno}`));
  window.addEventListener('unhandledrejection', e => push(`PROMISE: ${String((e.reason as Error)?.message ?? e.reason)}`));
  document.addEventListener('webglcontextlost', () => push('WEBGL: contexto perdido'), true);
  push(`UA: ${navigator.userAgent}`);
}
