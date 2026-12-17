'use client';

import React from 'react';
import { Calendar, ExternalLink, Film, ImageIcon, Trash2 } from 'lucide-react';
import { StudentMediaLog } from '@/lib/students-mock';

function getEmbedUrl(rawUrl: string): { type: 'iframe' | 'video' | 'link'; src: string } {
  const url = rawUrl.trim();
  // YouTube watch / youtu.be / shorts
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }

  // Google Drive file preview
  const gdMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gdMatch?.[1]) {
    return { type: 'iframe', src: `https://drive.google.com/file/d/${gdMatch[1]}/preview` };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: 'video', src: url };
  }

  return { type: 'link', src: url };
}

interface MediaPreviewCardProps {
  item: StudentMediaLog;
  studentName?: string;
  onDelete?: (id: string) => void;
}

export function MediaPreviewCard({ item, studentName, onDelete }: MediaPreviewCardProps) {
  const videoEmbed = item.kind === 'video' ? getEmbedUrl(item.mediaUrl) : null;

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      {/* Media Area */}
      <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] aspect-video relative overflow-hidden">
        {item.kind === 'foto' ? (
          <img
            loading="lazy"
            src={item.mediaUrl}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : videoEmbed?.type === 'iframe' ? (
          <iframe
            src={videoEmbed.src}
            title={item.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : videoEmbed?.type === 'video' ? (
          <video src={videoEmbed.src} controls className="w-full h-full object-cover bg-black" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center gap-2">
            <Film className="w-8 h-8 text-[#065F46]" strokeWidth={1.5} />
            <a
              href={item.mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] hover:underline"
            >
              <span>Buka Tautan Video</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#065F46]">
            {item.kind === 'foto' ? (
              <ImageIcon className="w-3 h-3" strokeWidth={1.5} />
            ) : (
              <Film className="w-3 h-3" strokeWidth={1.5} />
            )}
            <span>{item.category}</span>
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] text-[#475569] tabular-nums">
            <Calendar className="w-3 h-3" strokeWidth={1.5} />
            <span>{item.date}</span>
          </span>
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#0F172A] leading-snug">{item.title}</h3>
          {studentName && (
            <p className="text-xs font-medium text-[#D97706] mt-0.5">{studentName}</p>
          )}
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">{item.observation}</p>

        <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#475569]">
          <span>Observer: {item.authorName}</span>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="inline-flex items-center gap-1 text-rose-700 hover:underline font-medium"
            >
              <Trash2 className="w-3 h-3" strokeWidth={1.5} />
              <span>Hapus</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
