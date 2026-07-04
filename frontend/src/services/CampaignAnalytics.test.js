import {
    PLATFORMS,
    PLATFORM_MIN_WATCH_LABELS,
    normalizeMetrics,
    calculatePayout,
    scoreCampaign,
    scoreCreatorFit,
    checkARCONCompliance,
    FRAUD_PATTERNS,
} from "./CampaignAnalytics";

// ── PLATFORMS definition ──────────────────────────────────────────────────────
describe("PLATFORMS", () => {
    const platformKeys = ["instagram", "youtube", "tiktok", "twitter", "facebook"];

    it("has all five required platforms", () => {
        platformKeys.forEach(p => expect(PLATFORMS).toHaveProperty(p));
    });

    it.each(platformKeys)("%s has required fields", (platform) => {
        const def = PLATFORMS[platform];
        expect(def).toHaveProperty("name");
        expect(def).toHaveProperty("minWatchSeconds");
        expect(def).toHaveProperty("primaryMetric");
        expect(def).toHaveProperty("billingMetric");
        expect(def).toHaveProperty("metrics");
        expect(def).toHaveProperty("engagementFormula");
        expect(def).toHaveProperty("fraudSignals");
        expect(Array.isArray(def.fraudSignals)).toBe(true);
    });

    it.each(platformKeys)("%s engagementFormula returns a number", (platform) => {
        const def = PLATFORMS[platform];
        const dummyMetrics = {
            likes: 100, comments: 10, saves: 5, shares: 5, reach: 1000,
            views: 1000, video_views: 1000, impressions: 1000, engagements: 50,
        };
        const rate = def.engagementFormula(dummyMetrics);
        expect(typeof rate).toBe("number");
        expect(rate).toBeGreaterThanOrEqual(0);
    });

    it("instagram billing metric is plays", () => {
        expect(PLATFORMS.instagram.billingMetric).toBe("plays");
    });

    it("youtube minimum watch time is 30 seconds", () => {
        expect(PLATFORMS.youtube.minWatchSeconds).toBe(30);
    });

    it("tiktok minimum watch is full play (0 seconds threshold)", () => {
        expect(PLATFORMS.tiktok.minWatchSeconds).toBe(0);
    });

    it("twitter minimum watch is 2 seconds", () => {
        expect(PLATFORMS.twitter.minWatchSeconds).toBe(2);
    });

    it("facebook minimum watch is 3 seconds", () => {
        expect(PLATFORMS.facebook.minWatchSeconds).toBe(3);
    });

    it("facebook billing metric is video_views", () => {
        expect(PLATFORMS.facebook.billingMetric).toBe("video_views");
    });

    it("facebook engagementFormula includes reactions", () => {
        const rate = PLATFORMS.facebook.engagementFormula({
            likes: 100, comments: 20, shares: 30, reactions: 50, reach: 1000,
        });
        expect(rate).toBeCloseTo(20, 0);
    });
});

// ── PLATFORM_MIN_WATCH_LABELS ─────────────────────────────────────────────────
describe("PLATFORM_MIN_WATCH_LABELS", () => {
    it("has a label for every platform", () => {
        ["instagram", "youtube", "tiktok", "twitter", "facebook"].forEach(p => {
            expect(PLATFORM_MIN_WATCH_LABELS).toHaveProperty(p);
            expect(typeof PLATFORM_MIN_WATCH_LABELS[p]).toBe("string");
        });
    });
});

// ── normalizeMetrics ──────────────────────────────────────────────────────────
describe("normalizeMetrics", () => {
    it("normalizes instagram metrics correctly", () => {
        const raw = {
            reach: 5000, impressions: 8000, plays: 4200, likes: 300,
            comments: 40, shares: 20, saved: 60, avg_watch_time: 5,
        };
        const result = normalizeMetrics("instagram", raw);
        expect(result.platform).toBe("instagram");
        expect(result.billingViews).toBe(4200);       // plays
        expect(result.primaryCount).toBe(5000);       // reach
        expect(parseFloat(result.engagementRate)).toBeGreaterThan(0);
        expect(result.verifiedViews).toBe(0);         // not yet scored
    });

    it("normalizes youtube metrics correctly", () => {
        const raw = {
            views: 10000, watch_time_minutes: 45000, avg_view_duration: 270,
            avg_view_percentage: 0.45, likes: 800, comments: 120, shares: 60,
        };
        const result = normalizeMetrics("youtube", raw);
        expect(result.platform).toBe("youtube");
        expect(result.billingViews).toBe(10000);
        expect(result.primaryCount).toBe(10000);
    });

    it("normalizes tiktok metrics correctly", () => {
        const raw = {
            video_views: 25000, unique_viewers: 20000, play_duration: 180000,
            completion_rate: 0.42, likes: 1200, comments: 80, shares: 300,
        };
        const result = normalizeMetrics("tiktok", raw);
        expect(result.billingViews).toBe(20000); // unique_viewers
        expect(result.primaryCount).toBe(25000); // video_views
    });

    it("normalizes twitter metrics correctly", () => {
        const raw = {
            impressions: 30000, engagements: 900, video_views: 8000,
            likes: 400, retweets: 150, replies: 60, link_clicks: 290,
        };
        const result = normalizeMetrics("twitter", raw);
        expect(result.billingViews).toBe(8000);   // video_views
        expect(result.primaryCount).toBe(30000);  // impressions
    });

    it("throws for an unknown platform", () => {
        expect(() => normalizeMetrics("snapchat", {})).toThrow("Unknown platform: snapchat");
    });

    it("returns 0 for billingViews when billing metric is missing from raw data", () => {
        const result = normalizeMetrics("instagram", { reach: 1000, likes: 50 }); // no 'plays'
        expect(result.billingViews).toBe(0);
    });
});

