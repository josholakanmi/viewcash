import DocPageLayout, { DocSection, DocH3, DocCallout } from "@/components/DocPageLayout";

const SECTIONS = [
    { id: "overview",             label: "Overview" },
    { id: "data-collected",       label: "Data We Collect" },
    { id: "how-we-use",           label: "How We Use Data" },
    { id: "viewly-score",         label: "Viewly Score" },
    { id: "sharing",              label: "Data Sharing" },
    { id: "international",        label: "Int'l Transfers" },
    { id: "retention",            label: "Data Retention" },
    { id: "disconnect-delete",    label: "Disconnect & Delete" },
    { id: "security",             label: "Security" },
    { id: "your-rights",          label: "Your Rights" },
    { id: "cookies",              label: "Cookies" },
    { id: "age",                  label: "Age Requirement" },
    { id: "changes",              label: "Changes" },
    { id: "contact",              label: "Contact" },
];

export default function PrivacyPolicyPage() {
    return (
        <DocPageLayout
            category="Legal"
            title="Privacy Policy"
            subtitle="How Viewly Africa collects, uses, and protects your personal information."
            lastUpdated="13 July 2026"
            sections={SECTIONS}
        >
            <DocSection id="overview" title="1. Overview">
                <p>
                    Viewly Africa Limited (&quot;Viewly&quot;, &quot;we&quot;, &quot;us&quot;), a company registered with the Corporate Affairs Commission of Nigeria and a wholly owned subsidiary of Yosh Digitals Ltd, operates the Viewly platform at <a href="https://viewly.africa" className="text-accent-app hover:underline underline-offset-2">viewly.africa</a>. This Privacy Policy explains how we collect, use, store, and protect personal data when you use our Platform as a creator, brand, agency, or visitor.
                </p>
                <p>
                    We comply with the Nigeria Data Protection Act 2023 (NDPA) and its implementing regulations. We collect only what we need, keep it only as long as necessary, and never sell your personal data.
                </p>
                <DocCallout accent>
                    We do not sell, rent, or trade your personal data to third parties for their own marketing purposes. Ever.
                </DocCallout>
            </DocSection>

            <DocSection id="data-collected" title="2. Data We Collect">
                <DocH3>Identity data (creators)</DocH3>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Full name, date of birth, state of residence.</li>
                    <li>NIN or BVN — collected only when you request your first payout, and stored as a one-way cryptographic hash (HMAC-SHA256). The raw number is never stored after verification.</li>
                    <li>Bank account name and number.</li>
                </ul>

                <DocH3>Social media account data (creators)</DocH3>
                <p className="text-sm mt-2">
                    When you connect a social media account (TikTok, Instagram, Facebook, YouTube, or X) to Viewly, we collect data from that platform through its official API, with your authorisation, including:
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li><strong className="text-app">Profile information:</strong> username, display name, profile picture, account type, and bio.</li>
                    <li><strong className="text-app">Audience data:</strong> follower and subscriber counts, and — where the platform provides it — aggregated audience demographics such as country, age range, and gender distribution.</li>
                    <li><strong className="text-app">Content and engagement data:</strong> posts and videos you have published, view counts, likes, comments, shares, and related performance metrics.</li>
                    <li><strong className="text-app">Account history:</strong> follower growth over time and posting activity.</li>
                </ul>
                <p className="text-sm mt-3">
                    We collect this data directly from the platforms&apos; APIs (including the Meta Graph API, TikTok Display API, and YouTube Data and Analytics APIs) and, in some cases, through authorised data aggregation providers acting on our instructions. We only collect data that you have authorised through each platform&apos;s consent screen. We do not collect your social media passwords, and we never post on your behalf.
                </p>
                <p className="text-sm mt-2">
                    Where you or a brand requests analysis of a public creator account that has not been connected, we process only publicly available information about that account.
                </p>

                <DocH3>Identity data (brands and agencies)</DocH3>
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
                    <li><strong className="text-app">Creator analytics and the Viewly Score:</strong> Analyse connected and public social media account data to assess audience authenticity, detect bot or artificially inflated activity, measure engagement quality, and generate each creator&apos;s Viewly Score and related insights. See Section 4 for how scoring works.</li>
                    <li><strong className="text-app">Identity verification:</strong> Confirm your identity at payout to comply with Nigerian KYC requirements and prevent fraud.</li>
                    <li><strong className="text-app">Account management:</strong> Create and maintain your creator, brand, or agency account.</li>
                    <li><strong className="text-app">Campaign matching:</strong> Match creators to relevant brand campaigns based on niche, platform, audience, and location.</li>
                    <li><strong className="text-app">View verification:</strong> Process view signals from platform APIs and calculate verified view counts for campaigns.</li>
                    <li><strong className="text-app">Payments:</strong> Calculate Naira payouts to creators and invoices to brands. All payments are executed by licensed third-party payment processors; Viewly does not hold user funds.</li>
                    <li><strong className="text-app">Platform security:</strong> Detect and prevent fraud, bot usage, and account abuse.</li>
                    <li><strong className="text-app">Legal compliance:</strong> Comply with Nigerian law, ARCON regulations, and lawful requests from authorities.</li>
                    <li><strong className="text-app">Platform improvement:</strong> Analyse aggregate usage patterns and build anonymised, aggregated benchmarks (for example, typical engagement rates for Nigerian creators in a content niche). Benchmarks never identify you.</li>
                    <li><strong className="text-app">Communications:</strong> Send transaction confirmations, campaign updates, and (with your consent) product announcements.</li>
                </ul>
                <DocH3>Legal basis</DocH3>
                <p>
                    Our legal bases for processing under the NDPA are: (a) performance of a contract (account operations, scoring and analytics you request, campaign operations), (b) compliance with a legal obligation (KYC, tax), (c) legitimate interest (fraud prevention, platform security, aggregated benchmarking), and (d) consent (connecting social media accounts, marketing communications).
                </p>
            </DocSection>

            <DocSection id="viewly-score" title="4. The Viewly Score — Automated Analysis">
                <p>
                    The Viewly Score (0–100) is generated by automated analysis of the data described in Section 2. It evaluates signals such as follower authenticity, engagement quality, growth patterns, content performance, and campaign track record, benchmarked against comparable creators.
                </p>
                <ul className="list-disc list-inside space-y-2 text-sm mt-4">
                    <li>
                        Your score may affect which campaigns you can access and the rate guidance brands see. Because of this, you have the right to request human review: any creator can dispute their score through their dashboard or by emailing <a href="mailto:privacy@viewly.africa" className="text-accent-app hover:underline underline-offset-2">privacy@viewly.africa</a>, and a member of our team will review the underlying signals and respond.
                    </li>
                    <li>Your score identifies statistical patterns; it is not an accusation of wrongdoing.</li>
                    <li>
                        <strong className="text-app">Public score badges:</strong> If you generate a shareable score badge or public score link, the score, tier, and basic profile information you choose to include become publicly visible. You control whether to create and share a badge, and you can disable a public badge at any time from your dashboard.
                    </li>
                    <li>Brands and agencies using Viewly can view creator scores and analytics reports as part of the service. Your bank details, contact details, and identity documents are never included in these reports.</li>
                </ul>
            </DocSection>

            <DocSection id="sharing" title="5. Data Sharing">
                <p>We share your data only in the following circumstances:</p>
                <div className="space-y-3 mt-4">
                    {[
                        ["Payment processors", "Paystack (primary) and Flutterwave (secondary), and for international brand billing, Stripe — all PCI-DSS compliant. They receive only the data required to complete transactions."],
                        ["Identity verification providers", "Where a KYC provider (such as Smile Identity or an equivalent) is used, only the data necessary for the check is transmitted; NIN/BVN values are transmitted securely for verification and stored by us only as a one-way hash."],
                        ["Social data aggregation providers", "We may use authorised creator-data infrastructure providers to facilitate account connections and retrieve platform API data on our instructions. These providers act as our processors, are bound by data processing agreements, and may not use your data for their own purposes."],
                        ["Cloud hosting and infrastructure", "Our platform is hosted on Amazon Web Services with content delivery via Cloudflare (see Section 6 on international transfers)."],
                        ["Campaign reporting to brands", "Brands receive campaign reports containing creator-attributed performance data and scores. Creator bank details and identity documents are never shared with brands."],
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
                <p className="text-sm mt-4">
                    Our use of information received from Google APIs adheres to the{" "}
                    <a
                        href="https://developers.google.com/terms/api-services-user-data-policy"
                        target="_blank"
                        rel="noreferrer"
                        className="text-accent-app hover:underline underline-offset-2"
                    >
                        Google API Services User Data Policy
                    </a>
                    , including the Limited Use requirements. Our use of data received from Meta and TikTok platforms complies with those platforms&apos; developer terms and is limited to the purposes described in this policy.
                </p>
            </DocSection>

            <DocSection id="international" title="6. International Data Transfers">
                <p>
                    Our servers are located in the AWS Africa (Cape Town) region, and some of our processors (including social data aggregation providers and payment/infrastructure providers) process data outside Nigeria. Where personal data is transferred outside Nigeria, we do so in accordance with the NDPA — relying on transfers to jurisdictions with adequate protection or on contractual safeguards (data processing agreements incorporating appropriate protection clauses) with each processor. A list of our current processors and transfer safeguards is available on request at <a href="mailto:privacy@viewly.africa" className="text-accent-app hover:underline underline-offset-2">privacy@viewly.africa</a>.
                </p>
            </DocSection>

            <DocSection id="retention" title="7. Data Retention">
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
                            <tr><td className="py-3 pr-8">Connected social media API data</td><td className="py-3">Duration of connection; deleted or anonymised within 90 days of disconnection (see Section 8)</td></tr>
                            <tr><td className="py-3 pr-8">NIN / BVN hashes</td><td className="py-3">Duration of account + 6 years (legal obligation)</td></tr>
                            <tr><td className="py-3 pr-8">Transaction and payout records</td><td className="py-3">7 years (FIRS / tax compliance)</td></tr>
                            <tr><td className="py-3 pr-8">Campaign content links</td><td className="py-3">2 years after campaign closure</td></tr>
                            <tr><td className="py-3 pr-8">View verification data</td><td className="py-3">1 year after campaign closure</td></tr>
                            <tr><td className="py-3 pr-8">Viewly Score history</td><td className="py-3">Duration of account + 1 year</td></tr>
                            <tr><td className="py-3 pr-8">Support communications</td><td className="py-3">3 years</td></tr>
                            <tr><td className="py-3 pr-8">Server and access logs</td><td className="py-3">90 days</td></tr>
                        </tbody>
                    </table>
                </div>
                <p className="text-sm mt-4">
                    Aggregated, anonymised benchmark data that no longer identifies you may be retained indefinitely.
                </p>
            </DocSection>

            <DocSection id="disconnect-delete" title="8. Disconnecting Accounts & Data Deletion">
                <p>You are in control of your connected accounts and your data:</p>
                <ul className="list-disc list-inside space-y-2 text-sm mt-3">
                    <li>
                        <strong className="text-app">Disconnect a platform:</strong> You can disconnect any linked social media account at any time from <strong className="text-app">Dashboard → Settings → Connected Accounts</strong>. When you disconnect, we stop collecting new data from that platform immediately, and data obtained from that platform&apos;s API is deleted or anonymised within 90 days, except where retention is required by law (for example, records of campaigns you were paid for).
                    </li>
                    <li>
                        <strong className="text-app">Revoke access at the platform:</strong> You can also revoke Viewly&apos;s access directly in each platform&apos;s own settings (for example, Facebook/Instagram: Settings → Apps and Websites; TikTok: Settings → Security → Apps; Google: <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer" className="text-accent-app hover:underline underline-offset-2">myaccount.google.com/permissions</a>). Revoking access there has the same effect as disconnecting.
                    </li>
                    <li>
                        <strong className="text-app">Delete your Viewly account:</strong> Request deletion from <strong className="text-app">Dashboard → Settings → Delete Account</strong> or by emailing <a href="mailto:privacy@viewly.africa" className="text-accent-app hover:underline underline-offset-2">privacy@viewly.africa</a> from your registered email address. We will delete your personal data within 30 days, subject to the legal retention obligations in Section 7.
                    </li>
                    <li>Data deletion requests relating specifically to data obtained from Meta or TikTok platforms can be made through the same channels and will be honoured within the same timelines.</li>
                </ul>
            </DocSection>

            <DocSection id="security" title="9. Security">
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

            <DocSection id="your-rights" title="10. Your Rights">
                <p>Under the NDPA, you have the following rights regarding your personal data:</p>
                <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    {[
                        ["Right of access", "Request a copy of the personal data we hold about you."],
                        ["Right to rectification", "Correct inaccurate or incomplete personal data."],
                        ["Right to erasure", "Request deletion of your data (subject to legal retention obligations)."],
                        ["Right to restrict processing", "Ask us to limit how we use your data in certain circumstances."],
                        ["Right to data portability", "Receive your data in a structured, machine-readable format."],
                        ["Right to object", "Object to processing based on legitimate interests or for direct marketing."],
                        ["Rights re: automated decisions", "Request human review of your Viewly Score as described in Section 4."],
                    ].map(([right, desc]) => (
                        <div key={right} className="p-4 rounded-xl border border-app bg-surface/60 text-sm">
                            <p className="font-semibold text-app mb-1">{right}</p>
                            <p className="text-app-2">{desc}</p>
                        </div>
                    ))}
                </div>
                <p className="mt-4">
                    To exercise any of these rights, email <a href="mailto:privacy@viewly.africa" className="text-accent-app hover:underline underline-offset-2">privacy@viewly.africa</a>. We will respond within 30 days.
                </p>
            </DocSection>

            <DocSection id="cookies" title="11. Cookies">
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

            <DocSection id="age" title="12. Age Requirement">
                <p>
                    Viewly is available only to persons aged <strong className="text-app">18 and over</strong>. By registering, you confirm that you are at least 18 years old. Brands and agencies must be registered businesses with adult authorised representatives. We do not knowingly collect personal data from anyone under 18. If we become aware that a user is under 18, we will close the account and delete the associated personal data in accordance with Section 8.
                </p>
            </DocSection>

            <DocSection id="changes" title="13. Changes to This Policy">
                <p>
                    We may update this Privacy Policy from time to time. Material changes will be announced on the Platform and, where appropriate, by email, at least 14 days before they take effect. The &quot;Last updated&quot; date at the top reflects the current version.
                </p>
            </DocSection>

            <DocSection id="contact" title="14. Contact">
                <p>For privacy inquiries, data requests, or complaints:</p>
                <div className="mt-4 p-5 rounded-2xl border border-app bg-surface/60 text-sm space-y-1">
                    <p><strong className="text-app">Data Protection Officer</strong></p>
                    <p className="text-app-2">Viewly Africa Limited (a Yosh Digitals company)</p>
                    <p className="text-app-2">Lagos, Nigeria</p>
                    <p><a href="mailto:privacy@viewly.africa" className="text-accent-app hover:underline underline-offset-2">privacy@viewly.africa</a></p>
                </div>
                <p className="mt-4 text-sm">
                    You also have the right to lodge a complaint with the <strong className="text-app">Nigeria Data Protection Commission (NDPC)</strong> at <a href="https://ndpc.gov.ng" target="_blank" rel="noreferrer" className="text-accent-app hover:underline underline-offset-2">ndpc.gov.ng</a>.
                </p>
            </DocSection>
        </DocPageLayout>
    );
}
