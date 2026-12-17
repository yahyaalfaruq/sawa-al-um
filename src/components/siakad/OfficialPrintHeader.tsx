'use client';

import React from 'react';
import { QrCodeSvg } from './QrCodeSvg';

interface OfficialPrintHeaderProps {
  unitType: 'tk' | 'sd';
}

export function OfficialPrintHeader({ unitType }: OfficialPrintHeaderProps) {
  const unitTitle =
    unitType === 'tk'
      ? 'TK SAWA ISc • NPSN : 71134000'
      : 'SD SAWA ISLAMIC SCHOOL';

  return (
    <header className="border-b-[3px] border-double border-black pb-2.5 mb-4 flex items-center gap-3 text-black font-['Times_New_Roman',Times,serif]">
      <img
        loading="lazy"
        src="/images/logo-al-umm.png"
        width={64}
        height={64}
        alt="Logo Yayasan Al Umm Tabalong"
        className="w-16 h-16 object-contain shrink-0"
      />

      <div className="flex-1 text-center leading-tight">
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase">
          YAYASAN AL UMM TABALONG
        </p>
        <h2 className="text-base font-bold tracking-wide uppercase mt-0.5">
          {unitTitle}
        </h2>
        <p className="text-[9.5px] italic mt-0.5">
          Jl. Ir. P.H.M. Noor Gunung Batu RT.21, Kel. Belimbing, Kec. Murung Pudak, Kab. Tabalong, Prov. Kalimantan Selatan - Indonesia 71571
        </p>
        <p className="text-[9px] mt-0.5">
          Email : sawaistabalong@gmail.com | IG : @sawaislamicschool | YouTube : @SAWAISc
        </p>
      </div>

      <img
        loading="lazy"
        src="/images/logo-sawa.png"
        width={64}
        height={64}
        alt="Logo SAWA Islamic School"
        className="w-16 h-16 object-contain shrink-0"
      />
    </header>
  );
}

interface OfficialPrintFooterProps {
  verifyUrl: string;
  pageLabel: string;
}

export function OfficialPrintFooter({
  verifyUrl,
  pageLabel
}: OfficialPrintFooterProps) {
  return (
    <div className="border-t border-black pt-2 mt-5 flex items-center justify-between text-[9px] text-black font-['Times_New_Roman',Times,serif]">
      <div className="flex items-center gap-2">
        <QrCodeSvg value={verifyUrl} size={42} className="border-black p-0.5" />
        <div>
          <p className="font-bold uppercase">{pageLabel}</p>
          <p className="text-[8.5px]">
            Scan QR untuk verifikasi keaslian E-Rapor resmi SAWA Islamic School
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 opacity-80">
        <span className="italic">SAWA Islamic School • Tabalong</span>
        <img
          loading="lazy"
          src="/images/logo-sawa.png"
          width={22}
          height={22}
          alt="Watermark SAWA"
          className="w-5 h-5 object-contain"
        />
      </div>
    </div>
  );
}
