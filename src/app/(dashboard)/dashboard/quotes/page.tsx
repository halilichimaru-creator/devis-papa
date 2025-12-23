"use client";

import { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    Filter,
    ChevronRight,
    Download,
    Send,
    Trash2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';

interface Quote {
    id: string;
    number: string;
    object: string;
    notes?: string;
    date: string;
    total_ttc: number;
    status: string;
    clients: {
        name: string;
    };
}

export default function QuotesPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchQuotes = async () => {
            const { data, error } = await supabase
                .from('documents')
                .select(`
                    id, 
                    number, 
                    notes, 
                    date, 
                    total_ttc, 
                    status,
                    clients (name)
                `)
                .eq('type', 'quote')
                .order('created_at', { ascending: false });

            if (!error && data) {
                // @ts-ignore
                setQuotes(data);
            }
            setLoading(false);
        };

        fetchQuotes();
    }, []);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'accepted': return 'bg-green-100 text-green-700';
            case 'sent': return 'bg-blue-100 text-blue-700';
            case 'draft': return 'bg-gray-100 text-gray-700';
            case 'refused': return 'bg-red-100 text-red-700';
            default: return 'bg-muted text-muted-foreground';
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">Mes Devis</h1>
                    <p className="text-muted-foreground">Gérez vos propositions commerciales.</p>
                </div>
                <Link
                    href="/dashboard/quotes/new"
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold flex items-center gap-2 hover:opacity-90 transition-opacity w-fit"
                >
                    <Plus className="w-5 h-5" />
                    Nouveau Devis
                </Link>
            </div>

            <div className="bg-white border border-border rounded-[2.5rem] p-6 shadow-sm overflow-hidden">
                {/* Toolbar */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-grow">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher un client, un objet..."
                            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary transition-all outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="px-6 py-3 border border-border rounded-2xl font-bold flex items-center gap-2 hover:bg-muted transition-colors">
                        <Filter className="w-4 h-4" />
                        Filtres
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="px-4 py-4 font-bold text-sm text-muted-foreground">N° Devis</th>
                                <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Client</th>
                                <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Objet</th>
                                <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Date</th>
                                <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Montant TTC</th>
                                <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Statut</th>
                                <th className="px-4 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {quotes.map((quote) => (
                                <tr
                                    key={quote.id}
                                    className="hover:bg-muted/50 transition-all group cursor-pointer"
                                    onClick={() => router.push(`/dashboard/quotes/${quote.id}`)}
                                >
                                    <td className="px-4 py-5 font-bold text-sm">{quote.number}</td>
                                    <td className="px-4 py-5 font-medium text-sm">{quote.clients?.name}</td>
                                    <td className="px-4 py-5 text-sm">{quote.object || quote.notes || 'Aucun objet'}</td>
                                    <td className="px-4 py-5 text-sm text-muted-foreground">{new Date(quote.date).toLocaleDateString('fr-FR')}</td>
                                    <td className="px-4 py-5 font-black text-sm">{quote.total_ttc.toLocaleString('fr-FR')} €</td>
                                    <td className="px-4 py-5">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${getStatusStyle(quote.status)}`}>
                                            {quote.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-5 text-right">
                                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                                            <button className="p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-border text-muted-foreground hover:text-primary" title="Télécharger PDF">
                                                <Download className="w-4 h-4" />
                                            </button>
                                            <button className="p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-border text-muted-foreground hover:text-primary" title="Envoyer par email">
                                                <Send className="w-4 h-4" />
                                            </button>
                                            <button className="p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-border text-muted-foreground hover:text-red-500" title="Supprimer">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                            <div className="p-2 text-primary">
                                                <ChevronRight className="w-5 h-5" />
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
