const BASE = "http://localhost:8000";

async function call(path, body) {
    try {
        const res = await fetch(`${BASE}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(4000),
        });
        const data = await res.json().catch(() => ({}));
        return { ok: res.ok, status: res.status, data, networkError: false };
    } catch {
        return { ok: false, status: 0, data: {}, networkError: true };
    }
}

export async function apiCheckEmail(email) {
    const { data, networkError } = await call("/api/auth/check-email", { email });
    if (networkError) return true;
    return data.available !== false;
}

export async function apiCheckPhone(phone) {
    const { data, networkError } = await call("/api/auth/check-phone", { phone });
    if (networkError) return true;
    return data.available !== false;
}

export async function apiCheckIdentity(firstName, lastName, dob) {
    const { data, networkError } = await call("/api/auth/check-identity", { firstName, lastName, dob });
    if (networkError) return true;
    return data.available !== false;
}

export async function apiLogin(email, password) {
    const res = await call("/api/auth/login", { email, password });

    if (res.networkError) {
        return { success: false, message: "Cannot reach the server. Make sure the backend is running." };
    }
    if (!res.ok) {
        const msg = res.data?.detail?.message || "Incorrect email or password.";
        return { success: false, message: msg };
    }
    return { success: true, type: res.data.type, user: res.data.user };
}

export async function apiVerifyIdentity(verifMethod, value, phone) {
    const body = { verifMethod, phone };
    if (verifMethod === "bvn") body.bvn = value;
    else body.nin = value;
    const res = await call("/api/auth/verify-identity", body);
    if (res.networkError) return { ok: true, verified: true, skipped: true, message: "Verification skipped (backend offline)", name: "" };
    if (!res.ok) {
        const detail = res.data?.detail || {};
        return { ok: false, field: detail.field || verifMethod, message: detail.message || "Verification failed" };
    }
    return { ok: true, verified: res.data.verified, skipped: res.data.skipped, message: res.data.message, name: res.data.name };
}

export async function apiCheckBankAccount(bankName, accountNumber) {
    const { data, networkError } = await call("/api/auth/check-bank-account", { bankName, accountNumber });
    if (networkError) return true;
    return data.available !== false;
}

export async function apiSendPhoneOtp(phone, email) {
    const res = await call("/api/auth/send-phone-otp", { phone, email: email || null });
    if (res.networkError) return { sent: false, message: "Cannot reach the server." };
    if (!res.ok) return { sent: false, message: res.data?.detail?.message || "Failed to send code." };
    return { sent: true };
}

export async function apiVerifyPhoneOtp(phone, code) {
    const res = await call("/api/auth/verify-phone-otp", { phone, code });
    if (res.networkError) return { valid: false, message: "Cannot reach the server." };
    if (!res.ok) return { valid: false, message: res.data?.detail?.message || "Invalid code." };
    return { valid: true };
}

export async function apiSendVerification(email) {
    const res = await call("/api/auth/send-verification", { email });
    if (res.networkError) return { sent: false, message: "Cannot reach the server." };
    if (!res.ok) return { sent: false, message: res.data?.detail?.message || "Failed to send code." };
    return { sent: true };
}

export async function apiVerifyCode(email, code) {
    const res = await call("/api/auth/verify-code", { email, code });
    if (res.networkError) return { valid: false, message: "Cannot reach the server." };
    if (!res.ok) return { valid: false, message: res.data?.detail?.message || "Invalid code." };
    return { valid: true };
}

export async function apiGoogleLogin(email) {
    const res = await call("/api/auth/login/google", { email });
    if (res.networkError) return { success: false, status: 0, message: "Cannot reach the server. Make sure the backend is running." };
    if (!res.ok) return { success: false, status: res.status, message: res.data?.detail?.message || "Google sign-in failed." };
    return { success: true, status: res.status, type: res.data.type, user: res.data.user };
}

export function getOAuthUrl(platform) {
    return `${BASE}/api/oauth/${platform}/start`;
}

export async function apiRegisterCreator(form, socialConnected) {
    const social_analytics = {};
    if (socialConnected) {
        for (const [key, data] of Object.entries(socialConnected)) {
            if (data) social_analytics[key] = data;
        }
    }
    const res = await call("/api/auth/register/creator", {
        firstName:       form.firstName,
        middleName:      form.middleName || null,
        lastName:        form.lastName,
        email:           form.email,
        phone:           form.phone,
        dob:             form.dob,
        state:           form.state,
        verifMethod:     form.verifMethod,
        bvn:             form.verifMethod === "bvn" ? form.bvn : null,
        nin:             form.verifMethod === "nin" ? form.nin : null,
        bankName:        form.bankName,
        accountNumber:   form.accountNumber,
        niche:           form.niche,
        tiktok:          form.tiktok    || null,
        instagram:       form.instagram || null,
        facebook:        form.facebook  || null,
        youtube:         form.youtube   || null,
        twitter:         form.twitter   || null,
        social_analytics: Object.keys(social_analytics).length ? social_analytics : null,
        password:        form.password  || null,
        auth_method:     form.auth_method || "email",
        google_picture:  form.google_picture || null,
    });

    if (res.networkError) return { success: false, field: null, message: "Backend is offline. Registration is unavailable without a server connection." };
    if (!res.ok) {
        const detail = res.data?.detail || {};
        return { success: false, field: detail.field || null, message: detail.message || "Registration failed. Please try again." };
    }
    return { success: true, message: res.data.message };
}

export async function apiRegisterBrand(form) {
    const res = await call("/api/auth/register/brand", {
        brandName:    form.brandName,
        industry:     form.industry,
        website:      form.website      || null,
        socialHandle: form.socialHandle || null,
        rcNumber:     form.rcNumber,
        tin:          form.tin,
        address:      form.address,
        companySize:  form.companySize,
        contactName:  form.contactName,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
        contactRole:  form.contactRole,
        idType:       form.idType,
    });

    if (res.networkError) return { success: false, field: null, message: "Backend is offline. Registration is unavailable without a server connection." };
    if (!res.ok) {
        const detail = res.data?.detail || {};
        return { success: false, field: detail.field || null, message: detail.message || "Registration failed. Please try again." };
    }
    return { success: true, message: res.data.message };
}
