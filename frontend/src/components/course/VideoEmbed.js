'use client';

/**
 * Extract a YouTube video id from the common URL shapes.
 * Returns null for anything that is not a YouTube link.
 */
export function youtubeId(url) {
  if (!url) return null;
  const match = String(url).match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/,
  );
  return match ? match[1] : null;
}

export function VideoEmbed({ url, title }) {
  const id = youtubeId(url);
  if (!id) return null;

  return (
    <div className="overflow-hidden rounded-input border border-[#ded7cd] bg-black shadow-card">
      <div className="relative aspect-video w-full">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={title ?? 'Lesson video'}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  );
}