// ── calculatePayout ───────────────────────────────────────────────────────────
describe("calculatePayout", () => {
    it("correctly applies the 85/15 split", () => {
        const result = calculatePayout(10000, 2000);
        // 10000 / 1000 * 2000 = ₦20,000 gross
        expect(result.gross).toBe(20000);
        expect(result.creatorShare).toBe(17000);  // 85%
        expect(result.platformFee).toBe(3000);    // 15%
    });

    it("gross = creatorShare + platformFee (no rounding loss > ₦1)", () => {
        const result = calculatePayout(7531, 1500);
        expect(Math.abs(result.gross - (result.creatorShare + result.platformFee))).toBeLessThanOrEqual(1);
    });

    it("returns 0 for zero verified views", () => {
        const result = calculatePayout(0, 2000);
        expect(result.gross).toBe(0);
        expect(result.creatorShare).toBe(0);
    });

    it("includes a human-readable formula string", () => {
        const result = calculatePayout(5000, 1000);
        expect(result.formula).toContain("5,000");
        expect(result.formula).toContain("1,000");
        expect(result.formula).toContain("0.85");
    });

    it("scales linearly with view count", () => {
        const single  = calculatePayout(1000,  2000);
        const double  = calculatePayout(2000,  2000);
        expect(double.gross).toBe(single.gross * 2);
    });

    it("scales linearly with CPM", () => {
        const lowCPM  = calculatePayout(10000, 1000);
        const highCPM = calculatePayout(10000, 2000);
        expect(highCPM.gross).toBe(lowCPM.gross * 2);
    });
});

// ── scoreCampaign ─────────────────────────────────────────────────────────────
describe("scoreCampaign", () => {
    const goodCampaign = {
        budget:           500000,
        spent:            250000,
        verifiedViews:    95000,
        totalViews:       100000,
        engagementRate:   4.2,
        targetViews:      200000,
        platform:         "instagram",
    };

    it("returns grade, score, insights, verificationRate, and actualCPM", () => {
        const result = scoreCampaign(goodCampaign);
        expect(result).toHaveProperty("score");
        expect(result).toHaveProperty("grade");
        expect(result).toHaveProperty("insights");
        expect(result).toHaveProperty("verificationRate");
        expect(result).toHaveProperty("actualCPM");
        expect(Array.isArray(result.insights)).toBe(true);
    });

    it("high verification rate produces a good grade (A or B)", () => {
        const result = scoreCampaign(goodCampaign);
        expect(["A", "B"]).toContain(result.grade);
    });

    it("near-total bot traffic produces a poor grade (D or F)", () => {
        const botCampaign = { ...goodCampaign, verifiedViews: 5000, totalViews: 100000 };
        const result = scoreCampaign(botCampaign);
        expect(["D", "F"]).toContain(result.grade);
    });

    it("score is between 0 and 100", () => {
        const result = scoreCampaign(goodCampaign);
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(100);
    });

    it("verificationRate is between 0 and 1", () => {
        const result = scoreCampaign(goodCampaign);
        expect(result.verificationRate).toBeGreaterThanOrEqual(0);
        expect(result.verificationRate).toBeLessThanOrEqual(1);
    });

    it("adds a warning insight when budget is 50% spent but delivery is under 50%", () => {
        const slowCampaign = { ...goodCampaign, verifiedViews: 30000, targetViews: 200000, spent: 260000 };
        const result = scoreCampaign(slowCampaign);
        const hasWarning = result.insights.some(i => i.type === "warning" && i.text.includes("budget"));
        expect(hasWarning).toBe(true);
    });

    it("calculates actualCPM correctly", () => {
        // spent=250000, verifiedViews=95000 → CPM = (250000/95000)*1000 = 2631.578...
        const result = scoreCampaign(goodCampaign);
        expect(result.actualCPM).toBeCloseTo(2631.58, 1);
    });

    it.each(["instagram", "youtube", "tiktok", "twitter"])("works for platform: %s", (platform) => {
        const result = scoreCampaign({ ...goodCampaign, platform });
        expect(result.score).toBeGreaterThanOrEqual(0);
    });
});

