"use client";

import { useState, useEffect } from 'react';
import { Plus, Search, Filter, ChevronRight, Download, Send, Trash2, Receipt } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';

interface Invoice {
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

export default function InvoicesPage() {
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchInvoices = async () => {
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
                .eq('type', 'invoice')
                .order('created_at', { ascending: false });

            if (!error && data) {
                // @ts-ignore
                setInvoices(data);
            }
            setLoading(false);
        };

        fetchInvoices();
    }, []);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-700';
            case 'sent': return 'bg-blue-100 text-blue-700';
            case 'overdue': return 'bg-red-100 text-red-700';
            default: return 'bg-muted text-muted-foreground';
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight tracking-tight">Mes Factures</h1>
                    <p className="text-muted-foreground">Suivez vos paiements et votre trésorerie.</p>
                </div>
                <button
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold flex items-center gap-2 hover:opacity-90 transition-opacity w-fit opacity-50 cursor-not-allowed"
                    title="Générez une facture depuis un devis"
                >
                    <Plus className="w-5 h-5" />
                    Nouvelle Facture
                </button>
            </div>

            <div className="bg-white border border-border rounded-[2.5rem] p-6 shadow-sm overflow-hidden">
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-grow">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Rechercher une facture..."
                            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-border bg-muted/30 focus:bg-white transition-all outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="py-20 text-center italic text-muted-foreground">Chargement des factures...</div>
                    ) : invoices.length === 0 ? (
                        <div className="py-20 text-center space-y-4">
                            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto text-muted-foreground">
                                <Receipt className="w-8 h-8" />
                            </div>
                            <p className="font-bold text-muted-foreground">Aucune facture pour le moment.</p>
                            <p className="text-sm text-muted-foreground">Transformez un devis accepté en facture pour commencer.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-border">
                                    <th className="px-4 py-4 font-bold text-sm text-muted-foreground">N° Facture</th>
                                    <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Client</th>
                                    <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Date</th>
                                    <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Montant TTC</th>
                                    <th className="px-4 py-4 font-bold text-sm text-muted-foreground">Statut</th>
                                    <th className="px-4 py-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {invoices.map((invoice) => (
                                    <tr
                                        key={invoice.id}
                                        className="hover:bg-muted/50 transition-all group cursor-pointer"
                                        onClick={() => router.push(`/dashboard/quotes/${invoice.id}`)}
                                    >
                                        <td className="px-4 py-5 font-bold text-sm">{invoice.number}</td>
                                        <td className="px-4 py-5 font-medium text-sm">{invoice.clients?.name}</td>
                                        <td className="px-4 py-5 text-sm text-muted-foreground">{new Date(invoice.date).toLocaleDateString('fr-FR')}</td>
                                        <td className="px-4 py-5 font-black text-sm">{invoice.total_ttc.toLocaleString('fr-FR')} €</td>
                                        <td className="px-4 py-5">
                                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${getStatusStyle(invoice.status)}`}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-5 text-right">
                                            <ChevronRight className="w-5 h-5 text-primary ml-auto" />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
