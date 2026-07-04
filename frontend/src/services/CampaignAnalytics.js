/**
 * ViewPay Africa — Campaign Analytics Engine
 *
 * Handles per-platform metric definitions, normalization, and scoring.
 * Each platform has different APIs, min watch times, and engagement metrics.
 *
 * In production: each platform section maps to a real API integration.
 * Data flows: Platform API → ViewPay backend → normalized here for display.
 */

// ── Platform Definitions ──────────────────────────────────────────────────────
export const PLATFORMS = {
    instagram: {
        name: "Instagram",
        color: "#E1306C",
        // Instagram Graph API v18
        // Requires: pages_read_engagement, instagram_basic, instagram_manage_insights
        apiVersion:    "v18.0",
        baseUrl:       "https://graph.facebook.com",
        // A "view" is counted after 3 continuous seconds on a Reel
        minWatchSeconds: 3,
        // Instagram counts "reach" (unique accounts) not raw views
        primaryMetric: "reach",
        metrics: {
            reach:              { label: "Reach",              type: "count",      verifiable: true },
            impressions:        { label: "Impressions",        type: "count",      verifiable: false }, // includes repeat views
            plays:              { label: "Video Plays",        type: "count",      verifiable: true  },
            likes:              { label: "Likes",              type: "count",      verifiable: true  },
            comments:           { label: "Comments",           type: "count",      verifiable: true  },
            shares:             { label: "Shares",             type: "count",      verifiable: true  },
            saved:              { label: "Saves",              type: "count",      verifiable: true  },
            replies:            { label: "Story Replies",      type: "count",      verifiable: true  },
            avg_watch_time:     { label: "Avg Watch Time",     type: "duration",   verifiable: true  },
            total_watch_time:   { label: "Total Watch Time",   type: "duration",   verifiable: false },
            profile_visits:     { label: "Profile Visits",     type: "count",      verifiable: false },
            website_clicks:     { label: "Website Clicks",     type: "count",      verifiable: true  },
        },
        // What we bill on (verified plays ≥ 3s)
        billingMetric: "plays",
        // Instagram engagement rate formula: (likes+comments+saves+shares) / reach
        engagementFormula: (m) =>
            ((m.likes + m.comments + (m.saved||0) + (m.shares||0)) / (m.reach || 1)) * 100,
        fraudSignals: [
            "Comment velocity spike > 50/min",
            "Like spike within 5 minutes of posting",
            "Reach > impressions (impossible — flag immediately)",
            "All comments from accounts < 30 days old",
            "Sudden reach jump > 10x historical average",
        ],
    },

    youtube: {
        name: "YouTube",
        color: "#FF0000",
        // YouTube Data API v3 + YouTube Analytics API
        // Requires: youtube.readonly, yt-analytics.readonly
        apiVersion:    "v3",
        baseUrl:       "https://www.googleapis.com/youtube",
        // YouTube counts a view after 30 seconds (or full video if < 30s)
        minWatchSeconds: 30,
        primaryMetric: "views",
        metrics: {
            views:                  { label: "Views",               type: "count",    verifiable: true  },
            watch_time_minutes:     { label: "Watch Time (min)",     type: "duration", verifiable: true  },
            avg_view_duration:      { label: "Avg View Duration",    type: "duration", verifiable: true  },
            avg_view_percentage:    { label: "Avg View Percentage",  type: "percent",  verifiable: true  },
            impressions:            { label: "Impressions",          type: "count",    verifiable: false },
            impressions_ctr:        { label: "Impression CTR",       type: "percent",  verifiable: true  },
            likes:                  { label: "Likes",                type: "count",    verifiable: true  },
            dislikes:               { label: "Dislikes",             type: "count",    verifiable: false }, // hidden in UI
            comments:               { label: "Comments",             type: "count",    verifiable: true  },
            shares:                 { label: "Shares",               type: "count",    verifiable: true  },
            subscribers_gained:     { label: "Subscribers Gained",   type: "count",    verifiable: true  },
            subscribers_lost:       { label: "Subscribers Lost",     type: "count",    verifiable: false },
            // Audience retention is YouTube's killer metric
            audience_retention:     { label: "Audience Retention",   type: "curve",    verifiable: true  },
            card_click_rate:        { label: "Card Click Rate",      type: "percent",  verifiable: true  },
            end_screen_click_rate:  { label: "End Screen CTR",       type: "percent",  verifiable: true  },
            revenue_per_mille:      { label: "CPM (₦)",              type: "currency", verifiable: false },
        },
        billingMetric: "views",
        // YouTube engagement: (likes + comments) / views
        engagementFormula: (m) =>
            ((m.likes + m.comments) / (m.views || 1)) * 100,
        // YouTube provides the richest fraud detection via audience retention curves
        // Bots cause a flat 0% retention curve (they don't actually watch)
        fraudSignals: [
            "Avg view duration < 5s on videos > 2 min",
            "Retention curve is flat (0% drop-off pattern)",
            "Views spike but watch time does not move proportionally",
            "Geographic views 100% single country with no local audience history",
            "No impression data (views not coming from YouTube surface)",
        ],
    },

    tiktok: {
        name: "TikTok",
        color: "#010101",
        // TikTok for Business API / Research API
        // Note: TikTok API is the most restrictive — requires app approval
        apiVersion:    "v2",
        baseUrl:       "https://business-api.tiktok.com/open_api",
        // TikTok counts a view immediately on auto-play — our threshold is full play
        minWatchSeconds: 0, // full video play required for billing
        primaryMetric: "video_views",
        metrics: {
            video_views:        { label: "Video Views",       type: "count",    verifiable: true  },
            unique_viewers:     { label: "Unique Viewers",    type: "count",    verifiable: true  },
            play_duration:      { label: "Total Play Time",   type: "duration", verifiable: true  },
            avg_play_duration:  { label: "Avg Play Duration", type: "duration", verifiable: true  },
            completion_rate:    { label: "Completion Rate",   type: "percent",  verifiable: true  },  // % that watched full video
            profile_visits:     { label: "Profile Visits",    type: "count",    verifiable: false },
            likes:              { label: "Likes",             type: "count",    verifiable: true  },
            comments:           { label: "Comments",          type: "count",    verifiable: true  },
            shares:             { label: "Shares",            type: "count",    verifiable: true  },
            reach:              { label: "Reach",             type: "count",    verifiable: true  },
            followers_gained:   { label: "Followers Gained",  type: "count",    verifiable: false },
        },
        billingMetric: "unique_viewers",
        engagementFormula: (m) =>
            ((m.likes + m.comments + m.shares) / (m.video_views || 1)) * 100,
        fraudSignals: [
            "Completion rate < 2% (bots start then immediately drop)",
            "Views >> unique viewers by 10x+ (bot replay loops)",
            "All views from FYP with zero profile visits",
            "No sound-on data (TikTok tracks this — bots skip it)",
            "Like-to-view ratio > 30% (only happens in bot pods)",
        ],
    },

    twitter: {
        name: "X (Twitter)",
        color: "#1DA1F2",
        // Twitter API v2
        // Requires: tweet.read, users.read, offline.access
        apiVersion:    "v2",
        baseUrl:       "https://api.twitter.com",
        // Twitter counts a video view after 2 seconds at 50% visibility
        minWatchSeconds: 2,
        primaryMetric: "impressions",
        metrics: {
            impressions:        { label: "Impressions",       type: "count",    verifiable: false }, // timeline views
            engagements:        { label: "Engagements",       type: "count",    verifiable: true  },
            video_views:        { label: "Video Views",       type: "count",    verifiable: true  },
            video_view_pct:     { label: "Video Completion",  type: "percent",  verifiable: true  },
            likes:              { label: "Likes",             type: "count",    verifiable: true  },
            retweets:           { label: "Retweets",          type: "count",    verifiable: true  },
            replies:            { label: "Replies",           type: "count",    verifiable: true  },
            quotes:             { label: "Quote Tweets",      type: "count",    verifiable: true  },
            link_clicks:        { label: "Link Clicks",       type: "count",    verifiable: true  },
            detail_expands:     { label: "Detail Expands",    type: "count",    verifiable: false },
            follows:            { label: "Follows from Post", type: "count",    verifiable: false },
            profile_clicks:     { label: "Profile Clicks",    type: "count",    verifiable: false },
        },
        billingMetric: "video_views",
        engagementFormula: (m) =>
            (m.engagements / (m.impressions || 1)) * 100,
        fraudSignals: [
            "Retweet:Like ratio > 5:1 (bot amplification pattern)",
            "Impressions spike with zero engagement",
            "All engagements within 60s of posting (bot wave)",
            "Replies containing only emoji or 1 word",
            "Account age < 7 days making up > 30% of engagements",
        ],
    },

    facebook: {
        name: "Facebook",
        color: "#1877F2",
        // Meta Graph API v18 (same base as Instagram)
        // Requires: pages_read_engagement, pages_show_list, read_insights
        apiVersion:    "v18.0",
        baseUrl:       "https://graph.facebook.com",
        // Facebook counts a video view after 3 continuous seconds
        minWatchSeconds: 3,
        primaryMetric: "video_views",
        metrics: {
            video_views:        { label: "Video Views",        type: "count",    verifiable: true  },
            unique_viewers:     { label: "Unique Viewers",     type: "count",    verifiable: true  },
            reach:              { label: "Reach",              type: "count",    verifiable: true  },
            impressions:        { label: "Impressions",        type: "count",    verifiable: false },
            avg_watch_time:     { label: "Avg Watch Time",     type: "duration", verifiable: true  },
            total_watch_time:   { label: "Total Watch Time",   type: "duration", verifiable: false },
            likes:              { label: "Likes",              type: "count",    verifiable: true  },
            comments:           { label: "Comments",           type: "count",    verifiable: true  },
            shares:             { label: "Shares",             type: "count",    verifiable: true  },
            reactions:          { label: "Reactions",          type: "count",    verifiable: true  },
            link_clicks:        { label: "Link Clicks",        type: "count",    verifiable: true  },
            page_visits:        { label: "Page Visits",        type: "count",    verifiable: false },
            followers_gained:   { label: "Followers Gained",  type: "count",    verifiable: false },
        },
        billingMetric: "video_views",
        engagementFormula: (m) =>
            ((m.likes + m.comments + m.shares + (m.reactions||0)) / (m.reach || 1)) * 100,
        fraudSignals: [
            "Views spike with no proportional reach increase",
            "Avg watch time < 1s (bots trigger the view event then leave)",
            "Reach > unique_viewers by 5x+ (bot replay loops)",
            "All reactions within 2 minutes of posting",
            "Comment velocity > 30/min from accounts < 14 days old",
        ],
    },
};

