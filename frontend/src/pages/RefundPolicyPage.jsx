import DocPageLayout, { DocSection, DocH3, DocCallout } from "@/components/DocPageLayout";

const SECTIONS = [
    { id: "overview",         label: "Overview" },
    { id: "brand-refunds",    label: "Brand Refunds" },
    { id: "creator-disputes", label: "Creator Payment Disputes" },
    { id: "process",          label: "Refund Process" },
    { id: "exclusions",       label: "Non-Refundable Items" },
    { id: "contact",          label: "Contact" },
];

export default function RefundPolicyPage() {
    return (
        <DocPageLayout
            category="Legal"
            title="Refund Policy"
            subtitle="Our commitment to fair billing for brands and fair payment for creators."
            lastUpdated="1 May 2026"
            sections={SECTIONS}
        >
            <DocSection id="overview" title="1. Overview">
                <p>
                    Viewly Africa operates on a performance model: brands pay only for verified views, and creators earn only from verified views. This model is designed to be fair by default — you are not charged for outcomes that did not happen.
                </p>
                <p>
                    This Refund Policy governs the circumstances under which brands may receive a refund of campaign funds, and how creators may dispute payment calculations.
                </p>
                <DocCallout accent>
                    Unused campaign budget is always returned to brands. This is automatic — you do not need to request it.
                </DocCallout>
            </DocSection>

            <DocSection id="brand-refunds" title="2. Brand Refunds">
                <DocH3>Automatic unused budget return</DocH3>
                <p>
                    When a campaign closes, brands are charged only for verified views generated. Any budget that was allocated but not consumed (because the campaign did not reach its view target) is returned automatically within <strong className="text-app">5 business days</strong> of campaign closure.
                </p>

                <DocH3>Campaign cancellation before launch</DocH3>
                <p>
                    If a campaign is cancelled after approval but <em>before</em> any creators have posted content:
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>100% of the campaign budget is returned within 5 business days.</li>
                    <li>No cancellation fee applies.</li>
                </ul>

                <DocH3>Campaign cancellation after launch</DocH3>
                <p>
                    If a brand cancels a campaign after creators have posted content:
                </p>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Verified views accumulated up to the cancellation time are charged at the agreed CPM.</li>
                    <li>Remaining budget beyond the verified view charge is returned within 5 business days.</li>
                    <li>Creator payouts for views accumulated before cancellation are honoured in full.</li>
                </ul>

                <DocH3>Platform malfunctions</DocH3>
                <p>
                    If a platform malfunction (system outage, tracking failure) causes verifiable under-counting of views during a campaign, affected brands are credited the estimated value of lost verified views in their next campaign. We do not issue cash refunds for platform malfunctions — we issue campaign credit.
                </p>

                <DocH3>View inflation disputes</DocH3>
                <p>
                    If Viewly's review confirms that a creator used artificial means to inflate views, the views from that creator are removed from the campaign count and the associated billing is reversed. Brands are refunded the overbilled amount within 5 business days.
                </p>

                <div className="overflow-x-auto mt-6">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-app text-left">
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 pr-8">Scenario</th>
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3 pr-8">Refund</th>
                                <th className="pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-app-3">Timeline</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-app text-app-2">
                            <tr><td className="py-3 pr-8">Unused budget (campaign ended)</td><td className="py-3 pr-8 text-app">Full unused amount</td><td className="py-3">5 business days</td></tr>
                            <tr><td className="py-3 pr-8">Cancel before any creator posts</td><td className="py-3 pr-8 text-app">100% of budget</td><td className="py-3">5 business days</td></tr>
                            <tr><td className="py-3 pr-8">Cancel after creator posts</td><td className="py-3 pr-8 text-app">Budget minus verified views charged</td><td className="py-3">5 business days</td></tr>
                            <tr><td className="py-3 pr-8">Platform malfunction</td><td className="py-3 pr-8 text-app">Campaign credit</td><td className="py-3">Next campaign</td></tr>
                            <tr><td className="py-3 pr-8">Confirmed view inflation</td><td className="py-3 pr-8 text-app">Overbilled amount refunded</td><td className="py-3">5 business days</td></tr>
                        </tbody>
                    </table>
                </div>
            </DocSection>

            <DocSection id="creator-disputes" title="3. Creator Payment Disputes">
                <DocH3>How disputes are raised</DocH3>
                <p>
                    If you believe your verified view count or payout amount is incorrect, you may raise a dispute through your creator dashboard within <strong className="text-app">7 calendar days</strong> of a campaign closing. After this window, payment records are finalised and cannot be adjusted.
                </p>

                <DocH3>Grounds for a valid dispute</DocH3>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Your content was publicly available for the full campaign window but views were not tracked.</li>
                    <li>The verified view count differs materially (more than 15%) from the platform-reported view count without explanation.</li>
                    <li>A payout was not received within 5 business days of the stated payment date.</li>
                    <li>A payout was made to the wrong bank account due to a platform error (not creator error).</li>
                </ul>

                <DocH3>What does not qualify as a dispute</DocH3>
                <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Verified view counts being lower than raw platform view counts — this is expected and explained in our Verification Methodology.</li>
                    <li>Payout delays caused by incorrect bank details submitted by the creator.</li>
                    <li>Content removed from the platform by the creator during the campaign window.</li>
                </ul>

                <DocH3>Dispute timeline</DocH3>
                <p>
                    Viewly will acknowledge a dispute within 2 business days and issue a finding within 7 business days. If the dispute is upheld, corrected payment is made within 5 business days of the finding.
                </p>
            </DocSection>

            <DocSection id="process" title="4. Refund Process">
                <p>
                    Refunds to brands are issued to the original payment method (bank account or card) used for the campaign deposit. For corporate clients on invoice terms, credits are applied to the next invoice.
                </p>
                <p>
                    Creator payment adjustments are made via direct bank transfer to the creator's registered Nigerian bank account.
                </p>
                <DocCallout>
                    Viewly does not issue refunds in cash, crypto, or any method other than the original payment channel or direct bank transfer.
                </DocCallout>
            </DocSection>

            <DocSection id="exclusions" title="5. Non-Refundable Items">
                <ul className="list-disc list-inside space-y-2 text-sm mt-2">
                    <li>The 15% Viewly platform fee on verified views that were legitimately delivered.</li>
                    <li>Campaign management or setup charges for bespoke enterprise campaigns (where applicable).</li>
                    <li>Any funds forfeited due to confirmed fraud or Terms of Service violations by the requesting party.</li>
                    <li>Unused campaign credit granted as a malfunction remedy (campaign credit cannot be converted to cash).</li>
                </ul>
            </DocSection>

            <DocSection id="contact" title="6. Contact">
                <p>To initiate a refund request or payment dispute:</p>
                <div className="mt-4 p-5 rounded-2xl border border-app bg-surface/60 text-sm space-y-1">
                    <p><strong className="text-app">Viewly Africa Support</strong></p>
                    <p><a href="mailto:support@viewlyafrica.com" className="text-accent-app hover:underline underline-offset-2">support@viewlyafrica.com</a></p>
                    <p className="text-app-2 text-xs mt-2">Please include your account email, campaign ID, and a brief description of the issue.</p>
                </div>
            </DocSection>
        </DocPageLayout>
    );
}
