/**
 * Viewly Africa — View Verification Engine
 *
 * Multi-signal fraud scoring. Each view event is scored 0–100.
 * Score ≥ FRAUD_THRESHOLD → rejected. Score < HUMAN_THRESHOLD → verified.
 * Middle range → flagged for manual review.
 *
 * In production: signals collected here are sent to a backend API
 * that runs the full ML model with IP reputation DB lookups.
 * This module handles client-side signal collection + lightweight scoring.
 */

// ── Thresholds ───────────────────────────────────────────────────────────────
export const FRAUD_THRESHOLD  = 65;  // ≥ 65 → bot, reject
export const REVIEW_THRESHOLD = 40;  // 40–64 → flagged, manual review
// < 40 → verified human view

// ── Signal weights (must sum to 100) ─────────────────────────────────────────
const WEIGHTS = {
    watchDuration:      20,   // did they actually watch it?
    tabVisibility:      15,   // was tab in focus?
    mouseEntropy:       10,   // did mouse move naturally?
    headlessDetection:  15,   // is this a headless browser?
    interactionTiming:  10,   // are interactions suspiciously fast/regular?
    fingerprintConsist:  10,  // does fingerprint match known device?
    velocityCheck:      10,   // is this IP/account view-bombing?
    accountHealth:      10,   // is the account profile suspicious?
};

// ── Known datacenter/bot IP ranges (partial — use MaxMind in production) ─────
const DATACENTER_ASNS = new Set([
    "AS14618", // AWS
    "AS16509", // AWS
    "AS15169", // Google Cloud
    "AS8075",  // Microsoft Azure
    "AS20473", // Vultr
    "AS14061", // DigitalOcean
    "AS63949", // Linode
    "AS24940", // Hetzner
]);

// ── Generic bot comment patterns ──────────────────────────────────────────────
const BOT_COMMENT_PATTERNS = [
    /^nice\s*(post|content|video|one)?[!.]*$/i,
    /^great\s*(post|content|video|work|stuff)?[!.]*$/i,
    /^follow\s*(me|back|for\s*follow)?/i,
    /^check\s*(out)?\s*(my|our)\s*(page|profile|channel)/i,
    /^❤+$/,
    /^🔥+$/,
    /^\d+k?\s*(followers?|likes?)\s*(guaranteed|fast|cheap)/i,
    /^(wow|amazing|awesome|cool)[!.]*$/i,
];

// ── Headless browser detection ────────────────────────────────────────────────
export function detectHeadlessBrowser() {
    const signals = [];

    // Puppeteer/Playwright leaves navigator.webdriver = true
    if (navigator.webdriver) signals.push("webdriver_flag");

    // Headless Chrome has no plugins
    if (!navigator.plugins || navigator.plugins.length === 0)
        signals.push("no_plugins");

    // Real Chrome always has these in languages
    if (!navigator.languages || navigator.languages.length === 0)
        signals.push("no_languages");

    // Headless Chrome doesn't have notification permission UI
    if (!window.Notification)
        signals.push("no_notifications");

    // Chrome DevTools Protocol ghost
    if (window.__nightmare || window._phantom || window.callPhantom)
        signals.push("phantom_detected");

    // WebGL presence check — headless often returns null renderer
    try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
        if (!gl) {
            signals.push("no_webgl");
        } else {
            const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
            if (debugInfo) {
                const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
                if (/SwiftShader|llvmpipe|VirtualBox|VMware/i.test(renderer))
                    signals.push("virtual_renderer");
            }
        }
    } catch (_) {
        signals.push("webgl_error");
    }

    // Chrome has window.chrome in real browsers
    if (!window.chrome && navigator.userAgent.includes("Chrome"))
        signals.push("missing_chrome_object");

    // Consistent screen dimensions — bots often use non-standard resolutions
    const { width, height, availWidth, availHeight } = window.screen;
    if (width === availWidth && height === availHeight)
        signals.push("no_taskbar"); // no OS taskbar = VM/headless

    return {
        isHeadless: signals.length >= 2,
        signals,
        score: Math.min(100, signals.length * 18), // 0–100
    };
}

