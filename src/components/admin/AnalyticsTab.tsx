import { useMemo, useState, useEffect } from 'react';
import { BarChart2, PieChart, TrendingUp, Users, Loader2 } from 'lucide-react';
import { DEFAULT_EVENTS } from '../../data/defaults';
import { getParticipants } from '../../api/participants.api';
import { useToast } from '../../hooks/useToast';
import type { Participant } from '../../types/participant.types';

export default function AnalyticsTab() {
    const events = DEFAULT_EVENTS;
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        getParticipants({ pageSize: 1000 })
            .then((res) => setParticipants(res.results))
            .catch(() => toast('Error', 'Failed to load data', 'error'))
            .finally(() => setIsLoading(false));
    }, [toast]);

    const stats = useMemo(() => {
        const validParticipants = participants.filter(p => p.events && p.events.length > 0);
        return {
            totalEvents: events.length,
            totalParticipants: participants.length,
            totalWinners: participants.filter((p) => p.isWinner).length,
            uniqueColleges: new Set(participants.map((p) => p.college || 'Unknown')).size,
            avgEventsPerParticipant: validParticipants.length > 0
                ? (validParticipants.reduce((sum, p) => sum + p.events.length, 0) / validParticipants.length).toFixed(1)
                : '0',
        };
    }, [events, participants]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Overview cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-4 rounded-xl text-center">
                    <Users className="w-6 h-6 text-primary mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats.totalParticipants}</div>
                    <div className="text-xs text-muted-foreground">Participants</div>
                </div>
                <div className="glass-card p-4 rounded-xl text-center">
                    <BarChart2 className="w-6 h-6 text-secondary mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats.totalEvents}</div>
                    <div className="text-xs text-muted-foreground">Events</div>
                </div>
                <div className="glass-card p-4 rounded-xl text-center">
                    <PieChart className="w-6 h-6 text-winner mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats.totalWinners}</div>
                    <div className="text-xs text-muted-foreground">Winners</div>
                </div>
                <div className="glass-card p-4 rounded-xl text-center">
                    <TrendingUp className="w-6 h-6 text-accent mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">{stats.uniqueColleges}</div>
                    <div className="text-xs text-muted-foreground">Colleges</div>
                </div>
            </div>

            {/* Event-wise participation */}
            <div className="glass-card p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4">Event-wise Participation</h3>
                <div className="space-y-3">
                    {events.map((ev) => {
                        const count = participants.filter(p => (p.events || []).includes(ev.id)).length;
                        const percentage = Math.min((count / ev.maxParticipants) * 100, 100);
                        return (
                            <div key={ev.id} className="flex items-center gap-4">
                                <div className="w-32 text-sm text-white truncate">{ev.title}</div>
                                <div className="flex-1 h-6 bg-glass rounded-full overflow-hidden relative">
                                    <div
                                        className="h-full bg-gradient-primary rounded-full transition-all duration-500"
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>
                                <div className="text-sm text-muted-foreground w-16 text-right">{count} / {ev.maxParticipants}</div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Category distribution */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-4">Category Distribution</h3>
                    <div className="space-y-3">
                        {[...new Set(events.map((e) => e.category))].map((cat) => (
                            <div key={cat} className="flex justify-between text-sm">
                                <span className="text-muted-foreground">{cat}</span>
                                <span className="text-white font-medium">
                                    {events.filter((e) => e.category === cat).length} event(s)
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="glass-card p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-4">Quick Stats</h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Average Events/Participant</span>
                            <span className="text-white font-medium">{stats.avgEventsPerParticipant}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Total Prize Pool</span>
                            <span className="text-winner font-medium">
                                {events.reduce((sum, e) => {
                                    const firstPrize = Array.isArray(e.prizes) ? e.prizes[0] : '';
                                    const amount = parseInt(firstPrize.replace(/[^0-9]/g, '')) || 0;
                                    return sum + amount;
                                }, 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 })}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Max Capacity</span>
                            <span className="text-white font-medium">{events.reduce((sum, e) => sum + e.maxParticipants, 0)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
