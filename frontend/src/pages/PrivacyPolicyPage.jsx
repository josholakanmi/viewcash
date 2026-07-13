import DocPageLayout, { DocSection, DocH3, DocCallout } from "@/components/DocPageLayout";

const SECTIONS = [
    { id: "overview",       label: "Overview" },
    { id: "data-collected", label: "Data We Collect" },
    { id: "how-we-use",     label: "How We Use Data" },
    { id: "sharing",        label: "Data Sharing" },
    { id: "retention",      label: "Data Retention" },
    { id: "security",       label: "Security" },
    { id: "your-rights",    label: "Your Rights" },
    { id: "cookies",        label: "Cookies" },
    { id: "children",       label: "Minors" },
    { id: "contact",        label: "Contact" },
];

export default function PrivacyPolicyPage() {
    return (
        <DocPageLayout
            category="Legal"
            title="Privacy Policy"
            subtitle="How Viewly Africa collects, uses, and protects your personal information."
            lastUpdated="1 May 2026"
            sections={SECTIONS}
        >
            <DocSection id="overview" title="1. Overview">
                <p>
                    Yosh Digitals Ltd ("Viewly Africa", "we", "us") operates the Viewly Africa platform. This Privacy Policy explains how we collect, use, store, and protect personal data when you use our Platform as a creator, brand, or visitor.
                </p>
                <p>
                    We comply with the Nigeria Data Protection Act 2023 (NDPA) and its implementing regulations. We take your privacy seriously. We collect only what we need, keep it only as long as necessary, and never sell your personal data.
                </p>
                <DocCallout accent>
                    We do not sell, rent, or trade your personal data to third parties for their own marketing purposes. Ever.
                </DocCallout>
            </DocSection>

            <DocSection id="data-collected" title="2. Data We Collect">
                <DocH3>Identity data (creators)</DocH3>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Full name, date of birth, state of residence.</li>
                    <li>NIN or BVN — stored as a one-way cryptographic hash (HMAC-SHA256). The raw number is never stored after verification.</li>
                    <li>Bank account name and number.</li>
                    <li>Social media usernames and follower statistics.</li>
                </ul>
                <DocH3>Identity data (brands)</DocH3>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Company name, RC Number, TIN.</li>
                    <li>Authorised representative name, email, phone, and government-issued ID type.</li>
                    <li>Billing address and payment details (processed through PCI-compliant payment providers).</li>
                </ul>
                <DocH3>Usage data</DocH3>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>IP address, browser type, device identifiers, and operating system.</li>
                    <li>Pages visited, time spent, click paths, and error logs.</li>
                    <li>Campaign participation records and view verification data.</li>
                </ul>
                <DocH3>Communications</DocH3>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Emails and support messages you send to us.</li>
                    <li>Campaign-related notifications sent to you.</li>
                </ul>
            </DocSection>

            <DocSection id="how-we-use" title="3. How We Use Your Data">
                <p>We use your personal data to:</p>
                <ul className="list-disc list-inside space-y-1.5 text-sm mt-3">
                    <li><strong className="text-app">Identity verification:</strong> Confirm your identity to comply with Nigerian KYC requirements and prevent fraud.</li>
                    <li><strong className="text-app">Account management:</strong> Create and maintain your creator or brand account.</li>
                    <li><strong className="text-app">Campaign matching:</strong> Match creators to relevant brand campaigns based on niche, platform, and location.</li>
                    <li><strong className="text-app">View verification:</strong> Process view signals and calculate verified view counts.</li>
                    <li><strong className="text-app">Payments:</strong> Calculate and process Naira payouts to creators and invoices to brands.</li>
                    <li><strong className="text-app">Platform security:</strong> Detect and prevent fraud, bot usage, and account abuse.</li>
                    <li><strong className="text-app">Legal compliance:</strong> Comply with Nigerian law, ARCON regulations, and lawful requests from authorities.</li>
                    <li><strong className="text-app">Platform improvement:</strong> Analyse aggregate usage patterns to improve the Platform.</li>
                    <li><strong className="text-app">Communications:</strong> Send transaction confirmations, campaign updates, and (with your consent) product announcements.</li>
                </ul>
                <DocH3>Legal basis</DocH3>
                <p>
                    Our legal bases for processing under the NDPA are: (a) performance of a contract (account and campaign operations), (b) compliance with a legal obligation (KYC, tax), (c) legitimate interest (fraud prevention, platform security), and (d) consent (marketing communications).
                </p>
            </DocSection>

            <DocSection id="sharing" title="4. Data Sharing">
                <p>We share your data only in the following circumstances:</p>
                <div className="space-y-3 mt-4">
                    {[
                        ["Payment processors", "Flutterwave or equivalent PCI-DSS compliant processors for disbursements and brand payments. They receive only the data required to complete transactions."],
                        ["Identity verification providers", "If Dojah or equivalent KYC providers are used, only the NIN/BVN hash or masked value is transmitted — never the full raw number."],
                        ["Campaign reporting to brands", "Brands receive aggregated and creator-attributed campaign reports. Creator bank details are never shared with brands."],
                        ["Legal authorities", "We disclose data to Nigerian law enforcement or regulatory bodies when required by law or valid court order."],
                        ["Business transfers", "In the event of a merger, acquisition, or asset sale, user data may be transferred. We will notify affected users 30 days in advance."],
                    ].map(([party, desc]) => (
                        <div key={party} className="p-4 rounded-xl border border-app bg-surface/60 text-sm">
                            <strong className="text-app">{party}:</strong>{" "}
                            <span className="text-app-2">{desc}</span>
                        </div>
                    ))}
                </div>
                <DocCallout>
                    We do not share your personal data with advertisers, data brokers, or any third party for their own marketing or commercial purposes.
                </DocCallout>
            </DocSection>

            <DocSection id="retention" title="5. Data Retention">
                <p>We retain data for the following periods:</p>
                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-app text-left">
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 pr-8">Data type</th>
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3">Retention period</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-app text-app-2">
                            <tr><td className="py-3 pr-8">Account profile data</td><td className="py-3">Duration of account + 3 years</td></tr>
                            <tr><td className="py-3 pr-8">NIN / BVN hashes</td><td className="py-3">Duration of account + 6 years (legal obligation)</td></tr>
                            <tr><td className="py-3 pr-8">Transaction and payout records</td><td className="py-3">7 years (FIRS / tax compliance)</td></tr>
                            <tr><td className="py-3 pr-8">Campaign content links</td><td className="py-3">2 years after campaign closure</td></tr>
                            <tr><td className="py-3 pr-8">View verification data</td><td className="py-3">1 year after campaign closure</td></tr>
                            <tr><td className="py-3 pr-8">Support communications</td><td className="py-3">3 years</td></tr>
                            <tr><td className="py-3 pr-8">Server and access logs</td><td className="py-3">90 days</td></tr>
                        </tbody>
                    </table>
                </div>
            </DocSection>

            <DocSection id="security" title="6. Security">
                <p>We implement appropriate technical and organisational measures to protect your data, including:</p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-3">
                    <li>TLS encryption for all data in transit.</li>
                    <li>AES-256 encryption for sensitive data at rest.</li>
                    <li>HMAC-SHA256 one-way hashing for NIN and BVN values.</li>
                    <li>Role-based access controls — staff can access only what their role requires.</li>
                    <li>Regular penetration testing and vulnerability assessments.</li>
                    <li>Audit logs for all access to personal data by internal staff.</li>
                </ul>
                <p className="mt-4">
                    In the event of a data breach affecting your rights, we will notify you and the Nigeria Data Protection Commission (NDPC) within 72 hours as required by the NDPA.
                </p>
            </DocSection>

            <DocSection id="your-rights" title="7. Your Rights">
                <p>Under the NDPA, you have the following rights regarding your personal data:</p>
                <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    {[
                        ["Right of access", "Request a copy of the personal data we hold about you."],
                        ["Right to rectification", "Correct inaccurate or incomplete personal data."],
                        ["Right to erasure", "Request deletion of your data (subject to legal retention obligations)."],
                        ["Right to restrict processing", "Ask us to limit how we use your data in certain circumstances."],
                        ["Right to data portability", "Receive your data in a structured, machine-readable format."],
                        ["Right to object", "Object to processing based on legitimate interests or for direct marketing."],
                    ].map(([right, desc]) => (
                        <div key={right} className="p-4 rounded-xl border border-app bg-surface/60 text-sm">
                            <p className="font-semibold text-app mb-1">{right}</p>
                            <p className="text-app-2">{desc}</p>
                        </div>
                    ))}
                </div>
                <p className="mt-4">
                    To exercise any of these rights, email <a href="mailto:privacy@viewlyafrica.com" className="text-accent-app hover:underline underline-offset-2">privacy@viewlyafrica.com</a>. We will respond within 30 days.
                </p>
            </DocSection>

            <DocSection id="cookies" title="8. Cookies">
                <p>
                    We use essential cookies to maintain your session and remember your preferences (dark/light mode, creator/brand mode). We do not use advertising or third-party tracking cookies.
                </p>
                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-app text-left">
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 pr-8">Cookie</th>
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 pr-8">Purpose</th>
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3">Duration</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-app text-app-2">
                            <tr><td className="py-3 pr-8 font-mono text-xs">viewly-user</td><td className="py-3 pr-8">Stores logged-in user session</td><td className="py-3">Session</td></tr>
                            <tr><td className="py-3 pr-8 font-mono text-xs">viewly-mode</td><td className="py-3 pr-8">Remembers creator/brand mode preference</td><td className="py-3">1 year</td></tr>
                            <tr><td className="py-3 pr-8 font-mono text-xs">viewly-theme</td><td className="py-3 pr-8">Remembers dark/light theme preference</td><td className="py-3">1 year</td></tr>
                        </tbody>
                    </table>
                </div>
            </DocSection>

            <DocSection id="children" title="9. Minors">
                <p>
                    Viewly Africa allows creators aged 15 and over to register. Creators under 18 must have parental or guardian consent. Brands must be registered businesses with adult authorised representatives. We do not knowingly collect data from children under 15. If we become aware that a user is under 15, their account will be closed and data deleted.
                </p>
            </DocSection>

            <DocSection id="contact" title="10. Contact">
                <p>For privacy inquiries, data requests, or complaints:</p>
                <div className="mt-4 p-5 rounded-2xl border border-app bg-surface/60 text-sm space-y-1">
                    <p><strong className="text-app">Data Protection Officer — Yosh Digitals Ltd</strong></p>
                    <p className="text-app-2">Lagos, Nigeria</p>
                    <p><a href="mailto:privacy@viewlyafrica.com" className="text-accent-app hover:underline underline-offset-2">privacy@viewlyafrica.com</a></p>
                </div>
                <p className="mt-4 text-sm">
                    You also have the right to lodge a complaint with the <strong className="text-app">Nigeria Data Protection Commission (NDPC)</strong> at <a href="https://ndpc.gov.ng" target="_blank" rel="noreferrer" className="text-accent-app hover:underline underline-offset-2">ndpc.gov.ng</a>.
                </p>
            </DocSection>
        </DocPageLayout>
    );
}
