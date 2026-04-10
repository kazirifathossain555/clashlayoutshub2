import Link from "next/link";
import { Shield, Target, Users, BookOpen } from "lucide-react";

export function AboutClient() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Shield className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-3xl font-black mb-3">About ClashLayoutsHub</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          The most trusted source for Clash of Clans base layouts — tested, verified, and updated for the 2026 meta.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { icon: Target, title: "Our Mission", desc: "To provide the best, most up-to-date Clash of Clans base layouts for every Town Hall level, helping players defend their villages effectively." },
          { icon: Users, title: "Our Community", desc: "Join thousands of Clash of Clans players who trust ClashLayoutsHub to find and share the most effective base layouts for every situation." },
          { icon: BookOpen, title: "Expert Content", desc: "All our bases are reviewed and rated by experienced players. Our blog provides in-depth guides, attack strategies, and meta analysis." },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-white rounded-xl border border-border p-6">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-bold mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-border p-8">
        <h2 className="text-xl font-bold mb-4">What We Offer</h2>
        <ul className="space-y-3 text-sm text-muted-foreground">
          {[
            "1,000+ verified base layouts for Town Hall 3 through 18",
            "One-click copy links that work directly in Clash of Clans",
            "Health scores based on community win rates and reports",
            "Expert blog posts with strategies and meta analysis",
            "Regular updates to keep all bases current with game updates",
            "Multilingual support in English, Bengali, and Hindi",
          ].map(item => (
            <li key={item} className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>{item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground mb-4">ClashLayoutsHub is not affiliated with Supercell. Clash of Clans™ is a trademark of Supercell Oy.</p>
        <div className="flex justify-center gap-4">
          <Link href="/contact" className="text-sm text-primary hover:underline">Contact Us</Link>
          <Link href="/privacy-policy" className="text-sm text-primary hover:underline">Privacy Policy</Link>
          <Link href="/dmca" className="text-sm text-primary hover:underline">DMCA</Link>
        </div>
      </div>
    </div>
  );
}

export function NotFoundClient() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-6xl font-black text-primary mb-4">404</div>
        <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
        <p className="text-muted-foreground mb-6">The page you're looking for doesn't exist or has been moved.</p>
        <Link href="/" className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors">
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
