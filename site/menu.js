/* The menu at the top of every page. Each page loads this first thing in <body>. To add a page to the menu, add a row here.
   Row: address, label, other addresses that belong to it. */
(() => {
  const PAGES = [
    ['/calculator/', 'Calculator', ['/global/']],
    ['/us-sites/', 'Thrombectomy sites', []],
    ['/assessment/', 'Country stroke system assessment', []],
  ];
  const here = location.pathname;
  const links = PAGES.map(([url, label, more]) => {
    const now = here === url ? ' aria-current="page"' : [url, ...more].some((p) => here.startsWith(p)) ? ' aria-current="true"' : '';
    return `<li><a href="${url}"${now}>${label}</a></li>`;
  }).join('');
  document.currentScript.insertAdjacentHTML('beforebegin', `<style>
.menu .in{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:0 28px;padding-top:14px;border-bottom:2px solid #5aa9dc}
.menu a{display:flex;align-items:center;min-height:44px;color:#06264d;text-decoration:none}
.menu a:hover{text-decoration:underline;text-underline-offset:5px}
.menu .home{font-weight:600}
.menu ul{list-style:none;display:flex;flex-wrap:wrap;gap:0 26px;margin:0;padding:0}
.menu li a{font-size:15px;color:#1d4f87;border-bottom:3px solid transparent;margin-bottom:-2px}
.menu li a[aria-current]{color:#06264d;font-weight:600;border-color:#06264d}
@media(max-width:760px){.menu .in{padding-top:8px}.menu ul{gap:0 20px}.menu li a{font-size:14px;min-height:40px;border:0;margin:0}.menu li a[aria-current]{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}}
@media print{.menu{display:none}}
</style><div class="menu wrap" role="navigation" aria-label="Mission Thrombectomy tools"><div class="in"><a class="home" href="/"${here === '/' ? ' aria-current="page"' : ''}>SVIN Mission Thrombectomy</a><ul>${links}</ul></div></div>`);
})();
