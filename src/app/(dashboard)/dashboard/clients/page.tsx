"use client";

import { useState, useEffect } from 'react';
import { Plus, Search, User, Mail, Phone, MapPin, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase-browser';

interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
}

export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', address: '' });
    const [saving, setSaving] = useState(false);

    const supabase = createClient();

    const fetchClients = async () => {
        setLoading(true);
        const { data } = await supabase.from('clients').select('*').order('name');
        if (data) setClients(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const handleAddClient = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) return;

        const { error } = await supabase.from('clients').insert({
            ...newClient,
            user_id: userData.user.id
        });

        if (!error) {
            setShowForm(false);
            setNewClient({ name: '', email: '', phone: '', address: '' });
            fetchClients();
        } else {
            alert('Erreur lors de l\'ajout du client');
        }
        setSaving(false);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">Mes Clients</h1>
                    <p className="text-muted-foreground">Gérez votre base de contacts.</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                    <Plus className="w-5 h-5" />
                    Ajouter un client
                </button>
            </div>

            {showForm && (
                <div className="bg-white border-2 border-primary p-8 rounded-[2.5rem] shadow-xl space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4">
                        <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-primary font-bold">Fermer</button>
                    </div>
                    <h2 className="text-xl font-bold">Nouveau Client</h2>
                    <form onSubmit={handleAddClient} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 text-primary">Nom / Entreprise</label>
                            <input
                                required
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={newClient.name}
                                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 text-primary">Email</label>
                            <input
                                type="email"
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={newClient.email}
                                onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 text-primary">Téléphone</label>
                            <input
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={newClient.phone}
                                onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 text-primary">Adresse</label>
                            <input
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={newClient.address}
                                onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                            />
                        </div>
                        <button
                            disabled={saving}
                            className="md:col-span-2 py-5 bg-primary text-primary-foreground rounded-full font-black text-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="animate-spin mx-auto w-6 h-6" /> : "Enregistrer le client"}
                        </button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full py-20 text-center">
                        <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-20" />
                    </div>
                ) : clients.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-white border border-dashed border-border rounded-[2.5rem]">
                        <p className="text-muted-foreground">Aucun client pour le moment.</p>
                    </div>
                ) : clients.map(client => (
                    <div key={client.id} className="bg-white border border-border p-6 rounded-[2rem] hover:shadow-lg transition-all space-y-4 group">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center text-primary">
                                <User className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{client.name}</h3>
                                <p className="text-xs text-muted-foreground">Client ID: {client.id.slice(0, 8)}</p>
                            </div>
                        </div>
                        <div className="space-y-2 pt-2 border-t border-border">
                            {client.email && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="w-4 h-4" /> {client.email}
                                </div>
                            )}
                            {client.phone && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Phone className="w-4 h-4" /> {client.phone}
                                </div>
                            )}
                            {client.address && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <MapPin className="w-4 h-4" /> {client.address}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
