import { useState, useEffect } from 'react';
import { X, Save, User, Mail, Phone, School, BookOpen, Calendar } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { useToast } from '../../hooks/useToast';
import { getParticipants, updateParticipant } from '../../api/participants.api';
import type { Participant } from '../../types/participant.types';

export default function EditParticipantModal() {
    const isOpen = useAppStore((s) => s.isEditParticipantModalOpen);
    const editId = useAppStore((s) => s.editParticipantId);
    const closeEditModal = useAppStore((s) => s.closeEditParticipantModal);
    const { toast } = useToast();

    const [participant, setParticipant] = useState<Participant | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen && editId) {
            setIsLoading(true);
            getParticipants({ search: editId })
                .then((res) => {
                    const found = res.results.find((p) => p.id === editId);
                    if (found) setParticipant(found);
                    else toast('Error', 'Participant not found', 'error');
                })
                .catch(() => toast('Error', 'Failed to load participant data', 'error'))
                .finally(() => setIsLoading(false));
        } else {
            setParticipant(null);
        }
    }, [isOpen, editId]);

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!participant || !editId) return;

        const formData = new FormData(e.currentTarget);
        const payload = {
            name: formData.get('name') as string,
            email: formData.get('email') as string,
            mobile: formData.get('mobile') as string,
            college: formData.get('college') as string,
            course: formData.get('course') as string,
            year: formData.get('year') as Participant['year'],
        };

        setIsSaving(true);
        try {
            await updateParticipant(editId, payload);
            toast('Success', 'Participant details updated successfully', 'success');
            closeEditModal();
        } catch {
            toast('Error', 'Failed to update participant', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-lg rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                {/* Header */}
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                            <User className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white leading-tight">Edit Participant</h3>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider font-mono">{editId}</p>
                        </div>
                    </div>
                    <button onClick={closeEditModal} className="p-2 hover:bg-white/10 rounded-full text-muted-foreground hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {isLoading ? (
                    <div className="p-12 flex flex-col items-center justify-center gap-4 text-muted-foreground">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <p>Loading details...</p>
                    </div>
                ) : participant ? (
                    <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
                        <div className="space-y-4">
                            {/* Personal Info Group */}
                            <div className="space-y-3">
                                <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Personal Information</label>
                                <div className="grid grid-cols-1 gap-3">
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                        <input
                                            name="name"
                                            defaultValue={participant.name}
                                            placeholder="Full Name"
                                            className="w-full glass-input pl-10 h-10"
                                            required
                                        />
                                    </div>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                        <input
                                            name="email"
                                            type="email"
                                            defaultValue={participant.email}
                                            placeholder="Email Address"
                                            className="w-full glass-input pl-10 h-10"
                                            required
                                        />
                                    </div>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                        <input
                                            name="mobile"
                                            defaultValue={participant.mobile}
                                            placeholder="Mobile Number"
                                            className="w-full glass-input pl-10 h-10"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Academic Info Group */}
                            <div className="space-y-3">
                                <label className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Academic Information</label>
                                <div className="grid grid-cols-1 gap-3">
                                    <div className="relative">
                                        <School className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                        <input
                                            name="college"
                                            defaultValue={participant.college}
                                            placeholder="College/Institution"
                                            className="w-full glass-input pl-10 h-10"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="relative">
                                            <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                            <input
                                                name="course"
                                                defaultValue={participant.course}
                                                placeholder="Course"
                                                className="w-full glass-input pl-10 h-10"
                                                required
                                            />
                                        </div>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                            <select
                                                name="year"
                                                defaultValue={participant.year}
                                                className="w-full glass-input pl-10 h-10 appearance-none"
                                                required
                                            >
                                                <option value="1st Year">1st Year</option>
                                                <option value="2nd Year">2nd Year</option>
                                                <option value="3rd Year">3rd Year</option>
                                                <option value="4th Year">4th Year</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4 border-t border-white/5">
                            <button
                                type="button"
                                onClick={closeEditModal}
                                className="flex-1 py-2 rounded-lg bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex-2 py-2 px-8 rounded-lg bg-gradient-primary text-white font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                            >
                                {isSaving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><Save className="w-4 h-4" /> Save Changes</>}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="p-12 text-center text-muted-foreground">
                        Failed to load participant.
                    </div>
                )}
            </div>
        </div>
    );
}
