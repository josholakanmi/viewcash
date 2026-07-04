-- ============================================================
--  ViewPay Africa — Full Database Schema
--  Engine: MySQL 8.0  |  Charset: utf8mb4_unicode_ci
--  Run against: viewpay_africa
--
--  Sections:
--    A. Helpers
--    B. Extend existing tables (creators / brands / admins)
--    C. Platform config
--    D. Campaign system
--    E. Content & view tracking
--    F. Finance & wallets
--    G. Identity & OAuth
--    H. Notifications & email
--    I. Disputes & support
--    J. Analytics & reports
--    K. Growth (referrals, waitlist)
--    L. Audit & settings
-- ============================================================

USE viewpay_africa;
SET NAMES utf8mb4;
SET foreign_key_checks = 0;

-- ============================================================
-- A. HELPERS
--    add_col_if_missing — idempotent column addition
-- ============================================================

DROP PROCEDURE IF EXISTS add_col_if_missing;
DELIMITER $$
CREATE PROCEDURE add_col_if_missing(
    p_table   VARCHAR(64),
    p_col     VARCHAR(64),
    p_def     TEXT
)
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME   = p_table
          AND COLUMN_NAME  = p_col
    ) THEN
        SET @sql = CONCAT('ALTER TABLE `', p_table, '` ADD COLUMN `', p_col, '` ', p_def);
        PREPARE stmt FROM @sql;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END$$
DELIMITER ;


-- ============================================================
-- B. EXTEND EXISTING TABLES
-- ============================================================

-- creators — profile, wallet, tier, referral
CALL add_col_if_missing('creators', 'avatar_url',      'VARCHAR(500) DEFAULT NULL AFTER social_analytics');
CALL add_col_if_missing('creators', 'bio',             'TEXT DEFAULT NULL AFTER avatar_url');
CALL add_col_if_missing('creators', 'tier',            "ENUM('starter','rising','pro','elite') NOT NULL DEFAULT 'starter' AFTER bio");
CALL add_col_if_missing('creators', 'wallet_balance',  'DECIMAL(15,2) NOT NULL DEFAULT 0.00 AFTER tier');
CALL add_col_if_missing('creators', 'total_earnings',  'DECIMAL(15,2) NOT NULL DEFAULT 0.00 AFTER wallet_balance');
CALL add_col_if_missing('creators', 'total_views',     'BIGINT UNSIGNED NOT NULL DEFAULT 0 AFTER total_earnings');
CALL add_col_if_missing('creators', 'referral_code',   'VARCHAR(20) DEFAULT NULL AFTER total_views');
CALL add_col_if_missing('creators', 'referred_by',     'INT UNSIGNED DEFAULT NULL AFTER referral_code');
CALL add_col_if_missing('creators', 'snapchat',        'VARCHAR(255) DEFAULT NULL AFTER twitter');
CALL add_col_if_missing('creators', 'updatedAt',       'DATETIME DEFAULT NULL');

-- brands — logo, wallet, tier
CALL add_col_if_missing('brands', 'logo_url',         'VARCHAR(500) DEFAULT NULL AFTER idType');
CALL add_col_if_missing('brands', 'description',      'TEXT DEFAULT NULL AFTER logo_url');
CALL add_col_if_missing('brands', 'wallet_balance',   'DECIMAL(15,2) NOT NULL DEFAULT 0.00 AFTER description');
CALL add_col_if_missing('brands', 'total_spent',      'DECIMAL(15,2) NOT NULL DEFAULT 0.00 AFTER wallet_balance');
CALL add_col_if_missing('brands', 'tier',             "ENUM('standard','premium','enterprise') NOT NULL DEFAULT 'standard' AFTER total_spent");
CALL add_col_if_missing('brands', 'updatedAt',        'DATETIME DEFAULT NULL');

-- admins — avatar
CALL add_col_if_missing('admins', 'avatar_url',  'VARCHAR(500) DEFAULT NULL AFTER createdBy');
CALL add_col_if_missing('admins', 'updatedAt',   'DATETIME DEFAULT NULL');

