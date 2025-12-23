"use client";

import { createClient } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    LayoutDashboard,
    FileText,
    Users,
    Package,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronRight
} from 'lucide-react';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const supabase = createClient();
    const router = useRouter();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    const navItems = [
        { name: 'Tableau de bord', icon: LayoutDashboard, href: '/dashboard' },
        { name: 'Devis', icon: FileText, href: '/dashboard/quotes' },
        { name: 'Factures', icon: FileText, href: '/dashboard/invoices' },
        { name: 'Clients', icon: Users, href: '/dashboard/clients' },
        { name: 'Articles', icon: Package, href: '/dashboard/materials' },
        { name: 'Paramètres', icon: Settings, href: '/dashboard/settings' },
    ];

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <aside
                className={`${isSidebarOpen ? 'w-64' : 'w-20'
                    } transition-all duration-300 border-r border-border bg-white flex flex-col z-50`}
            >
                <div className="p-6 flex items-center justify-between">
                    {isSidebarOpen ? (
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <span className="text-primary-foreground font-bold text-lg">D</span>
                            </div>
                            <span className="font-bold text-xl tracking-tight">DyvaseDev</span>
                        </div>
                    ) : (
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto">
                            <span className="text-primary-foreground font-bold text-lg">D</span>
                        </div>
                    )}
                </div>

                <nav className="flex-grow px-4 mt-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-secondary transition-colors group"
                        >
                            <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                            {isSidebarOpen && <span className="font-medium text-sm">{item.name}</span>}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-border mt-auto">
                    <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-destructive/10 text-destructive transition-colors group"
                    >
                        <LogOut className="w-5 h-5" />
                        {isSidebarOpen && <span className="font-medium text-sm">Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-grow flex flex-col overflow-hidden">
                <header className="h-16 border-b border-border bg-white/80 backdrop-blur-md flex items-center px-8 justify-between">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                        {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>

                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 bg-secondary rounded-full flex items-center justify-center text-primary font-bold">
                            H
                        </div>
                    </div>
                </header>

                <div className="flex-grow overflow-auto p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
