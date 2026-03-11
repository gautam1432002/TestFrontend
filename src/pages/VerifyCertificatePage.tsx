import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle, XCircle, Loader2, ArrowLeft } from 'lucide-react';
import { verifyCertificate } from '../api/certificates.api';
import type { CertificateVerifyResponse } from '../types/certificate.types';

export default function VerifyCertificatePage() {
    const { qrToken } = useParams<{ qrToken: string }>();
    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<CertificateVerifyResponse | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!qrToken) {
            setLoading(false);
            setError(true);
            return;
        }
        verifyCertificate(qrToken)
            .then((data) => { setResult(data); setLoading(false); })
            .catch(() => { setError(true); setLoading(false); });
    }, [qrToken]);

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="glass-card max-w-md w-full p-8 rounded-2xl text-center">
                <div className="flex items-center justify-center gap-2 mb-6">
                    <ShieldCheck className="w-8 h-8 text-primary" />
                    <h1 className="text-2xl font-bold text-white">Certificate Verification</h1>
                </div>

                {loading && (
                    <div className="flex flex-col items-center gap-4 py-10">
                        <Loader2 className="w-12 h-12 text-primary animate-spin" />
                        <p className="text-muted-foreground">Verifying certificate...</p>
                    </div>
                )}

                {!loading && result && result.isValid && (
                    <div className="space-y-4 text-left">
                        <div className="flex items-center gap-3 bg-green-500/10 p-4 rounded-lg border border-green-500/30">
                            <CheckCircle className="w-8 h-8 text-green-400" />
                            <div>
                                <p className="font-bold text-green-400 text-lg">Certificate Verified ✓</p>
                                <p className="text-sm text-muted-foreground">This certificate is authentic</p>
                            </div>
                        </div>
                        <div className="space-y-3 glass-card p-4 rounded-lg">
                            <div><span className="text-muted-foreground text-sm">Participant</span><p className="text-white font-semibold">{result.participant.name}</p></div>
                            <div><span className="text-muted-foreground text-sm">College</span><p className="text-white">{result.participant.college}</p></div>
                            <div><span className="text-muted-foreground text-sm">Event</span><p className="text-white">{result.event.title}</p></div>
                            <div><span className="text-muted-foreground text-sm">Type</span><p className="text-white capitalize">{result.type}</p></div>
                            <div><span className="text-muted-foreground text-sm">Issued</span><p className="text-white">{new Date(result.issuedAt).toLocaleDateString()}</p></div>
                        </div>
                    </div>
                )}

                {!loading && (error || (result && !result.isValid)) && (
                    <div className="flex flex-col items-center gap-3 py-6">
                        <XCircle className="w-16 h-16 text-red-400" />
                        <p className="font-bold text-red-400 text-lg">Certificate Not Found</p>
                        <p className="text-sm text-muted-foreground">This certificate could not be verified. It may be invalid or revoked.</p>
                    </div>
                )}

                <Link to="/" className="inline-flex items-center gap-2 mt-6 text-primary hover:text-primary-glow transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Return to Home
                </Link>
            </div>
        </div>
    );
}
