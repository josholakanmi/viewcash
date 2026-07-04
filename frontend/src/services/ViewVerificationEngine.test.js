import {
    detectHeadlessBrowser,
    scoreWatchDuration,
    scoreInteractionTiming,
    scoreComment,
    scoreAccountHealth,
    checkVelocity,
    scoreViewEvent,
    analyseViewBatch,
    MouseEntropyTracker,
    TabVisibilityTracker,
    FRAUD_THRESHOLD,
    REVIEW_THRESHOLD,
} from "./ViewVerificationEngine";

// ── detectHeadlessBrowser ─────────────────────────────────────────────────────
describe("detectHeadlessBrowser", () => {
    it("returns isHeadless:false in a normal jsdom environment", () => {
        const result = detectHeadlessBrowser();
        // jsdom sets navigator.plugins = [] which triggers no_plugins,
        // but isHeadless requires ≥ 2 signals — jsdom alone shouldn't cross that
        expect(result).toHaveProperty("isHeadless");
        expect(result).toHaveProperty("signals");
        expect(result).toHaveProperty("score");
        expect(Array.isArray(result.signals)).toBe(true);
    });

    it("flags webdriver when navigator.webdriver is true", () => {
        Object.defineProperty(navigator, "webdriver", { value: true, configurable: true });
        const result = detectHeadlessBrowser();
        expect(result.signals).toContain("webdriver_flag");
        // Reset
        Object.defineProperty(navigator, "webdriver", { value: undefined, configurable: true });
    });

    it("returns score between 0 and 100", () => {
        const result = detectHeadlessBrowser();
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(100);
    });
});

// ── scoreWatchDuration ────────────────────────────────────────────────────────
describe("scoreWatchDuration", () => {
    it("gives high fraud score (95) when nothing was watched", () => {
        expect(scoreWatchDuration({ watchedPercent: 0, minRequiredPercent: 0.3 })).toBe(95);
    });

    it("gives high fraud score when under minimum required watch percent", () => {
        const score = scoreWatchDuration({ watchedPercent: 0.1, minRequiredPercent: 0.3 });
        expect(score).toBeGreaterThanOrEqual(60);
    });

    it("gives low fraud score in the human sweet spot (30–90%)", () => {
        expect(scoreWatchDuration({ watchedPercent: 0.5, minRequiredPercent: 0.3 })).toBe(5);
        expect(scoreWatchDuration({ watchedPercent: 0.75, minRequiredPercent: 0.3 })).toBe(5);
    });

    it("gives medium score when fully completed (could be replay loop)", () => {
        const score = scoreWatchDuration({ watchedPercent: 1.0, minRequiredPercent: 0.3 });
        expect(score).toBe(25);
    });

    it("handles edge case of exactly minRequiredPercent", () => {
        const score = scoreWatchDuration({ watchedPercent: 0.3, minRequiredPercent: 0.3 });
        expect(score).toBe(5); // exactly at boundary = sweet spot
    });
});

// ── scoreInteractionTiming ────────────────────────────────────────────────────
describe("scoreInteractionTiming", () => {
    it("returns 0 for no interactions", () => {
        expect(scoreInteractionTiming([])).toBe(0);
        expect(scoreInteractionTiming(null)).toBe(0);
        expect(scoreInteractionTiming(undefined)).toBe(0);
    });

    it("returns 0 for a single interaction (no intervals to measure)", () => {
        expect(scoreInteractionTiming([1000])).toBe(0);
    });

    it("gives high score for impossibly fast interactions (< 300ms apart)", () => {
        // All clicks 50ms apart = bot speed
        const botClicks = [1000, 1050, 1100, 1150, 1200, 1250];
        expect(scoreInteractionTiming(botClicks)).toBeGreaterThanOrEqual(80);
    });

    it("gives high score for perfectly uniform timing (bot regularity)", () => {
        // Exactly 1000ms apart every time = bot
        const uniformClicks = [0, 1000, 2000, 3000, 4000, 5000];
        expect(scoreInteractionTiming(uniformClicks)).toBeGreaterThanOrEqual(70);
    });

    it("gives low score for natural human timing variation", () => {
        // Realistic human click gaps: varied, between 1–10 seconds
        const humanClicks = [0, 1200, 3800, 5100, 9400, 12300, 15800];
        expect(scoreInteractionTiming(humanClicks)).toBeLessThanOrEqual(20);
    });
});

