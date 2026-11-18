/**
 * Layout bersama untuk halaman turunan portal PSB (header, footer, toast).
 * Pakai: <div id="site-header" data-active="status"></div> ... <div id="site-footer"></div>
 */
(function () {
  const NAV = [
    { key: 'home', href: 'index.html', label: 'Beranda', icon: 'home' },
    { key: 'unit', href: 'unit.html?u=TAUD', label: 'Unit Pendidikan', icon: 'school' },
    { key: 'status', href: 'status.html', label: 'Cek Status', icon: 'search-check' },
    { key: 'pengumuman', href: 'pengumuman.html', label: 'Pengumuman', icon: 'megaphone' },
    { key: 'pembayaran', href: 'pembayaran.html', label: 'Pembayaran', icon: 'wallet' },
    { key: 'akun', href: 'akun.html', label: 'Akun Wali', icon: 'user-round' },
    { key: 'admin', href: 'admin.html', label: 'Admin', icon: 'shield-check' }
  ];

  function header(active) {
    const desktopLinks = NAV.map(n => `
      <a href="${n.href}" class="nav-link ${n.key === active ? 'is-active' : ''}">
        <span>${n.label}</span>
      </a>`).join('');
    const mobileLinks = NAV.map(n => `
      <a href="${n.href}" class="nav-link ${n.key === active ? 'is-active' : ''}">
        <i data-lucide="${n.icon}" class="w-4 h-4 shrink-0"></i><span>${n.label}</span>
      </a>`).join('');
    return `
    <div class="bg-[#064E3B] text-white border-b border-emerald-800/80 text-xs py-2 px-4 no-print">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        <div class="flex items-center justify-center sm:justify-start gap-2.5 min-w-0">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D97706] text-white shadow-sm whitespace-nowrap shrink-0">
            <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
            PSB 2026/2027
          </span>
          <p class="font-medium text-emerald-50 truncate">
            Pendaftaran Santri Baru Tahun Ajaran <strong>2026/2027 Resmi Dibuka</strong> <span class="text-amber-300 font-semibold">(Kuota Terbatas)</span>
          </p>
        </div>
        <div class="hidden md:flex items-center gap-3.5 text-xs text-emerald-100 shrink-0">
          <a href="status.html" class="hover:text-amber-300 font-semibold inline-flex items-center gap-1 whitespace-nowrap">
            <i data-lucide="search-check" class="w-3.5 h-3.5 text-amber-400"></i>Cek Status PSB
          </a>
          <span class="text-emerald-700">•</span>
          <a href="akun.html" class="hover:text-amber-300 font-semibold inline-flex items-center gap-1 whitespace-nowrap">
            <i data-lucide="user-round" class="w-3.5 h-3.5 text-amber-400"></i>Login Wali Santri
          </a>
          <span class="text-emerald-700">•</span>
          <a href="admin.html" class="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 font-bold inline-flex items-center gap-1 transition whitespace-nowrap">
            <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>Login Admin
          </a>
        </div>
      </div>
    </div>
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm no-print">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 min-h-[72px] flex items-center justify-between gap-2 xl:gap-3">
        <a href="index.html" class="flex items-center gap-2.5 group shrink-0">
          <img src="assets/images/logo-al-umm.png" alt="Logo Yayasan Al-Umm Tabalong" class="w-10 h-10 sm:w-11 sm:h-11 object-contain rounded-xl bg-white p-0.5 border border-emerald-100 shadow-sm shrink-0 group-hover:scale-105 transition-transform" />
          <div class="flex flex-col justify-center">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#D97706] leading-tight whitespace-nowrap">Portal Resmi PSB Online</span>
            <p class="text-sm sm:text-[15px] font-extrabold text-[#065F46] tracking-tight leading-snug whitespace-nowrap">YAYASAN AL-UMM TABALONG</p>
            <p class="text-[11px] text-slate-500 leading-tight hidden sm:block whitespace-nowrap">Murung Pudak, Kab. Tabalong — Kalsel</p>
          </div>
        </a>
        <nav class="hidden lg:flex items-center gap-0.5">${desktopLinks}</nav>
        <div class="flex items-center gap-2 shrink-0">
          <a href="index.html#formulir-pendaftaran" class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#065F46] hover:bg-[#064E3B] shadow-md shadow-emerald-900/15 transition-all whitespace-nowrap">
            <i data-lucide="file-spreadsheet" class="w-4 h-4 text-amber-300 shrink-0"></i><span>Isi Formulir PSB</span>
          </a>
          <button id="layout-menu-btn" class="lg:hidden p-2 rounded-xl border border-slate-200 hover:bg-slate-100" aria-label="Menu"><i data-lucide="menu" class="w-5 h-5"></i></button>
        </div>
      </div>
      <div id="layout-mobile" class="hidden lg:hidden border-t border-slate-200 bg-white px-4 py-3 grid grid-cols-2 gap-2">${mobileLinks}</div>
    </header>`;
  }

  function footer() {
    return `
    <footer class="bg-[#04382B] text-emerald-100 mt-16 no-print">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid gap-8 md:grid-cols-3 text-sm">
        <div>
          <div class="flex items-center gap-3 mb-3">
            <img src="assets/images/logo-al-umm.png" class="w-10 h-10 rounded-lg bg-white p-0.5" alt="Logo" />
            <p class="font-extrabold text-white">Yayasan Al-Umm Tabalong</p>
          </div>
          <p class="text-emerald-200/80 text-xs leading-relaxed">Jl. Ir. PHM. Noor, Gunung Batu, Kec. Murung Pudak, Kab. Tabalong, Kalimantan Selatan.</p>
        </div>
        <div>
          <p class="font-bold text-white mb-3">Layanan PSB</p>
          <ul class="space-y-1.5 text-xs">${NAV.map(n => `<li><a class="hover:text-amber-300" href="${n.href}">${n.label}</a></li>`).join('')}</ul>
        </div>
        <div>
          <p class="font-bold text-white mb-3">Kontak Panitia</p>
          <a href="https://wa.me/6281251002026" target="_blank" rel="noopener" class="inline-flex items-center gap-2 text-xs hover:text-amber-300"><i data-lucide="message-circle" class="w-4 h-4"></i>0812-5100-2026</a>
          <p class="mt-4 text-[11px] text-emerald-300/60"><a href="admin.html" class="hover:text-amber-300">Login Panitia</a></p>
        </div>
      </div>
      <div class="border-t border-emerald-800/70 text-center text-[11px] py-4 text-emerald-300/70">© 2026 Panitia PSB Yayasan Al-Umm Tabalong</div>
    </footer>`;
  }

  window.toast = function (message, type = 'info') {
    let wrap = document.getElementById('toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast-wrap';
      wrap.className = 'fixed bottom-5 right-5 z-[100] space-y-2 no-print';
      document.body.appendChild(wrap);
    }
    const colors = { success: 'bg-emerald-700', error: 'bg-rose-600', info: 'bg-slate-800' };
    const el = document.createElement('div');
    el.className = `toast-item ${colors[type] || colors.info} text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-xl max-w-sm`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => { el.classList.add('toast-out'); setTimeout(() => el.remove(), 300); }, 3200);
  };

  window.refreshIcons = () => window.lucide && window.lucide.createIcons();

  document.addEventListener('DOMContentLoaded', () => {
    const h = document.getElementById('site-header');
    if (h) h.outerHTML = header(h.dataset.active);
    const f = document.getElementById('site-footer');
    if (f) f.outerHTML = footer();
    const btn = document.getElementById('layout-menu-btn');
    if (btn) btn.addEventListener('click', () => document.getElementById('layout-mobile').classList.toggle('hidden'));
    refreshIcons();
  });
})();