// ── Mouse entropy tracker ─────────────────────────────────────────────────────
export class MouseEntropyTracker {
    constructor() {
        this.movements  = [];
        this.startTime  = Date.now();
        this._handler   = this._record.bind(this);
        document.addEventListener("mousemove", this._handler, { passive: true });
    }

    _record(e) {
        this.movements.push({ x: e.clientX, y: e.clientY, t: Date.now() });
        // Keep only last 200 points to avoid memory growth
        if (this.movements.length > 200) this.movements.shift();
    }

    getScore() {
        if (this.movements.length < 5) return 90; // no movement = suspicious

        // Calculate direction changes (entropy) — bots move in straight lines
        let changes = 0;
        for (let i = 2; i < this.movements.length; i++) {
            const dx1 = this.movements[i-1].x - this.movements[i-2].x;
            const dy1 = this.movements[i-1].y - this.movements[i-2].y;
            const dx2 = this.movements[i].x   - this.movements[i-1].x;
            const dy2 = this.movements[i].y   - this.movements[i-1].y;
            const angle = Math.abs(Math.atan2(dy2, dx2) - Math.atan2(dy1, dx1));
            if (angle > 0.3) changes++; // ~17 degrees threshold
        }

        const entropy = changes / (this.movements.length - 2);

        // Real humans: entropy 0.3–0.8. Bots: < 0.05 or perfectly 1.0
        if (entropy < 0.05) return 85; // straight line bot
        if (entropy > 0.95) return 70; // too chaotic — scripted random
        if (entropy < 0.15) return 50; // low but could be touchpad
        return 5;                       // natural movement
    }

    destroy() {
        document.removeEventListener("mousemove", this._handler);
    }
}

// ── Tab visibility tracker ────────────────────────────────────────────────────
export class TabVisibilityTracker {
    constructor() {
        this.visibleMs   = 0;
        this.hiddenMs    = 0;
        this._lastChange = Date.now();
        this._visible    = !document.hidden;
        this._handler    = this._onChange.bind(this);
        document.addEventListener("visibilitychange", this._handler);
    }

    _onChange() {
        const now = Date.now();
        const elapsed = now - this._lastChange;
        if (this._visible) this.visibleMs += elapsed;
        else               this.hiddenMs  += elapsed;
        this._visible    = !document.hidden;
        this._lastChange = now;
    }

    flush() {
        this._onChange(); // capture final segment
    }

    // Returns 0–100 fraud score based on visibility ratio
    getScore(expectedDurationMs) {
        this.flush();
        if (expectedDurationMs <= 0) return 0;
        const ratio = this.visibleMs / expectedDurationMs;
        if (ratio < 0.1) return 90;  // watched almost none while tab visible
        if (ratio < 0.3) return 60;
        if (ratio < 0.5) return 30;
        return 5;
    }

    destroy() {
        document.removeEventListener("visibilitychange", this._handler);
    }
}

// ── Watch duration scorer ─────────────────────────────────────────────────────
export function scoreWatchDuration({ watchedPercent, minRequiredPercent = 0.3 }) {
    // Platform minimum watch times:
    // Instagram Reels: 3s   YouTube: 30s   TikTok: full play   Twitter: 2s
    if (watchedPercent <= 0.01) return 95;       // didn't watch at all
    if (watchedPercent >= 0.99) return 25;       // completed (could be bot loop)
    if (watchedPercent < minRequiredPercent) return 70;
    // Sweet spot: 30–90% watched = human-like behavior
    if (watchedPercent >= 0.3 && watchedPercent <= 0.9) return 5;
    return 20;
}

