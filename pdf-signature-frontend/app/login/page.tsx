'use client';

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { motion } from "framer-motion";

function LoginPageContent() {
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") || "/";
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    const handleLogin = () => {
        setIsLoggingIn(true);
        signIn("google", { callbackUrl });
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Left: Branding */}
            <div className="bg-slate-900 flex flex-col justify-between p-12 text-white relative overflow-hidden">
                <div className="z-10">
                    <div className="flex items-center gap-3 mb-10">
                        <img src="/favicon.ico" alt="RSR" className="w-10 h-10 rounded-lg shadow-lg bg-blue-100 p-1.5" />
                        <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">RSR DigiSigner</span>
                    </div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-5xl font-bold mb-6 leading-tight">
                            Secure, Legally Binding<br />Digital Signatures.
                        </h1>
                        <p className="text-xl text-slate-300 max-w-lg mb-8">
                            Empower your organization with enterprise-grade PDF signing.
                            Integrated with secure PKI infrastructure and audit trails.
                        </p>
                    </motion.div>
                </div>

                <div className="z-10 text-sm text-slate-400">
                    © 2026 RSR DigiSigner • Enterprise Security Standard
                </div>

                {/* Abstract Background Element */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[120px] opacity-20 -translate-y-1/2 translate-x-1/2"></div>
            </div>

            {/* Right: Login Form */}
            <div className="bg-white flex items-center justify-center p-8">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-slate-900">Welcome Back</h2>
                        <p className="mt-2 text-slate-600">Sign in to access your digital workspace</p>
                    </div>

                    <div className="mt-8 space-y-6">
                        <button
                            onClick={handleLogin}
                            disabled={isLoggingIn}
                            className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 text-slate-700 px-6 py-4 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-400 disabled:opacity-70 disabled:cursor-wait transition-all shadow-sm relative overflow-hidden"
                        >
                            {isLoggingIn ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                                    <span>Connecting to Secure Application...</span>
                                </>
                            ) : (
                                <>
                                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
                                    <span>Sign in with Google Workspace</span>
                                </>
                            )}
                        </button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500">Secure Access</span>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg flex gap-3 items-start border border-blue-100">
                            <div className="text-blue-600 mt-1">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
                            </div>
                            <p className="text-sm text-blue-800">
                                This area is restricted to authorized personnel. All signing activities are logged and auditable.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Wrap with Suspense to handle useSearchParams (client-side requirement)
export default function LoginPage() {
    return (
        <Suspense fallback={<div>Loading login...</div>}>
            <LoginPageContent />
        </Suspense>
    );
}
