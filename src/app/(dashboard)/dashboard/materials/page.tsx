"use client";

import { useState, useEffect } from 'react';
import { Plus, Search, Package, MoreVertical, Trash2, Edit3, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase-browser';

interface Material {
    id: string;
    name: string;
    type: string;
    reference: string;
    unit: string;
    sale_price: number;
    vat_rate: number;
}

export default function MaterialsPage() {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);

    const [newItem, setNewItem] = useState({
        name: '',
        type: 'material',
        reference: '',
        unit: 'unité',
        sale_price: 0,
        vat_rate: 20
    });

    const supabase = createClient();

    const fetchMaterials = async () => {
        setLoading(true);
        const { data } = await supabase.from('items').select('*').order('name');
        if (data) setMaterials(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchMaterials();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) return;

        const { error } = await supabase.from('items').insert({
            ...newItem,
            user_id: userData.user.id
        });

        if (!error) {
            setShowForm(false);
            setNewItem({ name: '', type: 'material', reference: '', unit: 'unité', sale_price: 0, vat_rate: 20 });
            fetchMaterials();
        }
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Supprimer cet article ?')) return;
        const { error } = await supabase.from('items').delete().eq('id', id);
        if (!error) fetchMaterials();
    };

    const filteredMaterials = materials.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.reference?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">Catalogue Articles</h1>
                    <p className="text-muted-foreground">Matériaux, main d'œuvre et prestations réutilisables.</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                    <Plus className="w-5 h-5" />
                    Nouvel Article
                </button>
            </div>

            <div className="flex items-center gap-4 bg-white p-4 rounded-[2rem] border border-border shadow-sm">
                <Search className="w-5 h-5 text-muted-foreground ml-2" />
                <input
                    type="text"
                    placeholder="Rechercher un article ou une référence..."
                    className="flex-1 bg-transparent border-none outline-none font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {showForm && (
                <div className="bg-white border-2 border-primary p-8 rounded-[2.5rem] shadow-xl space-y-6 relative">
                    <button onClick={() => setShowForm(false)} className="absolute top-6 right-6 font-bold text-muted-foreground">Fermer</button>
                    <h2 className="text-xl font-bold">Ajouter au catalogue</h2>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-sm font-bold ml-1">Désignation</label>
                            <input required className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary transition-all outline-none"
                                value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">Type</label>
                            <select className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white appearance-none outline-none"
                                value={newItem.type} onChange={e => setNewItem({ ...newItem, type: e.target.value })}>
                                <option value="material">Matériau</option>
                                <option value="labor">Main d'œuvre</option>
                                <option value="service">Prestation</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">Prix Unitaire HT</label>
                            <input type="number" step="0.01" className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white outline-none"
                                value={newItem.sale_price} onChange={e => setNewItem({ ...newItem, sale_price: parseFloat(e.target.value) })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">Unité</label>
                            <input className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white outline-none"
                                value={newItem.unit} onChange={e => setNewItem({ ...newItem, unit: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">TVA (%)</label>
                            <input type="number" className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white outline-none"
                                value={newItem.vat_rate} onChange={e => setNewItem({ ...newItem, vat_rate: parseInt(e.target.value) })} />
                        </div>
                        <button disabled={saving} className="md:col-span-3 py-5 bg-primary text-primary-foreground rounded-full font-black text-lg hover:opacity-90">
                            {saving ? <Loader2 className="animate-spin mx-auto" /> : "Enregistrer dans le catalogue"}
                        </button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full py-20 text-center text-muted-foreground italic">Chargement du catalogue...</div>
                ) : filteredMaterials.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-white border border-dashed border-border rounded-[2.5rem]">Votre catalogue est vide.</div>
                ) : filteredMaterials.map(item => (
                    <div key={item.id} className="bg-white border border-border p-6 rounded-[2rem] hover:shadow-lg transition-all space-y-4 group relative">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-accent rounded-2xl flex items-center justify-center text-primary">
                                <Package className="w-6 h-6" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold leading-tight group-hover:text-primary transition-colors">{item.name}</h3>
                                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{item.type} • {item.unit}</p>
                            </div>
                        </div>
                        <div className="flex items-end justify-between pt-2 border-t border-border">
                            <div>
                                <p className="text-xs text-muted-foreground font-bold italic">Prix HT</p>
                                <p className="text-xl font-black">{item.sale_price.toLocaleString('fr-FR')} €</p>
                            </div>
                            <button onClick={() => handleDelete(item.id)} className="p-2 text-muted-foreground hover:text-red-500 transition-colors">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
