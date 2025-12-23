"use client";

import { useState } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter();
    const supabase = createClient();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Sign up the user
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    company_name: companyName,
                }
            }
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
        } else if (authData.user) {
            // Create profile record (though ideally handled by a DB trigger on auth.users insert)
            // For this demo, we assume the trigger or a simple post-signup logic
            router.push('/dashboard');
        }
    };

    const handleGoogleLogin = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        });

        if (error) {
            setError("Erreur lors de la connexion avec Google.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#fdfcf0] pastel-grid">
            <div className="w-full max-w-xl bg-white border border-border p-8 rounded-[2.5rem] shadow-xl space-y-8">
                <div className="text-center space-y-2">
                    <Link href="/" className="inline-flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <span className="text-primary-foreground font-bold text-lg">D</span>
                        </div>
                        <span className="font-bold text-xl tracking-tight">DyvaseDev</span>
                    </Link>
                    <h1 className="text-3xl font-black tracking-tight">Créer un compte</h1>
                    <p className="text-muted-foreground text-sm">Démarrez l'aventure DyvaseDev en 2 minutes.</p>
                </div>

                <form onSubmit={handleSignup} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Nom Complet</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            placeholder="Jean Dupont"
                            className="w-full px-5 py-4 rounded-2xl border border-border focus:ring-2 focus:ring-secondary transition-all outline-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Nom d'entreprise</label>
                        <input
                            type="text"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            required
                            placeholder="Dupont Rénovation"
                            className="w-full px-5 py-4 rounded-2xl border border-border focus:ring-2 focus:ring-secondary transition-all outline-none"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold ml-1">Email professionnel</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="votre@email.com"
                            className="w-full px-5 py-4 rounded-2xl border border-border focus:ring-2 focus:ring-secondary transition-all outline-none"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold ml-1">Mot de passe</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="8 caractères minimum"
                            className="w-full px-5 py-4 rounded-2xl border border-border focus:ring-2 focus:ring-secondary transition-all outline-none"
                        />
                    </div>

                    {error && (
                        <div className="md:col-span-2 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium border border-red-100 italic">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="md:col-span-2 py-5 bg-primary text-primary-foreground rounded-full font-black text-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center mt-2"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Créer mon espace"}
                    </button>
                </form>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-border"></span>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-4 text-muted-foreground font-bold italic">Ou continuer avec</span>
                    </div>
                </div>

                <button
                    onClick={handleGoogleLogin}
                    type="button"
                    className="w-full py-4 border-2 border-border rounded-full font-bold flex items-center justify-center gap-3 hover:bg-muted transition-colors"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="currentColor" d="M5.84 14.09c-.22-.67-.35-1.39-.35-2.09s.13-1.42.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                        <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z" />
                    </svg>
                    S'inscrire avec Google
                </button>

                <p className="text-center text-sm font-medium">
                    DÉjà inscrit ?{" "}
                    <Link href="/login" className="text-primary font-bold hover:underline">Se connecter</Link>
                </p>
            </div>
        </div>
    );
}
