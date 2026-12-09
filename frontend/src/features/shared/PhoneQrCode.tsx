import { cn } from "@/lib/utils";

export const PUBLIC_SITE_URL = "https://rhaveen-sa.github.io/fieldproof-ai/";

// QR code (version 4, level M) for PUBLIC_SITE_URL with a 4-module quiet zone.
// Inline SVG, so it works offline. Made with segno and checked with an OpenCV decoder.
const QR_SIZE = 41;
const QR_PATH =
  "M4 4h7v1h-7zM12 4h5v1h-5zM18 4h1v1h-1zM21 4h1v1h-1zM23 4h2v1h-2zM27 4h1v1h-1zM30 4h7v1h-7zM4 5h1v1h-1zM10 5h1v1h-1zM13 5h1v1h-1zM15 5h1v1h-1zM17 5h2v1h-2zM20 5h2v1h-2zM24 5h1v1h-1zM26 5h1v1h-1zM30 5h1v1h-1zM36 5h1v1h-1zM4 6h1v1h-1zM6 6h3v1h-3zM10 6h1v1h-1zM14 6h1v1h-1zM18 6h1v1h-1zM21 6h2v1h-2zM25 6h2v1h-2zM30 6h1v1h-1zM32 6h3v1h-3zM36 6h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM10 7h1v1h-1zM13 7h1v1h-1zM17 7h3v1h-3zM23 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM30 7h1v1h-1zM32 7h3v1h-3zM36 7h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM10 8h1v1h-1zM12 8h1v1h-1zM15 8h1v1h-1zM18 8h1v1h-1zM20 8h1v1h-1zM22 8h1v1h-1zM25 8h1v1h-1zM27 8h1v1h-1zM30 8h1v1h-1zM32 8h3v1h-3zM36 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM12 9h2v1h-2zM15 9h1v1h-1zM25 9h2v1h-2zM28 9h1v1h-1zM30 9h1v1h-1zM36 9h1v1h-1zM4 10h7v1h-7zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM30 10h7v1h-7zM13 11h2v1h-2zM16 11h4v1h-4zM22 11h1v1h-1zM25 11h4v1h-4zM5 12h7v1h-7zM13 12h1v1h-1zM15 12h4v1h-4zM20 12h2v1h-2zM26 12h1v1h-1zM28 12h1v1h-1zM31 12h2v1h-2zM36 12h1v1h-1zM5 13h1v1h-1zM7 13h2v1h-2zM15 13h1v1h-1zM18 13h2v1h-2zM22 13h3v1h-3zM27 13h1v1h-1zM30 13h2v1h-2zM33 13h2v1h-2zM36 13h1v1h-1zM5 14h6v1h-6zM12 14h1v1h-1zM17 14h1v1h-1zM20 14h1v1h-1zM22 14h1v1h-1zM24 14h1v1h-1zM26 14h1v1h-1zM28 14h1v1h-1zM30 14h1v1h-1zM32 14h1v1h-1zM34 14h1v1h-1zM6 15h1v1h-1zM8 15h2v1h-2zM14 15h1v1h-1zM17 15h1v1h-1zM23 15h5v1h-5zM29 15h1v1h-1zM32 15h3v1h-3zM36 15h1v1h-1zM4 16h2v1h-2zM7 16h1v1h-1zM9 16h2v1h-2zM13 16h1v1h-1zM15 16h3v1h-3zM22 16h1v1h-1zM26 16h1v1h-1zM29 16h1v1h-1zM31 16h3v1h-3zM4 17h1v1h-1zM7 17h1v1h-1zM9 17h1v1h-1zM11 17h1v1h-1zM13 17h3v1h-3zM17 17h1v1h-1zM19 17h3v1h-3zM27 17h1v1h-1zM30 17h1v1h-1zM33 17h1v1h-1zM35 17h2v1h-2zM4 18h2v1h-2zM7 18h2v1h-2zM10 18h3v1h-3zM15 18h5v1h-5zM22 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM28 18h5v1h-5zM35 18h1v1h-1zM4 19h2v1h-2zM9 19h1v1h-1zM12 19h1v1h-1zM14 19h1v1h-1zM18 19h2v1h-2zM21 19h5v1h-5zM28 19h3v1h-3zM33 19h2v1h-2zM5 20h2v1h-2zM9 20h2v1h-2zM13 20h2v1h-2zM16 20h3v1h-3zM23 20h1v1h-1zM29 20h1v1h-1zM31 20h2v1h-2zM36 20h1v1h-1zM4 21h1v1h-1zM7 21h3v1h-3zM14 21h2v1h-2zM17 21h4v1h-4zM23 21h3v1h-3zM27 21h1v1h-1zM29 21h3v1h-3zM33 21h2v1h-2zM36 21h1v1h-1zM7 22h1v1h-1zM9 22h6v1h-6zM20 22h3v1h-3zM26 22h1v1h-1zM29 22h1v1h-1zM31 22h2v1h-2zM34 22h2v1h-2zM4 23h1v1h-1zM6 23h2v1h-2zM11 23h1v1h-1zM13 23h2v1h-2zM19 23h1v1h-1zM22 23h4v1h-4zM28 23h2v1h-2zM31 23h5v1h-5zM4 24h1v1h-1zM6 24h2v1h-2zM10 24h5v1h-5zM16 24h1v1h-1zM19 24h1v1h-1zM21 24h3v1h-3zM29 24h1v1h-1zM31 24h3v1h-3zM35 24h1v1h-1zM4 25h1v1h-1zM11 25h2v1h-2zM16 25h4v1h-4zM21 25h1v1h-1zM23 25h1v1h-1zM27 25h1v1h-1zM30 25h1v1h-1zM36 25h1v1h-1zM4 26h1v1h-1zM6 26h2v1h-2zM10 26h2v1h-2zM17 26h1v1h-1zM19 26h1v1h-1zM22 26h1v1h-1zM24 26h3v1h-3zM28 26h1v1h-1zM32 26h4v1h-4zM4 27h1v1h-1zM7 27h3v1h-3zM12 27h2v1h-2zM15 27h2v1h-2zM22 27h1v1h-1zM25 27h2v1h-2zM30 27h1v1h-1zM32 27h5v1h-5zM4 28h1v1h-1zM7 28h2v1h-2zM10 28h1v1h-1zM12 28h1v1h-1zM14 28h1v1h-1zM16 28h2v1h-2zM19 28h5v1h-5zM26 28h1v1h-1zM28 28h5v1h-5zM36 28h1v1h-1zM12 29h2v1h-2zM15 29h2v1h-2zM18 29h6v1h-6zM26 29h1v1h-1zM28 29h1v1h-1zM32 29h1v1h-1zM34 29h3v1h-3zM4 30h7v1h-7zM12 30h1v1h-1zM16 30h7v1h-7zM24 30h5v1h-5zM30 30h1v1h-1zM32 30h1v1h-1zM34 30h2v1h-2zM4 31h1v1h-1zM10 31h1v1h-1zM12 31h4v1h-4zM18 31h1v1h-1zM20 31h2v1h-2zM25 31h4v1h-4zM32 31h3v1h-3zM4 32h1v1h-1zM6 32h3v1h-3zM10 32h1v1h-1zM12 32h1v1h-1zM18 32h1v1h-1zM20 32h1v1h-1zM22 32h1v1h-1zM26 32h1v1h-1zM28 32h6v1h-6zM36 32h1v1h-1zM4 33h1v1h-1zM6 33h3v1h-3zM10 33h1v1h-1zM12 33h1v1h-1zM15 33h1v1h-1zM19 33h2v1h-2zM23 33h3v1h-3zM28 33h2v1h-2zM32 33h2v1h-2zM36 33h1v1h-1zM4 34h1v1h-1zM6 34h3v1h-3zM10 34h1v1h-1zM12 34h1v1h-1zM16 34h1v1h-1zM18 34h1v1h-1zM22 34h1v1h-1zM24 34h1v1h-1zM30 34h2v1h-2zM33 34h1v1h-1zM4 35h1v1h-1zM10 35h1v1h-1zM12 35h2v1h-2zM15 35h1v1h-1zM19 35h2v1h-2zM22 35h1v1h-1zM25 35h2v1h-2zM29 35h2v1h-2zM32 35h1v1h-1zM34 35h1v1h-1zM4 36h7v1h-7zM15 36h2v1h-2zM21 36h1v1h-1zM26 36h3v1h-3zM31 36h1v1h-1zM35 36h1v1h-1z";

export function PhoneQrSvg({ size = 160, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
      width={size}
      height={size}
      role="img"
      aria-label={`QR code for ${PUBLIC_SITE_URL}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={QR_SIZE} height={QR_SIZE} fill="#FFFFFF" />
      <path fill="#0A0A0A" d={QR_PATH} />
    </svg>
  );
}

/** QR card for big screens: a judge scans it and opens the public site on their phone. */
export function PhoneQrCard({ className, size = 132 }: { className?: string; size?: number }) {
  return (
    <div
      data-testid="phone-qr"
      className={cn("flex items-center gap-4 border border-border bg-surface-elevated p-4", className)}
    >
      <PhoneQrSvg size={size} className="shrink-0" />
      <div className="min-w-0">
        <p className="fp-label text-ink-muted">On a laptop?</p>
        <p className="mt-1 text-lg font-bold leading-snug text-ink">Scan to try it on your phone</p>
        <p className="mt-1 break-all font-mono text-xs text-ink-muted">rhaveen-sa.github.io/fieldproof-ai</p>
      </div>
    </div>
  );
}
