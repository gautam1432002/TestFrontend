import { useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { DEFAULT_SITE_SETTINGS } from '../../data/defaults';
import { AlignLeft, Info, Copyright, Save } from 'lucide-react';

export default function FooterTab() {
    const [footerData, setFooterData] = useState(DEFAULT_SITE_SETTINGS.footer);
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setFooterData({
            description: fd.get('description') as string,
            extraInfo: fd.get('extraInfo') as string,
            copyright: fd.get('copyright') as string,
        });
        toast('Success', 'Footer content updated', 'success');
    };

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-white glow-text">Footer Content</h2>
                    <p className="text-muted-foreground mt-1 text-sm">Update the descriptions and copyright info shown at the bottom of the landing page</p>
                </div>
            </div>

            <div className="glass-card p-8 rounded-2xl border border-white/5 shadow-2xl backdrop-blur-md">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-white/80 flex items-center gap-2">
                                <AlignLeft className="w-4 h-4 text-primary" />
                                Main Description
                            </label>
                            <textarea
                                name="description"
                                defaultValue={footerData.description}
                                rows={4}
                                className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none placeholder:text-white/20 custom-scrollbar resize-none"
                                placeholder="The Ultimate Tech Championship..."
                            />
                        </div>

                        {/* Extra Info */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-white/80 flex items-center gap-2">
                                <Info className="w-4 h-4 text-primary" />
                                Additional Information
                            </label>
                            <textarea
                                name="extraInfo"
                                defaultValue={footerData.extraInfo}
                                rows={4}
                                className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none placeholder:text-white/20 custom-scrollbar resize-none"
                                placeholder="Organized by..."
                            />
                        </div>
                    </div>

                    {/* Copyright */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-white/80 flex items-center gap-2">
                            <Copyright className="w-4 h-4 text-primary" />
                            Copyright Text
                        </label>
                        <input
                            name="copyright"
                            defaultValue={footerData.copyright}
                            className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none placeholder:text-white/20"
                            placeholder="© 2025 TAARUNYAM"
                        />
                    </div>

                    <div className="pt-4 border-t border-white/10 flex justify-end">
                        <button type="submit" className="bg-gradient-primary text-white px-8 py-3 rounded-xl font-bold shadow-glow hover:shadow-glow-accent transition-all flex items-center gap-2">
                            <Save className="w-4 h-4" />
                            Save Footer Config
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