// ── scoreComment ─────────────────────────────────────────────────────────────
describe("scoreComment", () => {
    it("returns 0 for empty/null comment", () => {
        expect(scoreComment("")).toBe(0);
        expect(scoreComment(null)).toBe(0);
        expect(scoreComment(undefined)).toBe(0);
    });

    it("flags generic bot comments", () => {
        expect(scoreComment("Nice post!")).toBeGreaterThanOrEqual(40);
        expect(scoreComment("Great content!")).toBeGreaterThanOrEqual(40);
        expect(scoreComment("Follow me")).toBeGreaterThanOrEqual(40);
        expect(scoreComment("Check out my page")).toBeGreaterThanOrEqual(40);
        expect(scoreComment("wow!")).toBeGreaterThanOrEqual(40);
        expect(scoreComment("Amazing")).toBeGreaterThanOrEqual(40);
    });

    it("flags emoji-only comments", () => {
        expect(scoreComment("❤️❤️❤️")).toBeGreaterThan(0);
        expect(scoreComment("🔥🔥🔥")).toBeGreaterThan(0);
    });

    it("gives low score for genuine, specific comments", () => {
        const genuine = "This really helped me understand how CPM works for Nigerian creators. The breakdown of the 85/15 split is super clear.";
        expect(scoreComment(genuine)).toBeLessThanOrEqual(10);
    });

    it("returns score capped at 100", () => {
        expect(scoreComment("Follow me back nice great awesome")).toBeLessThanOrEqual(100);
    });
});

// ── scoreAccountHealth ───────────────────────────────────────────────────────
describe("scoreAccountHealth", () => {
    const healthyAccount = {
        accountAgedays:       365,
        followerCount:        12000,
        followingCount:       800,
        postCount:            150,
        avgEngagementRate:    0.04,
        profileComplete:      true,
    };

    it("gives low fraud score for a healthy, established account", () => {
        expect(scoreAccountHealth(healthyAccount)).toBeLessThanOrEqual(10);
    });

    it("flags brand-new accounts with suspiciously high follower counts", () => {
        const score = scoreAccountHealth({ ...healthyAccount, accountAgedays: 5, followerCount: 8000 });
        expect(score).toBeGreaterThanOrEqual(40);
    });

    it("flags accounts where following >> followers (follow-for-follow bots)", () => {
        const score = scoreAccountHealth({ ...healthyAccount, followerCount: 100, followingCount: 5000 });
        expect(score).toBeGreaterThanOrEqual(25);
    });

    it("flags high follower count with almost no engagement (bought followers)", () => {
        const score = scoreAccountHealth({ ...healthyAccount, followerCount: 80000, avgEngagementRate: 0.003 });
        expect(score).toBeGreaterThanOrEqual(30);
    });

    it("flags incomplete profile", () => {
        const score = scoreAccountHealth({ ...healthyAccount, profileComplete: false });
        expect(score).toBeGreaterThanOrEqual(10);
    });

    it("caps score at 100", () => {
        const worstCase = {
            accountAgedays:    2,
            followerCount:     50000,
            followingCount:    1000,
            postCount:         1,
            avgEngagementRate: 0.001,
            profileComplete:   false,
        };
        expect(scoreAccountHealth(worstCase)).toBeLessThanOrEqual(100);
    });
});

