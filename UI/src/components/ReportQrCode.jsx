import { useMemo } from 'react';
import zxing from '@zxing/library/cjs/index.js';
const { BarcodeFormat, QRCodeWriter } = zxing;

// ZXing includes the four-module quiet zone around the code.
export default function ReportQrCode({ value, size = 220 }) {
  const { path, width } = useMemo(() => {
    const matrix = new QRCodeWriter().encode(value, BarcodeFormat.QR_CODE, 0, 0, new Map());
    let path = '';
    for (let y = 0; y < matrix.getHeight(); y++) {
      for (let x = 0; x < matrix.getWidth(); x++) {
        if (matrix.get(x, y)) path += `M${x} ${y}h1v1h-1z`;
      }
    }
    return { path, width: matrix.getWidth() };
  }, [value]);
  return <svg role="img" aria-label="Scannable health report QR code" width={size} height={size}
    viewBox={`0 0 ${width} ${width}`} shapeRendering="crispEdges">
    <rect width={width} height={width} fill="white" /><path d={path} fill="black" />
  </svg>;
}
