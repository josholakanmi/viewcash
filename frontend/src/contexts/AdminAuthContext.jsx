import { createContext, useContext, useState, useCallback } from "react";

const API_BASE = "http://localhost:8000";

// ── Granular permission strings ──────────────────────────────────────────────
export const ALL_PERMISSIONS = [
    "overview",
    "creators",         "creators.approve", "creators.suspend", "creators.export",
    "brands",           "brands.approve",   "brands.suspend",
    "campaigns",        "campaigns.approve","campaigns.pause",
    "fraud",            "fraud.confirm",
    "payouts",          "payouts.process",
    "billing",          "billing.refund",   "billing.credit",
    "disputes",         "disputes.resolve",
    "compliance",       "compliance.ndpa",
    "settings",         "settings.config",  "settings.admins",
    "notifications",
];

// ── Role templates ───────────────────────────────────────────────────────────
export const ROLE_TEMPLATES = {
    "Super Admin": ALL_PERMISSIONS,
    "Operations": [
        "overview",
        "creators","creators.approve","creators.suspend","creators.export",
        "brands","brands.approve","brands.suspend",
        "campaigns","campaigns.approve","campaigns.pause",
        "fraud",
        "payouts",
        "notifications",
    ],
    "Finance": [
        "overview",
        "billing","billing.refund","billing.credit",
        "payouts","payouts.process",
        "disputes","disputes.resolve",
        "notifications",
    ],
    "Compliance Officer": [
        "overview",
        "compliance","compliance.ndpa",
        "creators",
        "notifications",
    ],
    "Fraud Analyst": [
        "overview",
        "fraud","fraud.confirm",
        "creators","creators.suspend",
        "campaigns",
    ],
    "Campaign Manager": [
        "overview",
        "campaigns","campaigns.approve","campaigns.pause",
        "creators",
        "brands",
    ],
    "Custom": [],
};

export const PERMISSION_GROUPS = [
    { label: "Overview",             perms: ["overview"] },
    { label: "Creators",             perms: ["creators","creators.approve","creators.suspend","creators.export"] },
    { label: "Brands",               perms: ["brands","brands.approve","brands.suspend"] },
    { label: "Campaigns",            perms: ["campaigns","campaigns.approve","campaigns.pause"] },
    { label: "Verification & Fraud", perms: ["fraud","fraud.confirm"] },
    { label: "Payouts",              perms: ["payouts","payouts.process"] },
    { label: "Billing & Finance",    perms: ["billing","billing.refund","billing.credit"] },
    { label: "Disputes",             perms: ["disputes","disputes.resolve"] },
    { label: "Compliance / NDPA",    perms: ["compliance","compliance.ndpa"] },
    { label: "Settings",             perms: ["settings","settings.config","settings.admins"] },
    { label: "Notifications",        perms: ["notifications"] },
];


// ── Context ──────────────────────────────────────────────────────────────────
const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
    const [admins, setAdmins]             = useState([]);
    const [currentAdmin, setCurrentAdmin] = useState(null);

    const login = useCallback(async (email, password) => {
        try {
            const res  = await fetch(`${API_BASE}/api/auth/admin/login`, {
                method:  "POST",
                headers: { "Content-Type": "application/json" },
                body:    JSON.stringify({ email, password }),
                signal:  AbortSignal.timeout(4000),
            });
            const data = await res.json();
            if (!res.ok) {
                return { success: false, error: data?.detail?.message || "Invalid credentials or account inactive." };
            }
            const admin = { ...data.admin, lastLogin: new Date().toLocaleString("en-NG") };
            setCurrentAdmin(admin);
            setAdmins(prev => {
                const exists = prev.find(a => a.id === admin.id);
                return exists ? prev.map(a => a.id === admin.id ? admin : a) : [...prev, admin];
            });
            return { success: true };
        } catch {
            return { success: false, error: "Cannot reach the server. Make sure the backend is running." };
        }
    }, []);

    const logout = () => setCurrentAdmin(null);

    const can = permission => currentAdmin?.permissions?.includes(permission) ?? false;

    const createAdmin = useCallback(async ({ name, email, password, role, customPermissions, _requesterEmail, _requesterPassword }) => {
        try {
            const res = await fetch(`${API_BASE}/api/auth/admin/register`, {
                method:  "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    requester_email:    _requesterEmail    || currentAdmin?.email,
                    requester_password: _requesterPassword || password,
                    name, email, password, role,
                    custom_permissions: role === "Custom" ? (customPermissions || []) : [],
                }),
                signal: AbortSignal.timeout(6000),
            });
            const data = await res.json();
            if (!res.ok) return { success: false, error: data?.detail?.message || "Failed to create admin." };
            const permissions = role === "Custom" ? (customPermissions || []) : (ROLE_TEMPLATES[role] || []);
            setAdmins(prev => [...prev, {
                id:        data.adminId,
                name, email, role, permissions,
                status:    "active",
                createdAt: new Date().toISOString().slice(0, 10),
                lastLogin: "Never",
                createdBy: currentAdmin?.email,
            }]);
            return { success: true };
        } catch {
            return { success: false, error: "Cannot reach the server." };
        }
    }, [currentAdmin]);

    const updateAdmin = (id, { name, role, customPermissions }) => {
        const permissions = role === "Custom"
            ? (customPermissions || [])
            : (ROLE_TEMPLATES[role] || []);
        setAdmins(prev => prev.map(a => a.id === id ? { ...a, name, role, permissions } : a));
    };

    const setAdminStatus = (id, status) =>
        setAdmins(prev => prev.map(a => a.id === id ? { ...a, status } : a));

    const resetAdminPassword = (id, newPassword) =>
        setAdmins(prev => prev.map(a => a.id === id ? { ...a, password: newPassword } : a));

    return (
        <AdminAuthContext.Provider value={{
            currentAdmin, admins, login, logout, can,
            createAdmin, updateAdmin, setAdminStatus, resetAdminPassword,
        }}>
            {children}
        </AdminAuthContext.Provider>
    );
}

export function useAdminAuth() {
    const ctx = useContext(AdminAuthContext);
    if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
    return ctx;
}