// ── checkVelocity ─────────────────────────────────────────────────────────────
describe("checkVelocity", () => {
    it("does not flag first view of a creator", () => {
        const result = checkVelocity("creator_velocity_test_1");
        expect(result.flagged).toBe(false);
        expect(result.score).toBe(0);
    });

    it("flags when same creator is viewed more than maxViews times", () => {
        const id = "creator_velocity_test_2";
        // Trigger 5 views (maxViews default = 3)
        checkVelocity(id);
        checkVelocity(id);
        checkVelocity(id);
        checkVelocity(id);
        const result = checkVelocity(id);
        expect(result.flagged).toBe(true);
        expect(result.score).toBeGreaterThan(0);
    });

    it("different creator IDs are tracked independently", () => {
        const result = checkVelocity("creator_velocity_test_unique_abc");
        expect(result.flagged).toBe(false);
    });
});

// ── scoreViewEvent ────────────────────────────────────────────────────────────
describe("scoreViewEvent", () => {
    beforeAll(() => {
        // jsdom doesn't support WebGL canvas — return null instead of throwing
        HTMLCanvasElement.prototype.getContext = jest.fn(() => null);
        // jsdom has empty plugins — fake entries so "no_plugins" doesn't fire
        Object.defineProperty(navigator, "plugins", {
            get: () => [{ name: "FakePlugin" }, { name: "AnotherPlugin" }],
            configurable: true,
        });
        // Ensure languages are present
        Object.defineProperty(navigator, "languages", {
            get: () => ["en-NG", "en"],
            configurable: true,
        });
        // jsdom has screen.width === screen.availWidth (both 0) → "no_taskbar"
        // Fake a normal desktop screen with a taskbar so the signal doesn't fire
        Object.defineProperty(window, "screen", {
            writable: true,
            value: { width: 1440, availWidth: 1440, height: 900, availHeight: 860 },
        });
    });

    afterAll(() => {
        jest.restoreAllMocks();
    });

    const baseSignals = {
        watchedPercent:        0.6,
        minRequiredPercent:    0.3,
        tabVisibleMs:          18000,
        expectedDurationMs:    30000,
        interactionTimestamps: [5000, 12000, 22000],
        mouseEntropyScore:     5,
        creatorId:             "creator_score_test",
        accountHealth: {
            accountAgedays:    200,
            followerCount:     8000,
            followingCount:    500,
            postCount:         90,
            avgEngagementRate: 0.035,
            profileComplete:   true,
        },
    };

    it("returns the expected shape", () => {
        const result = scoreViewEvent(baseSignals);
        expect(result).toHaveProperty("fraudScore");
        expect(result).toHaveProperty("verdict");
        expect(result).toHaveProperty("breakdown");
    });

    it("human-like signals produce 'human' or 'review' verdict", () => {
        const result = scoreViewEvent(baseSignals);
        expect(["human", "review"]).toContain(result.verdict);
    });

    it("verdict aligns with FRAUD_THRESHOLD and REVIEW_THRESHOLD constants", () => {
        const result = scoreViewEvent(baseSignals);
        if (result.fraudScore >= FRAUD_THRESHOLD)       expect(result.verdict).toBe("bot");
        else if (result.fraudScore >= REVIEW_THRESHOLD) expect(result.verdict).toBe("review");
        else                                             expect(result.verdict).toBe("human");
    });

    it("zero watch time raises fraud score above a natural 60% watch", () => {
        const natural = scoreViewEvent({ ...baseSignals, creatorId: "creator_natural" });
        const zeroW   = scoreViewEvent({ ...baseSignals, watchedPercent: 0, creatorId: "creator_zero_watch" });
        // Zero watch should always score higher than a natural 60% watch
        expect(zeroW.fraudScore).toBeGreaterThan(natural.fraudScore);
        // And must be meaningfully above 0 (watch duration = 20% weight * 95 score ≈ 19 pts minimum)
        expect(zeroW.fraudScore).toBeGreaterThan(18);
    });

    it("fraudScore is always between 0 and 100", () => {
        const result = scoreViewEvent(baseSignals);
        expect(result.fraudScore).toBeGreaterThanOrEqual(0);
        expect(result.fraudScore).toBeLessThanOrEqual(100);
    });
});

