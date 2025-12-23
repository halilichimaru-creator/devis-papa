import Link from 'next/link';
import FadeContent from '@/components/ui/FadeContent';
import SpotlightCard from '@/components/ui/SpotlightCard';
import { ArrowRight, CheckCircle2, FileText, Users, BarChart3, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="fixed top-0 w-full z-40 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">D</span>
            </div>
            <span className="font-bold text-xl tracking-tight">DyvaseDev</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link href="#features" className="hover:text-primary transition-colors">Fonctionnalités</Link>
            <Link href="#pricing" className="hover:text-primary transition-colors">Tarifs</Link>
            <Link href="/login" className="hover:text-primary transition-colors">Connexion</Link>
            <Link href="/signup" className="px-5 py-2 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity">
              Essai Gratuit
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-grow pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-24 md:py-32 pastel-grid">
          <div className="container mx-auto px-4 text-center relative z-10">
            <FadeContent blur duration={1200}>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6">
                Le SaaS des pros qui <br />
                <span className="text-secondary-foreground px-4 bg-secondary rounded-2xl">maîtrisent</span> leur activité.
              </h1>
            </FadeContent>
            <FadeContent delay={300} duration={1000}>
              <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-10">
                Gestion de devis, factures, clients et matériaux. DyvaseDev simplifie votre quotidien administratif pour vous concentrer sur votre métier.
              </p>
            </FadeContent>
            <FadeContent delay={500} duration={1000}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/signup" className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold text-lg flex items-center justify-center gap-2 group">
                  Commencer maintenant
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="#features" className="w-full sm:w-auto px-8 py-4 border border-border bg-white rounded-full font-bold text-lg hover:bg-muted transition-colors">
                  Voir les fonctionnalités
                </Link>
              </div>
            </FadeContent>
          </div>

          {/* Abstract background shapes */}
          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-accent/20 blur-3xl rounded-full" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 blur-3xl rounded-full" />
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">Tout pour piloter votre entreprise</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">Une suite d'outils complète pensée par des professionnels, pour des professionnels.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <SpotlightCard spotlightColor="rgba(240, 249, 255, 1)">
                <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center mb-6">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Devis & Factures</h3>
                <p className="text-muted-foreground">Créez des documents professionnels en quelques clics. Transformation automatique de devis en facture.</p>
              </SpotlightCard>

              <SpotlightCard spotlightColor="rgba(253, 242, 248, 1)">
                <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mb-6">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Gestion Clients</h3>
                <p className="text-muted-foreground">Suivez vos prospects et clients. Centralisez vos échanges et l'historique de vos chantiers.</p>
              </SpotlightCard>

              <SpotlightCard spotlightColor="rgba(253, 252, 240, 1)">
                <div className="w-12 h-12 bg-background rounded-xl border border-border flex items-center justify-center mb-6">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Pilotage & Matériaux</h3>
                <p className="text-muted-foreground">Bibliothèque intégrée d'ouvrages et matériaux. Suivez votre chiffre d'affaires en temps réel.</p>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Offline & Multi-device Section */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center gap-16">
              <div className="flex-1">
                <ShieldCheck className="w-12 h-12 text-primary mb-6" />
                <h2 className="text-4xl font-bold mb-6">Accès illimité, même sur le terrain.</h2>
                <div className="space-y-4">
                  {[
                    "Fonctionnement sans connexion internet (Mode Offline)",
                    "Compatible PC, Mac, Tablette et Smartphone",
                    "Nombre d'utilisateurs et d'appareils illimité",
                    "Calcul automatique de la TVA et des totaux"
                  ].map((text, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                      <p className="font-medium">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 relative">
                <div className="aspect-video bg-white rounded-3xl border-8 border-primary/5 shadow-2xl p-4 overflow-hidden">
                  <div className="w-full h-full bg-secondary/10 rounded-xl border border-dashed border-border flex items-center justify-center">
                    <span className="text-muted-foreground font-medium italic">Aperçu Dashboard Mobile-Optimized</span>
                  </div>
                </div>
                <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-accent rounded-3xl -z-10 rotate-12" />
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24">
          <div className="container mx-auto px-4">
            <div className="bg-primary text-primary-foreground rounded-[3rem] p-12 md:p-24 text-center overflow-hidden relative">
              <FadeContent blur>
                <h2 className="text-4xl md:text-6xl font-black mb-8 relative z-10 tracking-tight">
                  Prêt à simplifier <br /> votre activité ?
                </h2>
                <Link href="/signup" className="inline-flex items-center gap-2 px-10 py-5 bg-secondary text-primary rounded-full font-black text-xl hover:opacity-90 transition-opacity relative z-10 shadow-xl">
                  Créer mon compte DyvaseDev
                  <ArrowRight className="w-6 h-6" />
                </Link>
              </FadeContent>
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/20 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2" />
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-border bg-white">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">D</span>
            </div>
            <span className="font-bold text-lg tracking-tight">DyvaseDev</span>
          </div>
          <p className="text-muted-foreground text-sm">© 2023 DyvaseDev. Tous droits réservés.</p>
          <div className="flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <Link href="/mentions">Mentions légales</Link>
            <Link href="/privacy">Confidentialité</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
