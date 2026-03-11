import QRCode from 'qrcode';

export async function generateQRDataUrl(certificateId: string): Promise<string> {
    const domain = import.meta.env.VITE_SITE_DOMAIN || window.location.origin;
    const verifyUrl = `${domain}/verify/${certificateId}`;
    return QRCode.toDataURL(verifyUrl, {
        width: 200,
        margin: 1,
        errorCorrectionLevel: 'H',
        color: { dark: '#1e3a5f', light: '#ffffff' },
    });
}
