import { useEffect, useState, useRef } from 'react';
import { X, FileText } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { useToast } from '../../hooks/useToast';
import { DEFAULT_EVENTS, DEFAULT_CERT_SETTINGS } from '../../data/defaults';
import { generateQRDataUrl } from '../../utils/qrGenerator';
import { downloadCertificatePdf } from '../../utils/certificatePdf';
import ParticipationCertificate from '../certificates/ParticipationCertificate';
import WinnerCertificate from '../certificates/WinnerCertificate';
import type { Participant } from '../../types/participant.types';

export default function CertificatePreviewModal() {
    const isOpen = useAppStore((s) => s.isCertModalOpen);
    const certData = useAppStore((s) => s.certPreviewData);
    const closeCertModal = useAppStore((s) => s.closeCertModal);
    const { toast } = useToast();

    const [qrDataUrl, setQrDataUrl] = useState('');
    const certRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && certData?.participant?.certificateId) {
            generateQRDataUrl(certData.participant.certificateId).then(setQrDataUrl);
        }
    }, [isOpen, certData?.participant?.certificateId]);

    if (!isOpen || !certData || !certData.participant) return null;

    const participant = certData.participant as Participant;

    const event = DEFAULT_EVENTS.find((e) => e.id === certData.eventId) || DEFAULT_EVENTS[0];

    // Load dynamic settings from local storage
    const getSettings = () => {
        const saved = localStorage.getItem('taarunyam_cert_settings');
        return saved ? JSON.parse(saved) : DEFAULT_CERT_SETTINGS;
    };
    const certSettings = getSettings();

    const handleDownload = async () => {
        if (!certRef.current) return;
        toast('Processing...', 'Generating your certificate', 'info');
        try {
            await downloadCertificatePdf(certRef.current, participant.name);
            toast('Success', 'Certificate downloaded successfully', 'success');
        } catch {
            toast('Error', 'Failed to generate certificate', 'error');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md">
            <div className="flex flex-col items-center w-full max-w-5xl h-[95vh]">
                <div className="w-full flex justify-between items-center mb-4 px-4">
                    <h3 className="text-white text-xl font-bold">Certificate Preview</h3>
                    <div className="flex gap-3">
                        <button onClick={handleDownload} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex gap-2 items-center">
                            <FileText className="w-4 h-4" /> PDF
                        </button>
                        <button onClick={closeCertModal} className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 w-full overflow-auto flex justify-center items-start bg-gray-900 rounded-lg p-4 border border-gray-700">
                    <div ref={certRef} id="certificate-render-target" className="shadow-2xl origin-top transform scale-[0.5] md:scale-[0.6] lg:scale-[0.7] transition-transform">
                        {certData.type === 'winner' ? (
                            <WinnerCertificate
                                participant={participant}
                                event={event}
                                certSettings={certSettings}
                                qrDataUrl={qrDataUrl}
                            />
                        ) : (
                            <ParticipationCertificate
                                participant={participant}
                                event={event}
                                certSettings={certSettings}
                                qrDataUrl={qrDataUrl}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
