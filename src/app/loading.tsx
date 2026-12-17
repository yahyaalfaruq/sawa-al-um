export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman"
      className="min-h-[75vh] flex flex-col items-center justify-center bg-white px-6 text-center"
    >
      <div className="w-16 h-16 rounded-xl bg-white p-1.5 border border-stone-200 shadow-sm flex items-center justify-center">
        <img
          loading="lazy"
          src="/images/logo-sawa.png"
          width={56}
          height={56}
          alt="Logo SAWA ISC Yayasan Al Umm Tabalong"
          className="w-full h-full object-contain"
        />
      </div>
      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.22em] text-[#D97706]">
        SAWA ISC • Yayasan Al Umm Tabalong
      </p>
      <div className="mt-4 w-36 h-[2px] bg-stone-200 rounded-full overflow-hidden" aria-hidden="true">
        <div className="w-2/5 h-full bg-[#064E3B] rounded-full sawa-loader-bar" />
      </div>
      <p className="mt-2.5 text-xs text-slate-500">Memuat halaman...</p>
    </div>
  );
}
