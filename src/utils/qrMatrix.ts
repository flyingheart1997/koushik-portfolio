import QRCode from 'qrcode';

export interface QrMatrix {
  /** Modules per side, excluding the quiet zone. */
  size: number;
  isDark: (row: number, col: number) => boolean;
}

/** Encodes `text` as a QR matrix (medium error correction) that the UI can draw as SVG. */
export function createQrMatrix(text: string): QrMatrix {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  return {
    size: modules.size,
    isDark: (row, col) => modules.get(row, col) === 1,
  };
}
