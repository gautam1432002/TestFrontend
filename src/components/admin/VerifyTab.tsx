import { useState, useRef, useEffect } from 'react';
import { ShieldCheck, Camera, X, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { lookupParticipant } from '../../api/participants.api';
import jsQR from 'jsqr';

export default function VerifyTab() {
    const [manualId, setManualId] = useState('');
    const [scanning, setScanning] = useState(false);
    const [verifyResult, setVerifyResult] = useState<'valid' | 'invalid' | null>(null);
    const [verifiedName, setVerifiedName] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const requestRef = useRef<number>(0);

    const { toast } = useToast();

    const verifyCode = async (code: string) => {
        if (!code.trim()) return;
        setManualId(code);
        try {
            const res = await lookupParticipant(code);
            if (res.found && res.participant) {
                setVerifyResult('valid');
                setVerifiedName(res.participant.name);
                toast('Verified', `Authentic certificate for ${res.participant.name}`, 'success');
            } else {
                setVerifyResult('invalid');
                setVerifiedName(null);
                toast('Not Found', 'Certificate could not be verified', 'error');
            }
        } catch {
            setVerifyResult('invalid');
            setVerifiedName(null);
            toast('Error', 'Verification failed', 'error');
        }
    };

    const handleManualVerify = () => {
        verifyCode(manualId);
    };

    const tick = () => {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
            const canvas = canvasRef.current;
            if (canvas) {
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                canvas.height = videoRef.current.videoHeight;
                canvas.width = videoRef.current.videoWidth;
                if (ctx) {
                    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const code = jsQR(imageData.data, imageData.width, imageData.height, {
                        inversionAttempts: "dontInvert",
                    });
                    if (code && code.data.trim()) {
                        stopScanning();
                        verifyCode(code.data);
                        return;
                    }
                }
            }
        }
        requestRef.current = requestAnimationFrame(tick);
    };

    const startScanning = async () => {
        setVerifyResult(null);
        setVerifiedName(null);
        setManualId('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.setAttribute("playsinline", "true");
                videoRef.current.play();
                requestRef.current = requestAnimationFrame(tick);
            }
            setScanning(true);
            toast('Camera Active', 'Point at a QR code to scan', 'info');
        } catch {
            toast('Error', 'Camera access denied', 'error');
        }
    };

    const stopScanning = () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        if (videoRef.current?.srcObject) {
            const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
            tracks.forEach((t) => t.stop());
            videoRef.current.srcObject = null;
        }
        setScanning(false);
    };

    useEffect(() => {
        return () => { stopScanning(); };
    }, []);

    return (
        <div className="space-y-6">
            {/* Manual Verify */}
            <div className="glass-card p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-primary" /> Manual Verification
                </h3>
                <div className="flex gap-3">
                    <input
                        className="glass-input flex-1"
                        placeholder="Enter Certificate ID, User ID, or Email..."
                        value={manualId}
                        onChange={(e) => setManualId(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleManualVerify()}
                    />
                    <button onClick={handleManualVerify} className="px-6 py-3 bg-gradient-primary text-white rounded-lg font-medium">
                        Verify
                    </button>
                </div>

                {verifyResult === 'valid' && (
                    <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-3">
                        <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
                        <div>
                            <p className="font-semibold text-green-400">Certificate Verified ✓</p>
                            <p className="text-sm text-muted-foreground">Authentic certificate awarded to <strong className="text-green-300">{verifiedName}</strong>.</p>
                        </div>
                    </div>
                )}

                {verifyResult === 'invalid' && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
                        <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" />
                        <div>
                            <p className="font-semibold text-red-400">Certificate Not Found</p>
                            <p className="text-sm text-muted-foreground">The certificate ID could not be verified. It may be invalid or revoked.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* QR Scanner */}
            <div className="glass-card p-6 rounded-xl relative">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-primary" /> QR Code Scanner
                </h3>

                {/* Hidden canvas for image processing */}
                <canvas ref={canvasRef} className="hidden" />

                {!scanning ? (
                    <div className="text-center py-8">
                        <Camera className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground mb-4">Use your camera to scan a certificate QR code</p>
                        <button onClick={startScanning} className="px-6 py-3 bg-gradient-primary text-white rounded-lg font-medium">
                            Start Scanner
                        </button>
                    </div>
                ) : (
                    <div className="text-center">
                        <div className="relative inline-block rounded-xl overflow-hidden max-w-sm mx-auto border-2 border-primary/50">
                            <video ref={videoRef} className="w-full rounded-xl" autoPlay playsInline muted />
                            <div className="absolute inset-0 pointer-events-none">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-primary/50 rounded-xl">
                                    <div className="qr-frame-corner tl" />
                                    <div className="qr-frame-corner tr" />
                                    <div className="qr-frame-corner bl" />
                                    <div className="qr-frame-corner br" />
                                </div>
                            </div>
                        </div>
                        <button onClick={stopScanning} className="mt-4 px-6 py-2 bg-destructive text-white rounded-lg flex items-center gap-2 mx-auto">
                            <X className="w-4 h-4" /> Stop Scanner
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