// ── Minimum watch-time labels for UI ──────────────────────────────────────────
export const PLATFORM_MIN_WATCH_LABELS = {
    instagram: "3 continuous seconds on a Reel",
    youtube:   "30 seconds (or full video if under 30s)",
    tiktok:    "Full video play-through",
    twitter:   "2 seconds at ≥50% visibility",
    facebook:  "3 continuous seconds on a video or Reel",
};

// ── Normalization: convert raw platform metrics to ViewPay standard ───────────
/**
 * Normalize any platform's raw API response into a standard ViewPay metric object.
 * This is the adapter layer between platform APIs and our billing engine.
 */
export function normalizeMetrics(platform, rawData) {
    const def = PLATFORMS[platform];
    if (!def) throw new Error(`Unknown platform: ${platform}`);

    const normalized = {
        platform,
        billingViews:      rawData[def.billingMetric] || 0,
        engagementRate:    def.engagementFormula(rawData).toFixed(2),
        primaryCount:      rawData[def.primaryMetric] || 0,
        raw:               rawData,
        // Standard derived metrics
        verifiedViews:     0, // set after fraud scoring pass
        fraudViews:        0,
        reviewViews:       0,
    };

    return normalized;
}

// ── CPM calculation ───────────────────────────────────────────────────────────
/**
 * Calculate payout from verified views.
 * CPM is set per campaign by the brand.
 *
 * @param {number} verifiedViews
 * @param {number} cpmNaira        - Cost per 1,000 verified views in ₦
 * @returns {{ gross, creatorShare, platformFee }}
 */
