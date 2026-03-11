import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function downloadCertificatePdf(element: HTMLElement, participantName: string): Promise<void> {
    const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, 'PNG', 0, 0, width, height);

    const filename = participantName
        ? `${participantName.replace(/\s+/g, '_')}_Taarunyam_Certificate.pdf`
        : 'Taarunyam_Certificate.pdf';

    pdf.save(filename);
}

export async function downloadCertificatePng(element: HTMLElement, participantName: string): Promise<void> {
    const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const filename = participantName
        ? `${participantName.replace(/\s+/g, '_')}_Taarunyam_Certificate.png`
        : 'Taarunyam_Certificate.png';
    link.download = filename;
    link.href = imgData;
    link.click();
}
