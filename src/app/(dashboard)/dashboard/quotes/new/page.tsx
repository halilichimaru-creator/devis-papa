"use client";

import { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    Save,
    ArrowLeft,
    ChevronDown,
    Calculator
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';

interface QuoteItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    vatRate: number;
}

interface Client {
    id: string;
    name: string;
}

export default function NewQuotePage() {
    const router = useRouter();
    const supabase = createClient();

    const [items, setItems] = useState<QuoteItem[]>([
        { id: '1', description: '', quantity: 1, unitPrice: 0, vatRate: 20 }
    ]);
    const [clients, setClients] = useState<Client[]>([]);
    const [clientId, setClientId] = useState('');
    const [quoteNumber, setQuoteNumber] = useState(`D${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`);
    const [object, setObject] = useState('');
    const [loading, setLoading] = useState(false);

    const [totals, setTotals] = useState({
        ht: 0,
        vat: 0,
        ttc: 0
    });

    useEffect(() => {
        const fetchClients = async () => {
            const { data } = await supabase.from('clients').select('id, name');
            if (data) setClients(data);
        };
        fetchClients();
    }, []);

    useEffect(() => {
        let ht = 0;
        let vat = 0;

        items.forEach(item => {
            const itemHt = item.quantity * item.unitPrice;
            const itemVat = itemHt * (item.vatRate / 100);
            ht += itemHt;
            vat += itemVat;
        });

        setTotals({
            ht,
            vat,
            ttc: ht + vat
        });
    }, [items]);

    const handleSave = async () => {
        if (!clientId) return alert('Veuillez sélectionner un client');
        setLoading(true);

        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) return;

        const { data: doc, error: docError } = await supabase
            .from('documents')
            .insert({
                user_id: userData.user.id,
                client_id: clientId,
                number: quoteNumber,
                type: 'quote',
                status: 'draft',
                total_ht: totals.ht,
                total_ttc: totals.ttc,
                notes: object
            })
            .select()
            .single();

        if (docError) {
            alert('Erreur lors de la sauvegarde du devis');
            setLoading(false);
            return;
        }

        const lineItems = items.map(item => ({
            document_id: doc.id,
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unitPrice,
            vat_rate: item.vatRate,
            total_ht: item.quantity * item.unitPrice
        }));

        const { error: itemsError } = await supabase.from('document_items').insert(lineItems);

        if (itemsError) {
            alert('Devis créé mais erreur sur les lignes');
        } else {
            router.push('/dashboard/quotes');
        }
        setLoading(false);
    };

    const addItem = () => {
        setItems([...items, { id: Date.now().toString(), description: '', quantity: 1, unitPrice: 0, vatRate: 20 }]);
    };

    const removeItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter(item => item.id !== id));
        }
    };

    const updateItem = (id: string, field: keyof QuoteItem, value: any) => {
        setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/quotes" className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-border transition-all">
                        <ArrowLeft className="w-5 h-5 text-muted-foreground" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight">Nouveau Devis</h1>
                        <p className="text-sm text-muted-foreground font-medium">Référence : {quoteNumber}</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className="px-8 py-3 bg-primary text-primary-foreground rounded-full font-bold flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                    {loading ? <span className="animate-spin mr-2">O</span> : <Save className="w-5 h-5" />}
                    Enregistrer le devis
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Info Section */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white border border-border rounded-[2.5rem] p-8 space-y-6 shadow-sm">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <span className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center text-sm font-black">1</span>
                            Informations Générales
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold ml-1">Client</label>
                                <div className="relative">
                                    <select
                                        className="w-full pl-5 pr-10 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary appearance-none transition-all outline-none font-medium"
                                        value={clientId}
                                        onChange={(e) => setClientId(e.target.value)}
                                    >
                                        <option value="">Sélectionner un client...</option>
                                        {clients.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold ml-1">Objet du devis</label>
                                <input
                                    type="text"
                                    placeholder="ex: Rénovation cuisine"
                                    className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary transition-all outline-none font-medium"
                                    value={object}
                                    onChange={(e) => setObject(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border border-border rounded-[2.5rem] p-8 space-y-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <span className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-sm font-black">2</span>
                                Lignes de devis
                            </h2>
                            <button
                                onClick={addItem}
                                className="text-primary text-sm font-bold flex items-center gap-1 hover:underline"
                            >
                                <Plus className="w-4 h-4" /> Ajouter une ligne
                            </button>
                        </div>

                        <div className="space-y-4">
                            {items.map((item, index) => (
                                <div key={item.id} className="grid grid-cols-12 gap-4 items-end p-4 hover:bg-muted/50 rounded-2xl transition-colors border border-transparent hover:border-border">
                                    <div className="col-span-6 space-y-1">
                                        <label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Désignation</label>
                                        <input
                                            type="text"
                                            placeholder="Description du produit ou service..."
                                            className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-secondary outline-none text-sm font-medium"
                                            value={item.description}
                                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                        />
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Qté</label>
                                        <input
                                            type="number"
                                            className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-secondary outline-none text-sm font-medium"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                                        />
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Prix Unitaire</label>
                                        <input
                                            type="number"
                                            className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-secondary outline-none text-sm font-medium"
                                            value={item.unitPrice}
                                            onChange={(e) => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                                        />
                                    </div>
                                    <div className="col-span-2 flex items-center justify-end gap-2 pb-1">
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="p-3 text-muted-foreground hover:text-red-600 hover:bg-white rounded-xl transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Totals Section */}
                <div className="space-y-6">
                    <div className="bg-white border border-border rounded-[2.5rem] p-8 space-y-6 shadow-sm sticky top-24">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <Calculator className="w-5 h-5 text-primary" />
                            Récapitulatif
                        </h2>

                        <div className="space-y-4 pt-4 border-t border-dashed border-border">
                            <div className="flex justify-between items-center text-sm font-medium">
                                <span className="text-muted-foreground">Total HT</span>
                                <span>{totals.ht.toFixed(2)} €</span>
                            </div>
                            <div className="flex justify-between items-center text-sm font-medium">
                                <span className="text-muted-foreground">TVA (20%)</span>
                                <span>{totals.vat.toFixed(2)} €</span>
                            </div>
                            <div className="pt-4 border-t border-border flex justify-between items-center">
                                <span className="font-black text-lg">Total TTC</span>
                                <span className="font-black text-2xl text-primary">{totals.ttc.toFixed(2)} €</span>
                            </div>
                        </div>

                        <div className="p-4 bg-secondary/30 rounded-2xl flex items-start gap-3">
                            <div className="w-6 h-6 bg-secondary rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Plus className="w-3 h-3 text-primary" />
                            </div>
                            <p className="text-[11px] font-medium leading-relaxed">
                                Les conditions générales et les modalités de paiement seront ajoutées automatiquement selon vos paramètres.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