export function calculatePayout(verifiedViews, cpmNaira) {
    const gross         = (verifiedViews / 1000) * cpmNaira;
    const creatorShare  = gross * 0.85;
    const platformFee   = gross * 0.15;
    return {
        gross:          Math.round(gross),
        creatorShare:   Math.round(creatorShare),
        platformFee:    Math.round(platformFee),
        formula:        `${verifiedViews.toLocaleString()} ÷ 1,000 × ₦${cpmNaira.toLocaleString()} × 0.85`,
    };
}

// ── Campaign performance scoring ──────────────────────────────────────────────
/**
 * Score a campaign's overall performance.
 * Returns a grade (A–F) and performance insights.
 *
 * @param {Object} campaign
 * @param {number} campaign.budget              - Total campaign budget in ₦
 * @param {number} campaign.spent               - Amount spent so far in ₦
 * @param {number} campaign.verifiedViews        - Verified human views
 * @param {number} campaign.totalViews           - All views (including bots)
 * @param {number} campaign.engagementRate       - Avg engagement rate %
 * @param {number} campaign.targetViews          - Planned views goal
 * @param {string} campaign.platform
 */
export function scoreCampaign(campaign) {
    const {
        budget, spent, verifiedViews, totalViews,
        engagementRate, targetViews, platform,
    } = campaign;

    const insights = [];
    let score = 0; // 0–100

    // 1. Verification rate (40% of score)
    const verificationRate = totalViews > 0 ? verifiedViews / totalViews : 0;
    const verScore = Math.round(verificationRate * 40);
    score += verScore;

    if (verificationRate >= 0.95) insights.push({ type: "success", text: "Excellent verification rate — very low bot activity" });
    else if (verificationRate >= 0.80) insights.push({ type: "info",    text: "Good verification rate. Minor bot filtering applied." });
    else if (verificationRate >= 0.60) insights.push({ type: "warning", text: "Moderate bot activity detected. Consider filtering creator audience." });
    else insights.push({ type: "danger", text: `High bot activity (${((1 - verificationRate) * 100).toFixed(0)}% of views filtered). Campaign paused pending review.` });

    // 2. Engagement rate vs platform benchmark (30% of score)
    const benchmarks = { instagram: 3.5, youtube: 2.0, tiktok: 5.0, twitter: 0.5 };
    const benchmark  = benchmarks[platform] || 2.0;
    const engRatio   = engagementRate / benchmark;
    const engScore   = Math.min(30, Math.round(engRatio * 30));
    score += engScore;

    if (engRatio >= 1.5) insights.push({ type: "success", text: `${(engagementRate).toFixed(1)}% engagement — ${((engRatio - 1) * 100).toFixed(0)}% above ${PLATFORMS[platform]?.name} benchmark` });
    else if (engRatio >= 0.8) insights.push({ type: "info",    text: `${(engagementRate).toFixed(1)}% engagement — near ${PLATFORMS[platform]?.name} benchmark of ${benchmark}%` });
    else insights.push({ type: "warning", text: `${(engagementRate).toFixed(1)}% engagement is ${((1 - engRatio) * 100).toFixed(0)}% below benchmark. Review content quality.` });

    // 3. Budget efficiency: verified views per ₦1,000 spent (30% of score)
    const actualCPM = spent > 0 ? (spent / verifiedViews) * 1000 : 0;
    const efficiency = budget > 0 ? verifiedViews / (spent / 1000) : 0;
    const effScore = Math.min(30, Math.round((verificationRate * engRatio) * 30));
    score += effScore;

    if (actualCPM > 0) {
        insights.push({ type: "info", text: `Effective CPM: ₦${Math.round(actualCPM).toLocaleString()} per 1,000 verified views` });
    }

    // Delivery rate
    const deliveryRate = targetViews > 0 ? (verifiedViews / targetViews) * 100 : 0;
    if (deliveryRate < 50 && spent > budget * 0.5) {
        insights.push({ type: "warning", text: `Only ${deliveryRate.toFixed(0)}% of view target delivered at 50% budget spend. Pace is behind.` });
    }

    const grade =
        score >= 85 ? "A" :
        score >= 70 ? "B" :
        score >= 55 ? "C" :
        score >= 40 ? "D" : "F";

    return { score, grade, verificationRate, insights, actualCPM, deliveryRate };
}

