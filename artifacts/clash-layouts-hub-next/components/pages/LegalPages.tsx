const SITE = "ClashLayoutsHub";
const SITE_URL = "https://clashlayoutshub.com";
const CONTACT = "support@clashlayoutshub.com";

function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-2">{title}</h1>
      <p className="text-sm text-muted-foreground mb-8">Last updated: April 10, 2026</p>
      <div className="bg-white rounded-xl border border-border p-8 prose prose-sm max-w-none space-y-6">
        {children}
      </div>
    </div>
  );
}

export function PrivacyPolicyClient() {
  return (
    <LegalLayout title="Privacy Policy">
      <p className="text-muted-foreground leading-relaxed">
        At {SITE}, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information.
      </p>
      <section>
        <h2 className="text-lg font-bold mb-2">1. Information We Collect</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
          <li><strong>Account Information:</strong> When you register, we collect your email address, username, and password (hashed).</li>
          <li><strong>Usage Data:</strong> We collect anonymized analytics data including page views, base copies, and browser information.</li>
          <li><strong>Cookies:</strong> We use cookies to maintain sessions and serve personalized advertising through Google AdSense.</li>
          <li><strong>IP Addresses:</strong> We log IP addresses for security and abuse prevention purposes.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">2. How We Use Your Information</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
          <li>To provide and improve our services</li>
          <li>To send password reset emails when requested</li>
          <li>To display relevant advertisements through Google AdSense</li>
          <li>To prevent fraud and enforce our terms of service</li>
          <li>To analyze usage patterns and improve the user experience</li>
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">3. Third-Party Services</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We use Google AdSense for advertising, which may use cookies to serve ads based on your interests. We also use Cloudflare Turnstile for bot protection. These services have their own privacy policies.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">4. Data Retention</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We retain your account data for as long as your account is active. You can request deletion of your account by contacting us at <a href={`mailto:${CONTACT}`} className="text-primary">{CONTACT}</a>.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">5. Contact Us</h2>
        <p className="text-sm text-muted-foreground">
          If you have questions about this privacy policy, contact us at <a href={`mailto:${CONTACT}`} className="text-primary">{CONTACT}</a>.
        </p>
      </section>
    </LegalLayout>
  );
}

export function TermsClient() {
  return (
    <LegalLayout title="Terms of Service">
      <p className="text-muted-foreground leading-relaxed">
        By accessing or using {SITE} ({SITE_URL}), you agree to these Terms of Service. Please read them carefully.
      </p>
      <section>
        <h2 className="text-lg font-bold mb-2">1. Use of Service</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {SITE} provides a library of Clash of Clans base layouts for personal, non-commercial use. You may browse, copy, and share base layouts for personal gaming purposes.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">2. Prohibited Activities</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
          <li>Scraping or bulk downloading content without permission</li>
          <li>Using automated bots to copy or interact with the service</li>
          <li>Submitting false or misleading base layouts</li>
          <li>Attempting to circumvent security measures</li>
          <li>Selling or commercially exploiting our content</li>
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">3. Intellectual Property</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Clash of Clans™ is a trademark of Supercell Oy. {SITE} is not affiliated with, endorsed by, or connected to Supercell in any way. Base layouts are community-contributed content.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">4. Disclaimer</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {SITE} is provided "as is." We do not guarantee that any base layout will perform as expected in all situations. Game updates may affect base performance.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">5. Changes to Terms</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We reserve the right to modify these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.
        </p>
      </section>
    </LegalLayout>
  );
}

export function CookiePolicyClient() {
  return (
    <LegalLayout title="Cookie Policy">
      <p className="text-muted-foreground leading-relaxed">
        {SITE} uses cookies to improve your experience and to serve advertising. This policy explains how we use cookies.
      </p>
      <section>
        <h2 className="text-lg font-bold mb-2">Types of Cookies We Use</h2>
        <div className="space-y-3 text-sm text-muted-foreground">
          <div><strong className="text-foreground">Essential Cookies:</strong> Required for the website to function, including session cookies for authentication.</div>
          <div><strong className="text-foreground">Analytics Cookies:</strong> Help us understand how visitors use our site (e.g., Google Analytics).</div>
          <div><strong className="text-foreground">Advertising Cookies:</strong> Used by Google AdSense to serve relevant advertisements.</div>
          <div><strong className="text-foreground">Preference Cookies:</strong> Remember your language selection and other preferences.</div>
        </div>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">Managing Cookies</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          You can control cookies through our consent banner. You can also manage cookies through your browser settings. Note that disabling certain cookies may affect functionality.
        </p>
      </section>
    </LegalLayout>
  );
}

export function DmcaClient() {
  return (
    <LegalLayout title="DMCA Policy">
      <p className="text-muted-foreground leading-relaxed">
        {SITE} respects intellectual property rights and complies with the Digital Millennium Copyright Act (DMCA).
      </p>
      <section>
        <h2 className="text-lg font-bold mb-2">Filing a DMCA Notice</h2>
        <p className="text-sm text-muted-foreground leading-relaxed mb-3">
          If you believe that content on {SITE} infringes your copyright, please send a DMCA notice to <a href={`mailto:${CONTACT}`} className="text-primary">{CONTACT}</a> with:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
          <li>Identification of the copyrighted work claimed to have been infringed</li>
          <li>Identification of the infringing material and its location on our site</li>
          <li>Your contact information (name, address, phone number, email)</li>
          <li>A statement of good faith belief that the use is not authorized</li>
          <li>A statement under penalty of perjury that the information is accurate</li>
          <li>Your physical or electronic signature</li>
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-bold mb-2">Counter-Notices</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          If you believe your content was wrongly removed, you may file a counter-notice following DMCA procedures. Contact us at {CONTACT} for more information.
        </p>
      </section>
    </LegalLayout>
  );
}