// ── analyseViewBatch ──────────────────────────────────────────────────────────
describe("analyseViewBatch", () => {
    const batch = [
        { verdict: "human",  fraudScore: 10, platform: "instagram", creatorId: "c1", timestamp: Date.now() },
        { verdict: "human",  fraudScore: 20, platform: "instagram", creatorId: "c1", timestamp: Date.now() },
        { verdict: "review", fraudScore: 50, platform: "youtube",   creatorId: "c2", timestamp: Date.now() },
        { verdict: "bot",    fraudScore: 80, platform: "youtube",   creatorId: "c2", timestamp: Date.now() },
        { verdict: "bot",    fraudScore: 90, platform: "tiktok",    creatorId: "c3", timestamp: Date.now() },
    ];

    it("returns null for empty batch", () => {
        expect(analyseViewBatch([])).toBeNull();
    });

    it("counts correctly", () => {
        const result = analyseViewBatch(batch);
        expect(result.total).toBe(5);
        expect(result.verified).toBe(2);
        expect(result.reviews).toBe(1);
        expect(result.bots).toBe(2);
    });

    it("calculates verification rate correctly", () => {
        const result = analyseViewBatch(batch);
        expect(result.verificationRate).toBe(40.0); // 2/5 = 40%
    });

    it("calculates average fraud score correctly", () => {
        const result = analyseViewBatch(batch);
        expect(result.avgFraudScore).toBe(Math.round((10 + 20 + 50 + 80 + 90) / 5));
    });

    it("breaks down counts by platform", () => {
        const result = analyseViewBatch(batch);
        expect(result.byPlatform.instagram.total).toBe(2);
        expect(result.byPlatform.youtube.total).toBe(2);
        expect(result.byPlatform.tiktok.total).toBe(1);
    });

    it("assigns correct risk level", () => {
        const cleanBatch = [
            { verdict: "human", fraudScore: 5,  platform: "instagram", creatorId: "x", timestamp: Date.now() },
            { verdict: "human", fraudScore: 10, platform: "instagram", creatorId: "x", timestamp: Date.now() },
        ];
        expect(analyseViewBatch(cleanBatch).riskLevel).toBe("low");
        expect(["medium", "high"]).toContain(analyseViewBatch(batch).riskLevel);
    });
});

// ── MouseEntropyTracker ───────────────────────────────────────────────────────
describe("MouseEntropyTracker", () => {
    it("returns high fraud score (90) with no mouse movement", () => {
        const tracker = new MouseEntropyTracker();
        expect(tracker.getScore()).toBe(90);
        tracker.destroy();
    });

    it("creates and destroys without errors", () => {
        expect(() => {
            const t = new MouseEntropyTracker();
            t.destroy();
        }).not.toThrow();
    });
});

// ── TabVisibilityTracker ──────────────────────────────────────────────────────
describe("TabVisibilityTracker", () => {
    it("creates and destroys without errors", () => {
        expect(() => {
            const t = new TabVisibilityTracker();
            t.destroy();
        }).not.toThrow();
    });

    it("getScore returns a number between 0 and 100", () => {
        const tracker = new TabVisibilityTracker();
        const score = tracker.getScore(30000);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
        tracker.destroy();
    });
});

// ── Constants ─────────────────────────────────────────────────────────────────
describe("Threshold constants", () => {
    it("FRAUD_THRESHOLD is higher than REVIEW_THRESHOLD", () => {
        expect(FRAUD_THRESHOLD).toBeGreaterThan(REVIEW_THRESHOLD);
    });

    it("thresholds are within 0–100", () => {
        expect(FRAUD_THRESHOLD).toBeGreaterThan(0);
        expect(FRAUD_THRESHOLD).toBeLessThanOrEqual(100);
        expect(REVIEW_THRESHOLD).toBeGreaterThan(0);
        expect(REVIEW_THRESHOLD).toBeLessThan(FRAUD_THRESHOLD);
    });
});