// ── Interaction timing scorer ─────────────────────────────────────────────────
// Bots click/like at perfectly uniform intervals or impossibly fast
export function scoreInteractionTiming(interactionTimestamps) {
    if (!interactionTimestamps || interactionTimestamps.length < 2) return 0;

    const intervals = [];
    for (let i = 1; i < interactionTimestamps.length; i++) {
        intervals.push(interactionTimestamps[i] - interactionTimestamps[i - 1]);
    }

    // Check for impossibly fast interactions (< 300ms = bot speed)
    const tooFast = intervals.filter(ms => ms < 300).length;
    if (tooFast / intervals.length > 0.5) return 90;

    // Check for suspiciously uniform timing (variance too low = bot)
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((s, v) => s + (v - mean) ** 2, 0) / intervals.length;
    const cv = Math.sqrt(variance) / mean; // coefficient of variation

    if (cv < 0.05) return 85; // perfectly regular = bot
    if (cv < 0.15) return 50;
    return 5; // natural variation
}

// ── Comment quality scorer ────────────────────────────────────────────────────
export function scoreComment(commentText) {
    if (!commentText || commentText.trim().length === 0) return 0;

    let fraudScore = 0;

    // Check against known bot patterns
    for (const pattern of BOT_COMMENT_PATTERNS) {
        if (pattern.test(commentText.trim())) {
            fraudScore += 40;
            break;
        }
    }

    // Very short comments with only emoji
    const emojiOnly = /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}]+$/u.test(commentText.trim());
    if (emojiOnly) fraudScore += 25;

    // Comment shorter than 3 words is suspicious
    const wordCount = commentText.trim().split(/\s+/).length;
    if (wordCount < 3) fraudScore += 10;

    return Math.min(100, fraudScore);
}

// ── Account health scorer ─────────────────────────────────────────────────────
export function scoreAccountHealth({
    accountAgedays,
    followerCount,
    followingCount,
    postCount,
    avgEngagementRate,  // likes+comments / followers per post
    profileComplete,    // bool: has bio, profile pic, etc.
}) {
    let score = 0;

    // New accounts with too many followers = bought
    if (accountAgedays < 30 && followerCount > 5000) score += 30;
    if (accountAgedays < 7  && followerCount > 1000)  score += 40;

    // Follow ratio: following >> followers = bot or follow-for-follow farm
    if (followingCount > 0) {
        const ratio = followerCount / followingCount;
        if (ratio < 0.1) score += 25; // following 10x more than followers
    }

    // Too few posts for the follower count
    if (followerCount > 10000 && postCount < 5) score += 20;

    // Engagement rate anomalies
    // Normal range: 1–8%. < 0.5% with high followers = bought followers
    if (followerCount > 10000 && avgEngagementRate < 0.005) score += 30;
    // > 20% engagement = suspicious boost/pod
    if (avgEngagementRate > 0.20 && followerCount > 1000)    score += 15;

    // Incomplete profile
    if (!profileComplete) score += 10;

    return Math.min(100, score);
}

// ── IP velocity check (client-side proxy — full check done server-side) ───────
// Tracks views per session to flag rapid multi-view from same origin
const _viewLog = new Map(); // creatorId → [timestamps]

export function checkVelocity(creatorId, windowMs = 3600_000, maxViews = 3) {
    const now = Date.now();
    const log = _viewLog.get(creatorId) || [];

    // Keep only views within the window
    const recent = log.filter(t => now - t < windowMs);
    recent.push(now);
    _viewLog.set(creatorId, recent);

    if (recent.length > maxViews) {
        return {
            flagged: true,
            score: Math.min(100, (recent.length - maxViews) * 20),
            reason: `${recent.length} views of same creator in ${windowMs / 60000} minutes`,
        };
    }
    return { flagged: false, score: 0 };
}