// ── Creator scoring (for brand discovery) ────────────────────────────────────
/**
 * Score a creator's fit for a campaign based on their historical data.
 *
 * @param {Object} creator
 * @param {Object} campaign  - { niches, platforms, targetAudience }
 */
export function scoreCreatorFit(creator, campaign) {
    let score = 0;
    const reasons = [];

    // Niche match
    const nicheOverlap = (creator.niches || []).filter(n => campaign.niches?.includes(n)).length;
    if (nicheOverlap > 0) {
        score += Math.min(30, nicheOverlap * 15);
        reasons.push(`${nicheOverlap} matching niche${nicheOverlap > 1 ? "s" : ""}`);
    }

    // Platform match
    const platformMatch = (creator.platforms || []).some(p => campaign.platforms?.includes(p));
    if (platformMatch) { score += 20; reasons.push("active on campaign platform"); }

    // Historical verification rate (most important for brands)
    const vRate = creator.historicalVerificationRate || 0.5;
    score += Math.round(vRate * 30);
    if (vRate >= 0.90) reasons.push(`${(vRate * 100).toFixed(0)}% historical verification rate`);
    else if (vRate < 0.70) reasons.push(`⚠ ${(vRate * 100).toFixed(0)}% verification rate — below average`);

    // Engagement rate
    const engRate = creator.avgEngagementRate || 0;
    score += Math.min(20, Math.round(engRate * 4));
    if (engRate >= 4) reasons.push(`${engRate.toFixed(1)}% engagement rate`);

    return {
        score: Math.min(100, score),
        grade: score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Fair" : "Poor",
        reasons,
    };
}

