"use client";

import { useState, useEffect } from 'react';
import {
    TrendingUp,
    Users,
    FileText,
    Clock,
    AlertCircle,
    Plus
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';

export default function DashboardPage() {
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [dashboardStats, setDashboardStats] = useState({
        revenue: 0,
        activeClients: 0,
        pendingQuotes: 0,
        unpaidInvoices: 0
    });
    const [recentDocs, setRecentDocs] = useState<any[]>([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);

            // 1. Fetch Stats
            const { data: quotes } = await supabase.from('documents').select('total_ttc, status, type');
            const { count: clientsCount } = await supabase.from('clients').select('*', { count: 'exact', head: true });

            let revenue = 0;
            let pending = 0;
            let unpaid = 0;

            quotes?.forEach(doc => {
                if (doc.type === 'invoice' && doc.status === 'paid') revenue += Number(doc.total_ttc);
                if (doc.type === 'quote' && doc.status === 'sent') pending++;
                if (doc.type === 'invoice' && doc.status !== 'paid') unpaid++;
            });

            setDashboardStats({
                revenue,
                activeClients: clientsCount || 0,
                pendingQuotes: pending,
                unpaidInvoices: unpaid
            });

            // 2. Fetch Recent Activities
            const { data: recent } = await supabase
                .from('documents')
                .select('id, number, type, status, total_ttc, date, notes')
                .order('created_at', { ascending: false })
                .limit(5);

            if (recent) setRecentDocs(recent);

            setLoading(false);
        };

        fetchDashboardData();
    }, []);

    const stats = [
        { label: 'Chiffre d\'Affaires', value: `${dashboardStats.revenue.toLocaleString('fr-FR')} €`, icon: TrendingUp, color: 'bg-secondary', trend: 'Total payé' },
        { label: 'Clients Actifs', value: dashboardStats.activeClients.toString(), icon: Users, color: 'bg-accent', trend: 'Total' },
        { label: 'Devis en cours', value: dashboardStats.pendingQuotes.toString(), icon: Clock, color: 'bg-orange-100', trend: 'Envoyés' },
        { label: 'Factures impayées', value: dashboardStats.unpaidInvoices.toString(), icon: AlertCircle, color: 'bg-red-100', trend: 'Action requise' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">Tableau de bord</h1>
                    <p className="text-muted-foreground">Bienvenue sur votre espace DyvaseDev.</p>
                </div>
                <div className="flex gap-4">
                    <Link
                        href="/dashboard/quotes/new"
                        className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
                    >
                        <Plus className="w-5 h-5" />
                        Nouveau Devis
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="p-6 bg-white border border-border rounded-3xl space-y-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center`}>
                                <stat.icon className="w-6 h-6 text-primary" />
                            </div>
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.trend.includes('+') ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>
                                {stat.trend}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                            <p className="text-2xl font-black">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white border border-border rounded-[2.5rem] p-8 space-y-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Activité Récente</h2>
                        <Link href="/dashboard/quotes" className="text-primary text-sm font-bold hover:underline">Voir tout</Link>
                    </div>
                    <div className="space-y-4">
                        {recentDocs.map((doc: any) => (
                            <div key={doc.id} className="flex items-center justify-between p-4 hover:bg-muted rounded-2xl transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 ${doc.type === 'quote' ? 'bg-secondary' : 'bg-accent'} rounded-xl flex items-center justify-center`}>
                                        <FileText className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-bold">{doc.number} {doc.notes ? `- ${doc.notes}` : ''}</p>
                                        <p className="text-xs text-muted-foreground">{doc.type === 'quote' ? 'Devis' : 'Facture'} • {new Date(doc.date).toLocaleDateString('fr-FR')}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-sm">{doc.total_ttc.toLocaleString('fr-FR')} €</p>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${doc.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {doc.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions / Tips */}
                <div className="bg-primary text-primary-foreground rounded-[2.5rem] p-8 space-y-6 flex flex-col justify-between overflow-hidden relative">
                    <div className="relative z-10">
                        <h2 className="text-xl font-bold mb-4">Gagnez du temps</h2>
                        <p className="text-primary-foreground/80 text-sm leading-relaxed mb-8">
                            Vous pouvez transformer n'importe quel devis accepté en facture en un seul clic. DyvaseDev s'occupe de tout le calcul.
                        </p>
                        <button className="px-6 py-3 bg-secondary text-primary rounded-full font-bold text-sm w-full">
                            Consulter l'aide
                        </button>
                    </div>
                    <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-white/10 blur-3xl rounded-full" />
                </div>
            </div>
        </div>
    );
}
