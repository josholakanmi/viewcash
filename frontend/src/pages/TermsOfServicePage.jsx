import DocPageLayout, { DocSection, DocH3, DocCallout } from "@/components/DocPageLayout";

const SECTIONS = [
    { id: "acceptance",    label: "Acceptance of Terms" },
    { id: "definitions",   label: "Definitions" },
    { id: "eligibility",   label: "Eligibility" },
    { id: "accounts",      label: "Accounts" },
    { id: "creator-terms", label: "Creator Terms" },
    { id: "brand-terms",   label: "Brand Terms" },
    { id: "prohibited",    label: "Prohibited Conduct" },
    { id: "ip",            label: "Intellectual Property" },
    { id: "liability",     label: "Limitation of Liability" },
    { id: "termination",   label: "Termination" },
    { id: "governing-law", label: "Governing Law" },
    { id: "contact",       label: "Contact" },
];

export default function TermsOfServicePage() {
    return (
        <DocPageLayout
            category="Legal"
            title="Terms of Service"
            subtitle="Please read these terms carefully before using the Viewly Africa platform."
            lastUpdated="1 May 2026"
            sections={SECTIONS}
        >
            <DocSection id="acceptance" title="1. Acceptance of Terms">
                <p>
                    By accessing or using the Viewly Africa platform (the "Platform"), operated by Yosh Digitals Ltd ("Viewly", "we", "us", or "our"), you agree to be bound by these Terms of Service ("Terms") and our Privacy Policy. If you do not agree to these Terms, you must not use the Platform.
                </p>
                <p>
                    These Terms constitute a legally binding agreement between you and Yosh Digitals Ltd, a company registered in Nigeria. We reserve the right to modify these Terms at any time. Continued use of the Platform after modifications constitutes acceptance of the updated Terms.
                </p>
            </DocSection>

            <DocSection id="definitions" title="2. Definitions">
                <ul className="space-y-2">
                    {[
                        ["Platform", "The Viewly Africa website, web application, APIs, and related services."],
                        ["Creator", "An individual who registers to post campaign content and earn Naira from verified views."],
                        ["Brand", "A company or business entity that registers to create and fund advertising campaigns."],
                        ["Campaign", "A brand-initiated content promotion with a defined brief, budget, CPM rate, and campaign window."],
                        ["CPM", "Cost Per Mille — the amount paid per 1,000 verified views."],
                        ["Verified View", "A view that satisfies all conditions defined in our Verification Methodology."],
                        ["Earnings", "The Naira amount owed to a creator based on verified views accumulated during a campaign."],
                    ].map(([term, def]) => (
                        <li key={term} className="flex gap-2 text-sm">
                            <strong className="text-app min-w-[110px] flex-shrink-0">{term}:</strong>
                            <span>{def}</span>
                        </li>
                    ))}
                </ul>
            </DocSection>

            <DocSection id="eligibility" title="3. Eligibility">
                <DocH3>Creators</DocH3>
                <p>To register as a creator you must:</p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Be at least 15 years of age.</li>
                    <li>Be a Nigerian resident with a valid NIN or BVN.</li>
                    <li>Hold an active account with a Nigerian commercial or microfinance bank.</li>
                    <li>Maintain at least one public social media account on a supported platform.</li>
                </ul>
                <DocH3>Brands</DocH3>
                <p>To register as a brand you must:</p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Be a registered Nigerian business with a valid RC Number (CAC) and TIN.</li>
                    <li>Provide a valid government-issued ID for the authorised representative.</li>
                    <li>Agree to the Brand Advertising Guidelines.</li>
                </ul>
            </DocSection>

            <DocSection id="accounts" title="4. Accounts">
                <p>
                    You are responsible for maintaining the confidentiality of your account credentials. You must notify us immediately at <a href="mailto:support@viewlyafrica.com" className="text-accent-app hover:underline underline-offset-2">support@viewlyafrica.com</a> if you suspect unauthorised access to your account.
                </p>
                <p>
                    You may not share, sell, transfer, or sublicense your account. Each individual or business entity may hold only one creator account and one brand account. Duplicate accounts are subject to immediate suspension.
                </p>
                <DocCallout>
                    Viewly Africa will never ask for your account password by email, phone, or social media. Do not share your credentials with anyone claiming to represent us.
                </DocCallout>
            </DocSection>

            <DocSection id="creator-terms" title="5. Creator Terms">
                <DocH3>Content obligations</DocH3>
                <p>By participating in a campaign, you agree to:</p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Post content that is original and compliant with the campaign brief.</li>
                    <li>Disclose sponsored content in compliance with the Nigerian Advertising Regulatory Council (ARCON) guidelines.</li>
                    <li>Keep campaign content public for the full campaign tracking window.</li>
                    <li>Not inflate view counts through artificial means.</li>
                </ul>
                <DocH3>Earnings and payouts</DocH3>
                <p>
                    Earnings are calculated based on verified views at the applicable campaign CPM. Payouts are made within 48 hours of campaign cycle closure to your registered Nigerian bank account. Viewly retains a 15% platform fee. You are solely responsible for any applicable income tax on earnings received.
                </p>
                <DocH3>Account suspension</DocH3>
                <p>
                    Confirmed use of bots, purchased views, or other artificial engagement methods will result in immediate and permanent account suspension. Any pending earnings at the time of suspension are forfeited.
                </p>
            </DocSection>

            <DocSection id="brand-terms" title="6. Brand Terms">
                <DocH3>Campaign content and brand safety</DocH3>
                <p>
                    Brands must ensure campaign briefs comply with ARCON guidelines and Nigerian law. Viewly reserves the right to reject or remove campaign briefs that promote illegal products, misleading claims, or content harmful to consumers.
                </p>
                <DocH3>Budget and billing</DocH3>
                <p>
                    Campaign budgets are held in escrow upon campaign approval. Brands are billed only for verified views at the agreed CPM rate plus the 15% platform fee. Unused budget is returned within 5 business days of campaign closure.
                </p>
                <DocH3>Refunds</DocH3>
                <p>
                    Refund eligibility is governed by the <a href="/legal/refund" className="text-accent-app hover:underline underline-offset-2">Refund Policy</a>.
                </p>
            </DocSection>

            <DocSection id="prohibited" title="7. Prohibited Conduct">
                <p>You must not use the Platform to:</p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Violate any applicable Nigerian law or regulation.</li>
                    <li>Commit fraud, including identity fraud or view fraud.</li>
                    <li>Introduce malware, viruses, or disruptive code.</li>
                    <li>Scrape, crawl, or copy Platform data without written permission.</li>
                    <li>Circumvent any access controls, security features, or payment systems.</li>
                    <li>Harass, threaten, or harm other users of the Platform.</li>
                    <li>Create multiple accounts to circumvent restrictions or suspensions.</li>
                </ul>
                <p className="mt-4">Violations may result in account suspension, legal action, or both.</p>
            </DocSection>

            <DocSection id="ip" title="8. Intellectual Property">
                <p>
                    The Viewly Africa brand, platform design, logo, and proprietary algorithms are the intellectual property of Yosh Digitals Ltd. You may not reproduce, distribute, or create derivative works without express written consent.
                </p>
                <p>
                    Creators retain ownership of their content. By participating in a campaign, creators grant Viewly a non-exclusive, royalty-free licence to use campaign content for reporting and promotional purposes (e.g., case studies, Platform marketing) unless otherwise agreed.
                </p>
                <p>
                    Brands retain ownership of their campaign briefs and brand assets. By uploading assets to the Platform, brands grant Viewly a licence to distribute those assets to participating creators.
                </p>
            </DocSection>

            <DocSection id="liability" title="9. Limitation of Liability">
                <p>
                    To the maximum extent permitted by Nigerian law, Yosh Digitals Ltd, its officers, directors, and employees are not liable for:
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Indirect, incidental, or consequential damages arising from use of the Platform.</li>
                    <li>Loss of earnings caused by platform downtime, API failures, or social platform changes.</li>
                    <li>Actions of third-party creators or brands on the Platform.</li>
                    <li>Inaccuracies in view counts caused by social platform API limitations.</li>
                </ul>
                <p className="mt-4">
                    Our total liability in any dispute is capped at the amount you paid to Viewly in the three months preceding the dispute.
                </p>
            </DocSection>

            <DocSection id="termination" title="10. Termination">
                <p>
                    You may close your account at any time by contacting support. We may suspend or terminate accounts that violate these Terms, with or without prior notice. Upon termination, any pending verified earnings owed to you (subject to fraud review) will be paid out within 10 business days.
                </p>
            </DocSection>

            <DocSection id="governing-law" title="11. Governing Law">
                <p>
                    These Terms are governed by the laws of the Federal Republic of Nigeria. Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the Nigerian courts.
                </p>
            </DocSection>

            <DocSection id="contact" title="12. Contact">
                <p>For questions about these Terms, contact us at:</p>
                <div className="mt-4 p-5 rounded-2xl border border-app bg-surface/60 text-sm space-y-1">
                    <p><strong className="text-app">Yosh Digitals Ltd</strong></p>
                    <p className="text-app-2">Lagos, Nigeria</p>
                    <p><a href="mailto:legal@viewlyafrica.com" className="text-accent-app hover:underline underline-offset-2">legal@viewlyafrica.com</a></p>
                </div>
            </DocSection>
        </DocPageLayout>
    );
}
