import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";

import { ModeProvider }  from "@/contexts/ModeContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider }  from "@/contexts/AuthContext";
import { AdminAuthProvider } from "@/contexts/AdminAuthContext";

import AuthModal    from "@/components/AuthModal";
import Header       from "@/components/sections/Header";
import Footer       from "@/components/sections/Footer";
import ScrollProgress from "@/components/ScrollProgress";

import HomePage     from "@/pages/HomePage";
import AboutPage    from "@/pages/AboutPage";
import PricingPage  from "@/pages/PricingPage";
import ContactPage  from "@/pages/ContactPage";
import CreatorDashboard from "@/pages/CreatorDashboard";
import BrandDashboard   from "@/pages/BrandDashboard";

import AdminDashboard             from "@/pages/AdminDashboard";
import AdminLoginPage             from "@/pages/AdminLoginPage";
import AdminSignupPage            from "@/pages/AdminSignupPage";
import CreatorGuidePage           from "@/pages/CreatorGuidePage";
import BrandGuidePage             from "@/pages/BrandGuidePage";
import VerificationMethodologyPage from "@/pages/VerificationMethodologyPage";
import TermsOfServicePage         from "@/pages/TermsOfServicePage";
import PrivacyPolicyPage          from "@/pages/PrivacyPolicyPage";
import RefundPolicyPage           from "@/pages/RefundPolicyPage";

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
    return null;
}

function MarketingShell() {
    return (
        <>
            <ScrollToTop />
            <ScrollProgress />
            <Header />
            <main className="bg-app text-app min-h-screen">
                <Routes>
                    <Route path="/"        element={<HomePage />} />
                    <Route path="/about"   element={<AboutPage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/contact" element={<ContactPage />} />

                    <Route path="/resources/creator-guide"  element={<CreatorGuidePage />} />
                    <Route path="/resources/brand-guide"    element={<BrandGuidePage />} />
                    <Route path="/resources/verification"   element={<VerificationMethodologyPage />} />
                    <Route path="/legal/terms"   element={<TermsOfServicePage />} />
                    <Route path="/legal/privacy" element={<PrivacyPolicyPage />} />
                    <Route path="/legal/refund"  element={<RefundPolicyPage />} />

                    <Route path="*" element={<HomePage />} />
                </Routes>
            </main>
            <Footer />
            <AuthModal />
        </>
    );
}

function App() {
    return (
        <ModeProvider>
            <ThemeProvider>
                <AuthProvider>
                    <AdminAuthProvider>
                    <div className="App">
                        <BrowserRouter>
                            <Routes>
                                                <Route path="/admin/login"       element={<div className="admin-theme"><AdminLoginPage /></div>} />
                                <Route path="/admin/signup"      element={<div className="admin-theme"><AdminSignupPage /></div>} />
                                <Route path="/dashboard/admin"   element={<div className="admin-theme"><AdminDashboard /></div>} />
                                <Route path="/dashboard/creator" element={<CreatorDashboard />} />
                                <Route path="/dashboard/brand"   element={<BrandDashboard />} />
                                <Route path="*"                  element={<MarketingShell />} />
                            </Routes>
                        </BrowserRouter>
                    </div>
                    </AdminAuthProvider>
                </AuthProvider>
            </ThemeProvider>
        </ModeProvider>
    );
}

export default App;
