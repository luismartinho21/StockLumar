import QRCode from 'qrcode';

export async function generateQrCodeDataUrl(text: string): Promise<string> {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      width: 350,
      margin: 2,
      color: {
        dark: '#0f172a', // slate-900
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    });
    return dataUrl;
  } catch (err) {
    console.error('Erro ao gerar QR Code:', err);
    throw err;
  }
}

export function getItemQrPayload(item: { code: string; id: string; name: string; costPrice: number; type: string }): string {
  // Se estivermos no browser, criamos URL de acesso direto
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/?tab=items&search=${encodeURIComponent(item.code)}`;
  }
  return `STOCKLUMAR:${item.type}:${item.code}:${item.id}`;
}
