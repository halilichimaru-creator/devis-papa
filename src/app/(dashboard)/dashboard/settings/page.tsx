"use client";

import { useState, useEffect } from 'react';
import { Save, User, Building, MapPin, Phone, CreditCard, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase-browser';

export default function SettingsPage() {
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [profile, setProfile] = useState({
        full_name: '',
        company_name: '',
        address: '',
        phone: '',
        vat_number: '',
        email: ''
    });

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();

                if (data) {
                    setProfile({
                        full_name: data.full_name || '',
                        company_name: data.company_name || '',
                        address: data.address || '',
                        phone: data.phone || '',
                        vat_number: data.vat_number || '',
                        email: user.email || ''
                    });
                }
            }
            setLoading(false);
        };

        fetchProfile();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: profile.full_name,
                    company_name: profile.company_name,
                    address: profile.address,
                    phone: profile.phone,
                    vat_number: profile.vat_number,
                })
                .eq('id', user.id);

            if (error) {
                alert('Erreur lors de la sauvegarde');
            } else {
                alert('Profil mis à jour !');
            }
        }
        setSaving(false);
    };

    if (loading) return <div className="py-20 text-center italic text-muted-foreground">Chargement des paramètres...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div>
                <h1 className="text-3xl font-black tracking-tight">Paramètres</h1>
                <p className="text-muted-foreground">Gérez vos informations de compte et d'entreprise.</p>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                {/* Personal Info */}
                <div className="bg-white border border-border rounded-[2.5rem] p-8 space-y-6 shadow-sm">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        Informations Personnelles
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 italic">Nom complet</label>
                            <input
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={profile.full_name}
                                onChange={e => setProfile({ ...profile, full_name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 italic">Email (non-modifiable)</label>
                            <input
                                disabled
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/10 text-muted-foreground cursor-not-allowed outline-none"
                                value={profile.email}
                            />
                        </div>
                    </div>
                </div>

                {/* Company Info */}
                <div className="bg-white border border-border rounded-[2.5rem] p-8 space-y-6 shadow-sm">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Building className="w-5 h-5 text-accent" />
                        Détails de l'entreprise
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-bold ml-1 italic">Nom de l'entreprise</label>
                            <input
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all font-bold"
                                value={profile.company_name}
                                onChange={e => setProfile({ ...profile, company_name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-bold ml-1 italic">Adresse du siège</label>
                            <input
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={profile.address}
                                onChange={e => setProfile({ ...profile, address: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 italic">Téléphone Pro</label>
                            <input
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={profile.phone}
                                onChange={e => setProfile({ ...profile, phone: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 italic">Numéro de TVA (Optionnel)</label>
                            <input
                                className="w-full px-5 py-4 rounded-2xl border border-border bg-muted/30 focus:bg-white focus:ring-2 focus:ring-secondary outline-none transition-all"
                                value={profile.vat_number}
                                onChange={e => setProfile({ ...profile, vat_number: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-12 py-5 bg-primary text-primary-foreground rounded-full font-black text-lg hover:opacity-90 transition-all shadow-lg flex items-center gap-3 disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                        Sauvegarder les modifications
                    </button>
                </div>
            </form>
        </div>
    );
}