// ── Fraud pattern descriptions (for admin fraud analyst UI) ──────────────────
export const FRAUD_PATTERNS = [
    {
        id: "bot_farm",
        name: "Bot Farm",
        description: "Coordinated accounts generating fake views at high volume from datacenter IPs",
        signals: ["Datacenter ASN", "No mouse movement", "Headless browser", "Sub-100ms interaction speed"],
        severity: "critical",
    },
    {
        id: "click_farm",
        name: "Human Click Farm",
        description: "Real humans paid to view content — harder to detect but still inauthentic",
        signals: ["Unusual geographic concentration", "Very short session after view", "Low engagement after viewing", "Accounts with minimal profile history"],
        severity: "high",
    },
    {
        id: "view_pod",
        name: "Engagement Pod",
        description: "Groups of real accounts agreeing to artificially like/comment on each other's posts",
        signals: ["Reciprocal follow graph", "Engagement within 30s of posting", "Same 20–50 accounts always engaging", "Comments generic or off-topic"],
        severity: "medium",
    },
    {
        id: "bought_followers",
        name: "Bought Followers",
        description: "Creator purchased followers — inflates reach metrics but not genuine",
        signals: ["Follower:engagement ratio below 0.5%", "Follower spike with no viral content", "High following:follower ratio in audience", "Audience account age < 30 days"],
        severity: "high",
    },
    {
        id: "replay_loop",
        name: "Replay Loop",
        description: "Automated scripts replaying the same video repeatedly from one session",
        signals: ["Views >> unique viewers", "Same IP, multiple device fingerprints", "Watch time perfectly divisible by video length", "No tab-switch events recorded"],
        severity: "critical",
    },
];

// ── ARCON compliance check ────────────────────────────────────────────────────
const REQUIRED_HASHTAGS = ["#Ad", "#Sponsored", "#PaidPartnership", "#Ad_", "#Spon"];

export function checkARCONCompliance(caption = "") {
    const hasDisclosure = REQUIRED_HASHTAGS.some(tag =>
        caption.toLowerCase().includes(tag.toLowerCase())
    );
    return {
        compliant: hasDisclosure,
        requiredTags: REQUIRED_HASHTAGS,
        message: hasDisclosure
            ? "ARCON disclosure present"
            : "Missing required disclosure tag (#Ad, #Sponsored, or #PaidPartnership) per ARCON guidelines",
    };
}
