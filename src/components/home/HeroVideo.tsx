/**
 * Video de fondo del hero (loop de 5 s, sin audio). Archivos en public/assets/video/.
 * El <video> se inserta como HTML literal (embed-snippet.html) para que `muted` y `autoplay`
 * vayan en el HTML del servidor: así los navegadores móviles lo reproducen sin esperar a React.
 */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function HeroVideo({ label }: { label: string }) {
  const html = `<video
  class="hero-loop"
  autoplay muted loop playsinline
  preload="metadata"
  poster="/assets/video/boss-dashboard-loop-poster.jpg"
  aria-label="${esc(label)}">
  <source src="/assets/video/boss-dashboard-loop-1080p.webm" type="video/webm">
  <source src="/assets/video/boss-dashboard-loop-720p.mp4" type="video/mp4" media="(max-width: 900px)">
  <source src="/assets/video/boss-dashboard-loop-1080p.mp4" type="video/mp4">
</video>`;
  return <div className="hero-media" dangerouslySetInnerHTML={{ __html: html }} />;
}
