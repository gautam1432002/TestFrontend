import { useState } from 'react';
import { Edit, Trash, ArrowUp, ArrowDown, Plus, X } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { DEFAULT_EVENTS } from '../../data/defaults';
import type { TEvent } from '../../types/event.types';

function getIcon(name: string) {
    const iconName = name.charAt(0).toUpperCase() + name.slice(1).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const Icon = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[iconName];
    return Icon || LucideIcons.Code;
}

export default function EventsTab() {
    const [events, setEvents] = useState<TEvent[]>([...DEFAULT_EVENTS]);
    const [editing, setEditing] = useState<TEvent | null>(null);
    const [showEditor, setShowEditor] = useState(false);
    const { toast } = useToast();

    const openEditor = (ev?: TEvent) => {
        setEditing(ev || null);
        setShowEditor(true);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const data: TEvent = {
            id: editing?.id || `${(fd.get('title') as string).toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
            title: fd.get('title') as string,
            category: fd.get('category') as string,
            description: fd.get('description') as string,
            icon: (fd.get('icon') as string) || 'code',
            maxParticipants: parseInt(fd.get('maxParticipants') as string) || 50,
            eventDate: fd.get('eventDate') as string,
            prizes: (fd.get('prizes') as string).split(',').map((s) => s.trim()).filter(Boolean),
            isActive: true,
            order: editing?.order || events.length + 1,
        };

        if (editing) {
            setEvents((prev) => prev.map((ev) => (ev.id === editing.id ? data : ev)));
            toast('Success', `Event "${data.title}" updated`, 'success');
        } else {
            setEvents((prev) => [...prev, data]);
            toast('Success', `Event "${data.title}" added`, 'success');
        }
        setShowEditor(false);
        setEditing(null);
    };

    const handleDelete = (id: string) => {
        if (confirm('Delete this event?')) {
            setEvents((prev) => prev.filter((e) => e.id !== id));
            toast('Success', 'Event deleted', 'success');
        }
    };

    const moveEvent = (id: string, dir: 'up' | 'down') => {
        const idx = events.findIndex((e) => e.id === id);
        if (idx === -1) return;
        const arr = [...events];
        if (dir === 'up' && idx > 0) [arr[idx], arr[idx - 1]] = [arr[idx - 1], arr[idx]];
        if (dir === 'down' && idx < arr.length - 1) [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
        setEvents(arr);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <button onClick={() => openEditor()} className="flex items-center gap-2 px-4 py-2 bg-gradient-primary text-white rounded-lg text-sm">
                    <Plus className="w-4 h-4" /> Add Event
                </button>
            </div>

            {events.length === 0 ? (
                <div className="glass-card p-12 rounded-xl text-center flex flex-col items-center justify-center border border-white/5 shadow-xl">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                        <LucideIcons.AlertCircle className="w-8 h-8 text-muted-foreground opacity-50" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Events Configured</h3>
                    <p className="text-muted-foreground max-w-sm">
                        There are currently no events registered for the championship. Click "Add Event" above to create the first one.
                    </p>
                </div>
            ) : (
                events.map((ev, idx) => {
                    const Icon = getIcon(ev.icon || 'code');
                    return (
                        <div key={ev.id} className="glass-card p-4 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/20 rounded"><Icon className="w-5 h-5 text-primary" /></div>
                                    <div>
                                        <h4 className="font-semibold text-white">{ev.title}</h4>
                                        <p className="text-xs text-muted-foreground">
                                            {ev.category} • {new Date(ev.eventDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-400 mt-2 line-clamp-2">{ev.description}</p>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => openEditor(ev)} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded flex items-center gap-1">
                                    <Edit className="w-3 h-3" /> Edit
                                </button>
                                <button onClick={() => handleDelete(ev.id)} className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded flex items-center gap-1">
                                    <Trash className="w-3 h-3" /> Delete
                                </button>
                                <button onClick={() => moveEvent(ev.id, 'up')} disabled={idx === 0}
                                    className={`px-2 py-1.5 bg-gray-600 text-white text-sm rounded ${idx === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-700'}`}>
                                    <ArrowUp className="w-3 h-3" />
                                </button>
                                <button onClick={() => moveEvent(ev.id, 'down')} disabled={idx === events.length - 1}
                                    className={`px-2 py-1.5 bg-gray-600 text-white text-sm rounded ${idx === events.length - 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-700'}`}>
                                    <ArrowDown className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    );
                })
            )}

            {showEditor && (
                <div className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-lg rounded-xl p-6 relative" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => { setShowEditor(false); setEditing(null); }} className="absolute right-4 top-4 text-muted-foreground hover:text-white">
                            <X />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-4">{editing ? 'Edit Event' : 'Add New Event'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <input name="title" defaultValue={editing?.title || ''} required placeholder="Event Title" className="w-full glass-input" />
                            <select name="category" defaultValue={editing?.category || 'Programming'} className="w-full glass-select">
                                <option>Programming</option>
                                <option>Knowledge</option>
                                <option>Innovation</option>
                                <option>Web Development</option>
                                <option>Problem Solving</option>
                                <option>Artificial Intelligence</option>
                                <option>Other</option>
                            </select>
                            <textarea name="description" defaultValue={editing?.description || ''} required placeholder="Description" rows={3} className="w-full glass-input" />
                            <div className="grid grid-cols-2 gap-3">
                                <input name="icon" defaultValue={editing?.icon || ''} placeholder="Lucide icon (e.g. code)" className="glass-input" />
                                <input name="maxParticipants" type="number" defaultValue={editing?.maxParticipants || 50} className="glass-input" />
                            </div>
                            <input name="eventDate" type="datetime-local" defaultValue={editing?.eventDate?.substring(0, 16) || ''} required className="w-full glass-input" />
                            <input name="prizes" defaultValue={Array.isArray(editing?.prizes) ? editing.prizes.join(', ') : (editing?.prizes || '')} placeholder="Prizes (comma separated)" className="w-full glass-input" />
                            <button type="submit" className="w-full bg-gradient-primary text-white font-semibold py-2.5 rounded-lg">
                                {editing ? 'Update Event' : 'Add Event'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