// ── Main scoring function ─────────────────────────────────────────────────────
/**
 * Score a single view event.
 *
 * @param {Object} signals
 * @param {number} signals.watchedPercent        - 0.0 to 1.0
 * @param {number} signals.minRequiredPercent    - platform minimum
 * @param {number} signals.tabVisibleMs          - ms tab was visible
 * @param {number} signals.expectedDurationMs    - full video duration in ms
 * @param {number[]} signals.interactionTimestamps - array of epoch ms
 * @param {number} signals.mouseEntropyScore     - from MouseEntropyTracker
 * @param {Object} signals.accountHealth         - fields for scoreAccountHealth
 * @param {string} signals.creatorId             - for velocity check
 * @param {string} [signals.commentText]         - if they commented
 *
 * @returns {{ fraudScore: number, verdict: string, breakdown: Object }}
 */
export function scoreViewEvent(signals) {
    const headless = detectHeadlessBrowser();

    // Instant reject: headless browser is nearly always a bot
    if (headless.isHeadless && headless.score >= 54) {
        return {
            fraudScore: 100,
            verdict: "bot",
            breakdown: { headless: 100, reason: headless.signals.join(", ") },
        };
    }

    const velocity   = checkVelocity(signals.creatorId);
    const tabScore   = signals.tabVisibleMs !== undefined
        ? (signals.tabVisibleMs / (signals.expectedDurationMs || 1)) < 0.1 ? 90 : 5
        : 0;

    const breakdown = {
        watchDuration:      scoreWatchDuration({
                                watchedPercent:     signals.watchedPercent,
                                minRequiredPercent: signals.minRequiredPercent,
                            }),
        tabVisibility:      tabScore,
        mouseEntropy:       signals.mouseEntropyScore ?? 0,
        headlessDetection:  headless.score,
        interactionTiming:  scoreInteractionTiming(signals.interactionTimestamps),
        velocityCheck:      velocity.score,
        accountHealth:      signals.accountHealth
                                ? scoreAccountHealth(signals.accountHealth)
                                : 0,
        fingerprintConsist: 0, // resolved server-side
    };

    // Weighted average
    const fraudScore = Math.round(
        Object.entries(breakdown).reduce((sum, [key, val]) => {
            return sum + (val * (WEIGHTS[key] / 100));
        }, 0)
    );

    const verdict =
        fraudScore >= FRAUD_THRESHOLD  ? "bot"    :
        fraudScore >= REVIEW_THRESHOLD ? "review" : "human";

    return { fraudScore, verdict, breakdown };
}

// ── Batch analysis (for admin dashboard) ─────────────────────────────────────
/**
 * Analyse a set of view records and return aggregated fraud stats.
 * viewRecords: array of { fraudScore, verdict, platform, creatorId, timestamp }
 */
export function analyseViewBatch(viewRecords) {
    if (!viewRecords.length) return null;

    const total    = viewRecords.length;
    const bots     = viewRecords.filter(v => v.verdict === "bot").length;
    const reviews  = viewRecords.filter(v => v.verdict === "review").length;
    const verified = viewRecords.filter(v => v.verdict === "human").length;

    const avgFraudScore = Math.round(
        viewRecords.reduce((s, v) => s + v.fraudScore, 0) / total
    );

    // Per-platform breakdown
    const byPlatform = {};
    for (const v of viewRecords) {
        if (!byPlatform[v.platform]) byPlatform[v.platform] = { total: 0, bots: 0, verified: 0 };
        byPlatform[v.platform].total++;
        if (v.verdict === "bot")   byPlatform[v.platform].bots++;
        if (v.verdict === "human") byPlatform[v.platform].verified++;
    }

    // Verification rate = verified / total
    const verificationRate = ((verified / total) * 100).toFixed(1);

    return {
        total, bots, reviews, verified,
        verificationRate: parseFloat(verificationRate),
        avgFraudScore,
        byPlatform,
        riskLevel:
            avgFraudScore >= FRAUD_THRESHOLD  ? "high"   :
            avgFraudScore >= REVIEW_THRESHOLD ? "medium" : "low",
    };
}