DROP PROCEDURE IF EXISTS add_col_if_missing;


-- ============================================================
-- C. PLATFORM CONFIG
-- ============================================================

-- Content niches lookup
CREATE TABLE IF NOT EXISTS niches (
    id          TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug        VARCHAR(50)  NOT NULL,
    label       VARCHAR(100) NOT NULL,
    description TEXT         DEFAULT NULL,
    active      TINYINT(1)   NOT NULL DEFAULT 1,
    sortOrder   SMALLINT     NOT NULL DEFAULT 0,
    createdAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_niche_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO niches (slug, label, sortOrder) VALUES
    ('comedy',        'Comedy & Skits',        1),
    ('fashion',       'Fashion & Style',        2),
    ('beauty',        'Beauty & Makeup',        3),
    ('food',          'Food & Cooking',         4),
    ('fitness',       'Fitness & Wellness',     5),
    ('tech',          'Tech & Gadgets',         6),
    ('travel',        'Travel & Lifestyle',     7),
    ('education',     'Education & How-To',     8),
    ('music',         'Music & Entertainment',  9),
    ('sports',        'Sports & Gaming',       10),
    ('business',      'Business & Finance',    11),
    ('parenting',     'Family & Parenting',    12),
    ('politics',      'News & Politics',       13),
    ('religion',      'Faith & Spirituality',  14),
    ('other',         'Other',                 99);


-- Supported social platforms
CREATE TABLE IF NOT EXISTS platform_types (
    id              TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug            VARCHAR(30)  NOT NULL,
    label           VARCHAR(60)  NOT NULL,
    icon_url        VARCHAR(300) DEFAULT NULL,
    min_watch_secs  SMALLINT     NOT NULL DEFAULT 3,
    cpm_naira       DECIMAL(10,2) NOT NULL DEFAULT 684.00,
    active          TINYINT(1)   NOT NULL DEFAULT 1,
    createdAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_platform_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO platform_types (slug, label, min_watch_secs, cpm_naira) VALUES
    ('tiktok',    'TikTok',      3,  684.00),
    ('instagram', 'Instagram',   3,  684.00),
    ('youtube',   'YouTube',    30, 1200.00),
    ('facebook',  'Facebook',    3,  500.00),
    ('twitter',   'Twitter / X', 2,  400.00),
    ('snapchat',  'Snapchat',    2,  350.00);


-- Platform-wide rate cards (override CPM per niche×platform combo)
CREATE TABLE IF NOT EXISTS rate_cards (
    id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
    platform_id    TINYINT UNSIGNED NOT NULL,
    niche_id       TINYINT UNSIGNED DEFAULT NULL,
    cpm_naira      DECIMAL(10,2) NOT NULL,
    effective_from DATE NOT NULL,
    effective_to   DATE DEFAULT NULL,
    createdBy      INT UNSIGNED DEFAULT NULL,
    createdAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_rate_platform (platform_id),
    CONSTRAINT fk_rc_platform FOREIGN KEY (platform_id) REFERENCES platform_types (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- D. CAMPAIGN SYSTEM
-- ============================================================

CREATE TABLE IF NOT EXISTS campaigns (
    id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
    brand_id        INT UNSIGNED NOT NULL,
    title           VARCHAR(255) NOT NULL,
    description     TEXT         DEFAULT NULL,
    brief_url       VARCHAR(500) DEFAULT NULL,
    hashtags        JSON         DEFAULT NULL,
    dos             JSON         DEFAULT NULL,
    donts           JSON         DEFAULT NULL,
    budget_naira    DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    spent_naira     DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    cpm_naira       DECIMAL(10,2) NOT NULL DEFAULT 684.00,
    max_creators    SMALLINT UNSIGNED DEFAULT NULL,
    min_views       INT UNSIGNED  DEFAULT NULL,
    target_views    INT UNSIGNED  DEFAULT NULL,
    start_date      DATE          DEFAULT NULL,
    end_date        DATE          DEFAULT NULL,
    status          ENUM('draft','pending_approval','active','paused','completed','cancelled')
                    NOT NULL DEFAULT 'draft',
    approvedBy      INT UNSIGNED  DEFAULT NULL,
    approvedAt      DATETIME      DEFAULT NULL,
    rejectionReason TEXT          DEFAULT NULL,
    metadata        JSON          DEFAULT NULL,
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME DEFAULT NULL,
    PRIMARY KEY (id),
    KEY idx_campaign_brand  (brand_id),
    KEY idx_campaign_status (status),
    KEY idx_campaign_dates  (start_date, end_date),
    CONSTRAINT fk_camp_brand  FOREIGN KEY (brand_id)   REFERENCES brands (id),
    CONSTRAINT fk_camp_admin  FOREIGN KEY (approvedBy) REFERENCES admins (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Which niches a campaign targets
CREATE TABLE IF NOT EXISTS campaign_niches (
    campaign_id  INT UNSIGNED     NOT NULL,
    niche_id     TINYINT UNSIGNED NOT NULL,
    PRIMARY KEY (campaign_id, niche_id),
    CONSTRAINT fk_cn_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id) ON DELETE CASCADE,
    CONSTRAINT fk_cn_niche    FOREIGN KEY (niche_id)    REFERENCES niches (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Which platforms a campaign runs on
CREATE TABLE IF NOT EXISTS campaign_platforms (
    campaign_id  INT UNSIGNED     NOT NULL,
    platform_id  TINYINT UNSIGNED NOT NULL,
    cpm_override DECIMAL(10,2)    DEFAULT NULL,
    PRIMARY KEY (campaign_id, platform_id),
    CONSTRAINT fk_cp_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id) ON DELETE CASCADE,
    CONSTRAINT fk_cp_platform FOREIGN KEY (platform_id) REFERENCES platform_types (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Creator applies to join a campaign
CREATE TABLE IF NOT EXISTS campaign_applications (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    campaign_id  INT UNSIGNED NOT NULL,
    creator_id   INT UNSIGNED NOT NULL,
    pitch        TEXT         DEFAULT NULL,
    status       ENUM('pending','approved','rejected','withdrawn')
                 NOT NULL DEFAULT 'pending',
    reviewedBy   INT UNSIGNED  DEFAULT NULL,
    reviewedAt   DATETIME      DEFAULT NULL,
    reviewNote   TEXT          DEFAULT NULL,
    createdAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt    DATETIME DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_application (campaign_id, creator_id),
    KEY idx_app_creator  (creator_id),
    KEY idx_app_status   (status),
    CONSTRAINT fk_app_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id),
    CONSTRAINT fk_app_creator  FOREIGN KEY (creator_id)  REFERENCES creators (id),
    CONSTRAINT fk_app_admin    FOREIGN KEY (reviewedBy)  REFERENCES admins (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- E. CONTENT & VIEW TRACKING
-- ============================================================

-- Creator submits a content link for a campaign
CREATE TABLE IF NOT EXISTS content_submissions (
    id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
    campaign_id     INT UNSIGNED NOT NULL,
    creator_id      INT UNSIGNED NOT NULL,
    platform_id     TINYINT UNSIGNED NOT NULL,
    content_url     VARCHAR(1000) NOT NULL,
    thumbnail_url   VARCHAR(500)  DEFAULT NULL,
    caption         TEXT          DEFAULT NULL,
    posted_at       DATETIME      DEFAULT NULL,
    status          ENUM('pending','approved','rejected','removed')
                    NOT NULL DEFAULT 'pending',
    rejection_reason TEXT         DEFAULT NULL,
    reviewedBy      INT UNSIGNED  DEFAULT NULL,
    reviewedAt      DATETIME      DEFAULT NULL,
    -- view counts
    raw_views       BIGINT UNSIGNED NOT NULL DEFAULT 0,
    verified_views  BIGINT UNSIGNED NOT NULL DEFAULT 0,
    earnings_naira  DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    last_synced_at  DATETIME        DEFAULT NULL,
    metadata        JSON            DEFAULT NULL,
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME DEFAULT NULL,
    PRIMARY KEY (id),
    KEY idx_sub_campaign  (campaign_id),
    KEY idx_sub_creator   (creator_id),
    KEY idx_sub_platform  (platform_id),
    KEY idx_sub_status    (status),
    CONSTRAINT fk_sub_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id),
    CONSTRAINT fk_sub_creator  FOREIGN KEY (creator_id)  REFERENCES creators (id),
    CONSTRAINT fk_sub_platform FOREIGN KEY (platform_id) REFERENCES platform_types (id),
    CONSTRAINT fk_sub_admin    FOREIGN KEY (reviewedBy)  REFERENCES admins (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Individual view verification records (one row per sync event)
CREATE TABLE IF NOT EXISTS view_records (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    submission_id   INT UNSIGNED    NOT NULL,
    snapshot_views  BIGINT UNSIGNED NOT NULL DEFAULT 0,
    delta_views     BIGINT UNSIGNED NOT NULL DEFAULT 0,
    verified_delta  BIGINT UNSIGNED NOT NULL DEFAULT 0,
    fraud_flag      TINYINT(1)      NOT NULL DEFAULT 0,
    fraud_reason    VARCHAR(255)    DEFAULT NULL,
    source          VARCHAR(50)     DEFAULT 'api',
    recordedAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_vr_submission (submission_id),
    KEY idx_vr_recorded   (recordedAt),
    CONSTRAINT fk_vr_submission FOREIGN KEY (submission_id) REFERENCES content_submissions (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Fraud detection signals
CREATE TABLE IF NOT EXISTS fraud_signals (
    id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
    submission_id  INT UNSIGNED NOT NULL,
    signal_type    VARCHAR(100) NOT NULL,
    score          DECIMAL(5,2) DEFAULT NULL,
    details        JSON         DEFAULT NULL,
    resolvedBy     INT UNSIGNED DEFAULT NULL,
    resolvedAt     DATETIME     DEFAULT NULL,
    resolution     VARCHAR(255) DEFAULT NULL,
    createdAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_fs_submission (submission_id),
    CONSTRAINT fk_fs_submission FOREIGN KEY (submission_id) REFERENCES content_submissions (id),
    CONSTRAINT fk_fs_admin      FOREIGN KEY (resolvedBy)    REFERENCES admins (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- F. FINANCE & WALLETS
-- ============================================================

-- All money movements (deposits, earnings, payouts, refunds)
CREATE TABLE IF NOT EXISTS wallet_transactions (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_type      ENUM('creator','brand','platform') NOT NULL,
    owner_id        INT UNSIGNED   NOT NULL,
    type            ENUM('deposit','earning','payout','refund','fee','escrow_hold','escrow_release','adjustment')
                    NOT NULL,
    amount_naira    DECIMAL(15,2)  NOT NULL,
    balance_after   DECIMAL(15,2)  NOT NULL,
    currency        VARCHAR(10)    NOT NULL DEFAULT 'NGN',
    reference       VARCHAR(100)   DEFAULT NULL,
    description     VARCHAR(500)   DEFAULT NULL,
    campaign_id     INT UNSIGNED   DEFAULT NULL,
    submission_id   INT UNSIGNED   DEFAULT NULL,
    payout_id       INT UNSIGNED   DEFAULT NULL,
    status          ENUM('pending','completed','failed','reversed') NOT NULL DEFAULT 'completed',
    metadata        JSON           DEFAULT NULL,
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_wt_owner    (owner_type, owner_id),
    KEY idx_wt_type     (type),
    KEY idx_wt_campaign (campaign_id),
    KEY idx_wt_ref      (reference),
    CONSTRAINT fk_wt_campaign   FOREIGN KEY (campaign_id)   REFERENCES campaigns (id),
    CONSTRAINT fk_wt_submission FOREIGN KEY (submission_id) REFERENCES content_submissions (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Creator payout requests
CREATE TABLE IF NOT EXISTS payouts (
    id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    creator_id      INT UNSIGNED  NOT NULL,
    amount_naira    DECIMAL(15,2) NOT NULL,
    fee_naira       DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    net_naira       DECIMAL(15,2) NOT NULL,
    bankName        VARCHAR(150)  NOT NULL,
    accountNumber   VARCHAR(20)   NOT NULL,
    accountName     VARCHAR(255)  DEFAULT NULL,
    status          ENUM('pending','processing','paid','failed','cancelled')
                    NOT NULL DEFAULT 'pending',
    provider        VARCHAR(50)   DEFAULT 'manual',
    provider_ref    VARCHAR(255)  DEFAULT NULL,
    failure_reason  TEXT          DEFAULT NULL,
    processedBy     INT UNSIGNED  DEFAULT NULL,
    processedAt     DATETIME      DEFAULT NULL,
    paidAt          DATETIME      DEFAULT NULL,
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME DEFAULT NULL,
    PRIMARY KEY (id),
    KEY idx_payout_creator (creator_id),
    KEY idx_payout_status  (status),
    CONSTRAINT fk_payout_creator FOREIGN KEY (creator_id) REFERENCES creators (id),
    CONSTRAINT fk_payout_admin   FOREIGN KEY (processedBy) REFERENCES admins (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Brand budget deposits / top-ups
CREATE TABLE IF NOT EXISTS brand_deposits (
    id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    brand_id        INT UNSIGNED  NOT NULL,
    amount_naira    DECIMAL(15,2) NOT NULL,
    channel         VARCHAR(50)   DEFAULT NULL,
    provider        VARCHAR(50)   DEFAULT NULL,
    provider_ref    VARCHAR(255)  DEFAULT NULL,
    status          ENUM('pending','confirmed','failed','refunded') NOT NULL DEFAULT 'pending',
    confirmedAt     DATETIME      DEFAULT NULL,
    metadata        JSON          DEFAULT NULL,
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_dep_brand  (brand_id),
    KEY idx_dep_status (status),
    CONSTRAINT fk_dep_brand FOREIGN KEY (brand_id) REFERENCES brands (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Campaign budget held in escrow
CREATE TABLE IF NOT EXISTS escrow_holds (
    id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    campaign_id     INT UNSIGNED  NOT NULL,
    brand_id        INT UNSIGNED  NOT NULL,
    held_naira      DECIMAL(15,2) NOT NULL,
    released_naira  DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    refunded_naira  DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status          ENUM('held','partially_released','fully_released','refunded') NOT NULL DEFAULT 'held',
    heldAt          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_escrow_campaign (campaign_id),
    KEY idx_escrow_brand (brand_id),
    CONSTRAINT fk_esc_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id),
    CONSTRAINT fk_esc_brand    FOREIGN KEY (brand_id)    REFERENCES brands (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- G. IDENTITY & OAUTH
-- ============================================================

-- BVN/NIN verification attempt log
CREATE TABLE IF NOT EXISTS verification_attempts (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    creator_id  INT UNSIGNED DEFAULT NULL,
    method      ENUM('bvn','nin') NOT NULL,
    id_partial  VARCHAR(10)  DEFAULT NULL,
    status      ENUM('passed','failed','skipped','error') NOT NULL,
    message     VARCHAR(500) DEFAULT NULL,
    ip_address  VARCHAR(45)  DEFAULT NULL,
    createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_va_creator (creator_id),
    CONSTRAINT fk_va_creator FOREIGN KEY (creator_id) REFERENCES creators (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Social platform OAuth tokens for view pulling
CREATE TABLE IF NOT EXISTS oauth_tokens (
    id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
    creator_id      INT UNSIGNED NOT NULL,
    platform_id     TINYINT UNSIGNED NOT NULL,
    access_token    TEXT         NOT NULL,
    refresh_token   TEXT         DEFAULT NULL,
    token_type      VARCHAR(50)  DEFAULT 'Bearer',
    scope           VARCHAR(500) DEFAULT NULL,
    expires_at      DATETIME     DEFAULT NULL,
    platform_user_id VARCHAR(100) DEFAULT NULL,
    platform_handle  VARCHAR(100) DEFAULT NULL,
    createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt       DATETIME DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_oauth (creator_id, platform_id),
    KEY idx_oauth_platform (platform_id),
    CONSTRAINT fk_oauth_creator  FOREIGN KEY (creator_id)  REFERENCES creators (id) ON DELETE CASCADE,
    CONSTRAINT fk_oauth_platform FOREIGN KEY (platform_id) REFERENCES platform_types (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Auth sessions (JWT / refresh token store)
CREATE TABLE IF NOT EXISTS sessions (
    id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_type    ENUM('creator','brand','admin') NOT NULL,
    user_id      INT UNSIGNED NOT NULL,
    token_hash   CHAR(64)     NOT NULL,
    ip_address   VARCHAR(45)  DEFAULT NULL,
    user_agent   VARCHAR(500) DEFAULT NULL,
    expires_at   DATETIME     NOT NULL,
    revoked      TINYINT(1)   NOT NULL DEFAULT 0,
    createdAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_session_token (token_hash),
    KEY idx_session_user    (user_type, user_id),
    KEY idx_session_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- H. NOTIFICATIONS & EMAIL
-- ============================================================

CREATE TABLE IF NOT EXISTS notifications (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_type   ENUM('creator','brand','admin') NOT NULL,
    user_id     INT UNSIGNED NOT NULL,
    type        VARCHAR(80)  NOT NULL,
    title       VARCHAR(255) NOT NULL,
    body        TEXT         DEFAULT NULL,
    icon        VARCHAR(10)  DEFAULT NULL,
    action_url  VARCHAR(500) DEFAULT NULL,
    is_read     TINYINT(1)   NOT NULL DEFAULT 0,
    readAt      DATETIME     DEFAULT NULL,
    metadata    JSON         DEFAULT NULL,
    createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_notif_user   (user_type, user_id),
    KEY idx_notif_unread (user_type, user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS email_logs (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    recipient    VARCHAR(255) NOT NULL,
    subject      VARCHAR(500) NOT NULL,
    template     VARCHAR(100) DEFAULT NULL,
    status       ENUM('sent','failed','bounced') NOT NULL DEFAULT 'sent',
    error        TEXT         DEFAULT NULL,
    provider_id  VARCHAR(255) DEFAULT NULL,
    createdAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_email_recipient (recipient),
    KEY idx_email_status    (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- I. DISPUTES & SUPPORT
-- ============================================================

CREATE TABLE IF NOT EXISTS disputes (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    raised_by    ENUM('creator','brand') NOT NULL,
    creator_id   INT UNSIGNED DEFAULT NULL,
    brand_id     INT UNSIGNED DEFAULT NULL,
    campaign_id  INT UNSIGNED DEFAULT NULL,
    submission_id INT UNSIGNED DEFAULT NULL,
    subject      VARCHAR(255) NOT NULL,
    category     ENUM('payment','views','content','policy','other') NOT NULL DEFAULT 'other',
    priority     ENUM('low','medium','high','critical') NOT NULL DEFAULT 'medium',
    status       ENUM('open','in_review','resolved','closed','escalated') NOT NULL DEFAULT 'open',
    resolution   TEXT         DEFAULT NULL,
    assignedTo   INT UNSIGNED DEFAULT NULL,
    resolvedAt   DATETIME     DEFAULT NULL,
    createdAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt    DATETIME DEFAULT NULL,
    PRIMARY KEY (id),
    KEY idx_dispute_creator  (creator_id),
    KEY idx_dispute_brand    (brand_id),
    KEY idx_dispute_campaign (campaign_id),
    KEY idx_dispute_status   (status),
    CONSTRAINT fk_disp_creator    FOREIGN KEY (creator_id)    REFERENCES creators (id),
    CONSTRAINT fk_disp_brand      FOREIGN KEY (brand_id)      REFERENCES brands (id),
    CONSTRAINT fk_disp_campaign   FOREIGN KEY (campaign_id)   REFERENCES campaigns (id),
    CONSTRAINT fk_disp_submission FOREIGN KEY (submission_id) REFERENCES content_submissions (id),
    CONSTRAINT fk_disp_admin      FOREIGN KEY (assignedTo)    REFERENCES admins (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS dispute_messages (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    dispute_id  INT UNSIGNED NOT NULL,
    sender_type ENUM('creator','brand','admin') NOT NULL,
    sender_id   INT UNSIGNED NOT NULL,
    body        TEXT NOT NULL,
    attachments JSON DEFAULT NULL,
    createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_dm_dispute (dispute_id),
    CONSTRAINT fk_dm_dispute FOREIGN KEY (dispute_id) REFERENCES disputes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- J. ANALYTICS & REPORTS
-- ============================================================

-- Periodic social stats snapshots per creator
CREATE TABLE IF NOT EXISTS creator_analytics_snapshots (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    creator_id   INT UNSIGNED NOT NULL,
    platform_id  TINYINT UNSIGNED NOT NULL,
    followers    BIGINT UNSIGNED  DEFAULT NULL,
    following    INT UNSIGNED     DEFAULT NULL,
    total_posts  INT UNSIGNED     DEFAULT NULL,
    avg_views    BIGINT UNSIGNED  DEFAULT NULL,
    avg_likes    INT UNSIGNED     DEFAULT NULL,
    avg_comments INT UNSIGNED     DEFAULT NULL,
    eng_rate     DECIMAL(6,3)     DEFAULT NULL,
    raw_data     JSON             DEFAULT NULL,
    snapshotAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_cas_creator  (creator_id),
    KEY idx_cas_platform (platform_id),
    KEY idx_cas_snapshot (snapshotAt),
    CONSTRAINT fk_cas_creator  FOREIGN KEY (creator_id)  REFERENCES creators (id) ON DELETE CASCADE,
    CONSTRAINT fk_cas_platform FOREIGN KEY (platform_id) REFERENCES platform_types (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Post-campaign performance report
CREATE TABLE IF NOT EXISTS campaign_reports (
    id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    campaign_id      INT UNSIGNED  NOT NULL,
    total_creators   INT UNSIGNED  NOT NULL DEFAULT 0,
    total_posts      INT UNSIGNED  NOT NULL DEFAULT 0,
    total_raw_views  BIGINT UNSIGNED NOT NULL DEFAULT 0,
    total_verified_views BIGINT UNSIGNED NOT NULL DEFAULT 0,
    fraud_rate       DECIMAL(6,3)  DEFAULT NULL,
    total_spent      DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    effective_cpm    DECIMAL(10,2) DEFAULT NULL,
    top_creators     JSON          DEFAULT NULL,
    top_content      JSON          DEFAULT NULL,
    platform_breakdown JSON        DEFAULT NULL,
    niche_breakdown  JSON          DEFAULT NULL,
    generatedBy      INT UNSIGNED  DEFAULT NULL,
    generatedAt      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_report_campaign (campaign_id),
    CONSTRAINT fk_rpt_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id),
    CONSTRAINT fk_rpt_admin    FOREIGN KEY (generatedBy) REFERENCES admins (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Daily platform-wide aggregates (for admin dashboard charts)
CREATE TABLE IF NOT EXISTS daily_platform_stats (
    id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
    stat_date        DATE NOT NULL,
    new_creators     INT UNSIGNED NOT NULL DEFAULT 0,
    new_brands       INT UNSIGNED NOT NULL DEFAULT 0,
    active_campaigns INT UNSIGNED NOT NULL DEFAULT 0,
    total_views      BIGINT UNSIGNED NOT NULL DEFAULT 0,
    total_earnings   DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    total_payouts    DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    platform_revenue DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    createdAt        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- K. GROWTH
-- ============================================================

-- Creator referral program
CREATE TABLE IF NOT EXISTS referrals (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    referrer_id   INT UNSIGNED NOT NULL,
    referee_id    INT UNSIGNED NOT NULL,
    code          VARCHAR(20)  NOT NULL,
    status        ENUM('pending','qualified','rewarded','expired') NOT NULL DEFAULT 'pending',
    reward_naira  DECIMAL(10,2) DEFAULT NULL,
    qualifiedAt   DATETIME DEFAULT NULL,
    rewardedAt    DATETIME DEFAULT NULL,
    createdAt     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_referral_referee (referee_id),
    KEY idx_ref_referrer (referrer_id),
    KEY idx_ref_code     (code),
    CONSTRAINT fk_ref_referrer FOREIGN KEY (referrer_id) REFERENCES creators (id),
    CONSTRAINT fk_ref_referee  FOREIGN KEY (referee_id)  REFERENCES creators (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Pre-launch / campaign waitlist
CREATE TABLE IF NOT EXISTS waitlist (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    email       VARCHAR(255) NOT NULL,
    name        VARCHAR(255) DEFAULT NULL,
    type        ENUM('creator','brand','both') NOT NULL DEFAULT 'creator',
    state       VARCHAR(100) DEFAULT NULL,
    niche       VARCHAR(100) DEFAULT NULL,
    source      VARCHAR(100) DEFAULT NULL,
    metadata    JSON         DEFAULT NULL,
    status      ENUM('waiting','invited','converted','removed') NOT NULL DEFAULT 'waiting',
    invitedAt   DATETIME DEFAULT NULL,
    createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_waitlist_email (email),
    KEY idx_waitlist_type   (type),
    KEY idx_waitlist_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- L. AUDIT & SETTINGS
-- ============================================================

-- Immutable platform-wide audit trail
CREATE TABLE IF NOT EXISTS audit_logs (
    id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    actor_type   ENUM('creator','brand','admin','system') NOT NULL,
    actor_id     INT UNSIGNED  DEFAULT NULL,
    action       VARCHAR(100)  NOT NULL,
    entity_type  VARCHAR(50)   DEFAULT NULL,
    entity_id    INT UNSIGNED  DEFAULT NULL,
    before_state JSON          DEFAULT NULL,
    after_state  JSON          DEFAULT NULL,
    ip_address   VARCHAR(45)   DEFAULT NULL,
    user_agent   VARCHAR(500)  DEFAULT NULL,
    createdAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_al_actor  (actor_type, actor_id),
    KEY idx_al_entity (entity_type, entity_id),
    KEY idx_al_action (action),
    KEY idx_al_date   (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Configurable platform settings (key-value)
CREATE TABLE IF NOT EXISTS platform_settings (
    `key`       VARCHAR(100) NOT NULL,
    `value`     TEXT         NOT NULL,
    value_type  ENUM('string','integer','decimal','boolean','json') NOT NULL DEFAULT 'string',
    description VARCHAR(500) DEFAULT NULL,
    updatedBy   INT UNSIGNED DEFAULT NULL,
    updatedAt   DATETIME DEFAULT NULL,
    PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO platform_settings (`key`, `value`, `value_type`, `description`) VALUES
    ('platform_fee_pct',         '10',     'decimal', 'Platform fee % deducted from brand spend'),
    ('creator_payout_min_naira', '5000',   'integer', 'Minimum withdrawal amount in Naira'),
    ('creator_payout_fee_naira', '50',     'integer', 'Flat fee per payout request'),
    ('default_cpm_naira',        '684',    'decimal', 'Default CPM rate in Naira'),
    ('payout_window_hours',      '48',     'integer', 'SLA hours for payout processing'),
    ('max_fraud_rate_pct',       '20',     'decimal', 'Fraud view % above which submission is flagged'),
    ('campaign_launch_hours',    '48',     'integer', 'SLA hours from brief to campaign live'),
    ('referral_reward_naira',    '2000',   'integer', 'Naira reward per successful referral'),
    ('maintenance_mode',         'false',  'boolean', 'Set true to block all writes during maintenance'),
    ('allowed_countries',        '["NG"]', 'json',    'ISO country codes allowed for creator registration');


SET foreign_key_checks = 1;

-- ============================================================
-- END OF SCHEMA
-- ============================================================
