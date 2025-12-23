"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Download, Send, Receipt, CheckCircle, XCircle, Loader2, Printer } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';

export default function QuoteDetailPage() {
    const params = useParams();
    const router = useRouter();
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [quote, setQuote] = useState<any>(null);
    const [items, setItems] = useState<any[]>([]);

    useEffect(() => {
        const fetchQuote = async () => {
            const { data: quoteData, error: quoteError } = await supabase
                .from('documents')
                .select(`
                    *,
                    clients (name, email, address, phone)
                `)
                .eq('id', params.id)
                .single();

            if (quoteError) {
                console.error(quoteError);
                return;
            }

            const { data: itemsData } = await supabase
                .from('document_items')
                .select('*')
                .eq('document_id', params.id)
                .order('sort_order', { ascending: true });

            setQuote(quoteData);
            setItems(itemsData || []);
            setLoading(false);
        };

        fetchQuote();
    }, [params.id]);

    const updateStatus = async (newStatus: string) => {
        const { error } = await supabase
            .from('documents')
            .update({ status: newStatus })
            .eq('id', params.id);

        if (!error) {
            setQuote({ ...quote, status: newStatus });
        }
    };

    if (loading) return <div className="py-20 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-20" /></div>;
    if (!quote) return <div className="py-20 text-center font-bold">Devis introuvable.</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header / Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/quotes" className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-border transition-all">
                        <ArrowLeft className="w-5 h-5 text-muted-foreground" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight">{quote.number}</h1>
                        <p className="text-sm text-muted-foreground font-medium">{quote.notes || 'Sans objet'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="px-4 py-2 border border-border bg-white rounded-full font-bold text-sm flex items-center gap-2 hover:bg-muted transition-colors">
                        <Printer className="w-4 h-4" /> Imprimer
                    </button>
                    <button className="px-4 py-2 border border-border bg-white rounded-full font-bold text-sm flex items-center gap-2 hover:bg-muted transition-colors text-primary border-primary/20">
                        <Send className="w-4 h-4" /> Envoyer
                    </button>
                    <button className="px-6 py-2 bg-primary text-primary-foreground rounded-full font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity">
                        <Receipt className="w-4 h-4" /> Facturer
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Document View */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white border border-border rounded-[2.5rem] p-12 shadow-sm min-h-[800px] flex flex-col justify-between">
                        <div className="space-y-12">
                            {/* Company Branding placeholder */}
                            <div className="flex justify-between items-start">
                                <div className="space-y-4">
                                    <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white text-2xl font-black italic">
                                        D
                                    </div>
                                    <div className="text-sm">
                                        <p className="font-black text-lg">Votre Entreprise</p>
                                        <p className="text-muted-foreground whitespace-pre-line">123 Rue de la Réussite\n75000 Paris</p>
                                    </div>
                                </div>
                                <div className="text-right space-y-2">
                                    <h2 className="text-4xl font-black text-primary uppercase italic tracking-tighter">Devis</h2>
                                    <p className="font-bold">{quote.number}</p>
                                    <p className="text-sm text-muted-foreground">{new Date(quote.date).toLocaleDateString('fr-FR')}</p>
                                </div>
                            </div>

                            {/* Client Info */}
                            <div className="grid grid-cols-2 gap-8">
                                <div className="p-6 bg-secondary/20 rounded-3xl space-y-2">
                                    <p className="text-[10px] font-black uppercase text-secondary-foreground/60 tracking-widest">Client</p>
                                    <p className="font-bold text-lg">{quote.clients?.name}</p>
                                    <p className="text-sm text-muted-foreground whitespace-pre-line">{quote.clients?.address}</p>
                                    <p className="text-sm text-muted-foreground">{quote.clients?.email}</p>
                                </div>
                                <div className="flex items-end justify-end text-right">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Validité</p>
                                        <p className="font-bold italic">30 jours</p>
                                    </div>
                                </div>
                            </div>

                            {/* Items Table */}
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b-2 border-primary/10">
                                        <th className="py-4 text-left font-black text-xs uppercase tracking-widest text-muted-foreground">Description</th>
                                        <th className="py-4 text-center font-black text-xs uppercase tracking-widest text-muted-foreground">Qté</th>
                                        <th className="py-4 text-right font-black text-xs uppercase tracking-widest text-muted-foreground">Prix U. HT</th>
                                        <th className="py-4 text-right font-black text-xs uppercase tracking-widest text-muted-foreground">Total HT</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {items.map((item, i) => (
                                        <tr key={i}>
                                            <td className="py-5 font-medium">{item.description}</td>
                                            <td className="py-5 text-center font-bold italic">{item.quantity}</td>
                                            <td className="py-5 text-right font-medium">{item.unit_price.toLocaleString('fr-FR')} €</td>
                                            <td className="py-5 text-right font-black">{(item.quantity * item.unit_price).toLocaleString('fr-FR')} €</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Totals Box */}
                        <div className="pt-12 border-t border-dashed border-border flex justify-end">
                            <div className="w-72 space-y-3 bg-muted/30 p-8 rounded-3xl">
                                <div className="flex justify-between text-sm font-bold">
                                    <span className="text-muted-foreground">Sous-total HT</span>
                                    <span>{quote.total_ht.toLocaleString('fr-FR')} €</span>
                                </div>
                                <div className="flex justify-between text-sm font-bold">
                                    <span className="text-muted-foreground">TVA (20%)</span>
                                    <span>{(quote.total_ttc - quote.total_ht).toLocaleString('fr-FR')} €</span>
                                </div>
                                <div className="flex justify-between items-end pt-3 border-t border-primary/10">
                                    <span className="font-black text-xs uppercase tracking-widest">Total TTC</span>
                                    <span className="text-3xl font-black text-primary">{quote.total_ttc.toLocaleString('fr-FR')} €</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white border border-border rounded-[2.5rem] p-8 space-y-6 shadow-sm">
                        <h2 className="text-xl font-bold">Statut du Devis</h2>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => updateStatus('accepted')}
                                className={`w-full py-4 rounded-2xl border-2 flex items-center justify-between px-6 transition-all ${quote.status === 'accepted' ? 'border-green-500 bg-green-50 text-green-700' : 'border-border hover:border-green-200'}`}
                            >
                                <span className="font-bold">Accepté</span>
                                <CheckCircle className={`w-5 h-5 ${quote.status === 'accepted' ? 'text-green-500' : 'text-muted-foreground'}`} />
                            </button>
                            <button
                                onClick={() => updateStatus('refused')}
                                className={`w-full py-4 rounded-2xl border-2 flex items-center justify-between px-6 transition-all ${quote.status === 'refused' ? 'border-red-500 bg-red-50 text-red-700' : 'border-border hover:border-red-200'}`}
                            >
                                <span className="font-bold">Refusé</span>
                                <XCircle className={`w-5 h-5 ${quote.status === 'refused' ? 'text-red-500' : 'text-muted-foreground'}`} />
                            </button>
                        </div>
                    </div>

                    <div className="bg-secondary/30 rounded-[2.5rem] p-8 space-y-4 shadow-inner">
                        <h3 className="font-black text-xs uppercase tracking-widest text-primary/50">Notes Historique</h3>
                        <p className="text-sm font-medium leading-relaxed italic">
                            {quote.status === 'draft' && "Ce devis est encore en cours d'édition. Il n'est pas encore visible par le client."}
                            {quote.status === 'sent' && "Devis envoyé le " + new Date(quote.date).toLocaleDateString() + ". En attente de réponse."}
                            {quote.status === 'accepted' && "Félicitations ! Ce devis a été accepté. Vous pouvez maintenant générer une facture."}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