// ── scoreCreatorFit ───────────────────────────────────────────────────────────
describe("scoreCreatorFit", () => {
    const creator = {
        niches:                       ["fashion", "beauty", "lifestyle"],
        platforms:                    ["instagram", "tiktok"],
        historicalVerificationRate:   0.92,
        avgEngagementRate:            5.1,
    };

    const campaign = {
        niches:    ["fashion", "beauty"],
        platforms: ["instagram"],
    };

    it("returns score, grade, and reasons", () => {
        const result = scoreCreatorFit(creator, campaign);
        expect(result).toHaveProperty("score");
        expect(result).toHaveProperty("grade");
        expect(result).toHaveProperty("reasons");
        expect(Array.isArray(result.reasons)).toBe(true);
    });

    it("well-matched creator gets Excellent or Good grade", () => {
        const result = scoreCreatorFit(creator, campaign);
        expect(["Excellent", "Good"]).toContain(result.grade);
    });

    it("mismatched creator gets Fair or Poor grade", () => {
        const mismatch = { niches: ["gaming"], platforms: ["youtube"], historicalVerificationRate: 0.5, avgEngagementRate: 1 };
        const result = scoreCreatorFit(mismatch, campaign);
        expect(["Fair", "Poor"]).toContain(result.grade);
    });

    it("score is between 0 and 100", () => {
        const result = scoreCreatorFit(creator, campaign);
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(100);
    });

    it("low verification rate adds a warning to reasons", () => {
        const lowVer = { ...creator, historicalVerificationRate: 0.55 };
        const result = scoreCreatorFit(lowVer, campaign);
        const hasWarning = result.reasons.some(r => r.includes("⚠"));
        expect(hasWarning).toBe(true);
    });

    it("handles creator with no niches or platforms gracefully", () => {
        expect(() => scoreCreatorFit({}, campaign)).not.toThrow();
    });
});

// ── checkARCONCompliance ──────────────────────────────────────────────────────
describe("checkARCONCompliance", () => {
    it("passes captions that include #Ad", () => {
        expect(checkARCONCompliance("Loving this product #Ad").compliant).toBe(true);
    });

    it("passes captions with #Sponsored", () => {
        expect(checkARCONCompliance("Check this out #Sponsored").compliant).toBe(true);
    });

    it("passes captions with #PaidPartnership", () => {
        expect(checkARCONCompliance("My review #PaidPartnership").compliant).toBe(true);
    });

    it("is case-insensitive", () => {
        expect(checkARCONCompliance("Love it #ad").compliant).toBe(true);
        expect(checkARCONCompliance("Great stuff #SPONSORED").compliant).toBe(true);
    });

    it("fails captions with no disclosure", () => {
        const result = checkARCONCompliance("Amazing product, go buy it now!");
        expect(result.compliant).toBe(false);
        expect(result.message).toContain("Missing");
    });

    it("returns required tags in the response", () => {
        const result = checkARCONCompliance("No disclosure here");
        expect(Array.isArray(result.requiredTags)).toBe(true);
        expect(result.requiredTags.length).toBeGreaterThan(0);
    });

    it("handles empty caption", () => {
        const result = checkARCONCompliance("");
        expect(result.compliant).toBe(false);
    });

    it("handles undefined caption gracefully", () => {
        expect(() => checkARCONCompliance(undefined)).not.toThrow();
    });
});

// ── FRAUD_PATTERNS ────────────────────────────────────────────────────────────
describe("FRAUD_PATTERNS", () => {
    it("has at least 5 patterns defined", () => {
        expect(FRAUD_PATTERNS.length).toBeGreaterThanOrEqual(5);
    });

    it("each pattern has id, name, description, signals, and severity", () => {
        FRAUD_PATTERNS.forEach(pattern => {
            expect(pattern).toHaveProperty("id");
            expect(pattern).toHaveProperty("name");
            expect(pattern).toHaveProperty("description");
            expect(pattern).toHaveProperty("signals");
            expect(pattern).toHaveProperty("severity");
            expect(Array.isArray(pattern.signals)).toBe(true);
        });
    });

    it("all severities are valid values", () => {
        const validSeverities = ["critical", "high", "medium", "low"];
        FRAUD_PATTERNS.forEach(p => {
            expect(validSeverities).toContain(p.severity);
        });
    });

    it("pattern IDs are unique", () => {
        const ids = FRAUD_PATTERNS.map(p => p.id);
        const unique = new Set(ids);
        expect(unique.size).toBe(ids.length);
    });
});
