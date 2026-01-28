
import React, { createContext, useContext, useState, useEffect } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const toast = (message: string, type: ToastType = 'info') => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    };

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div className="fixed top-8 left-1/2 -translate-x-1/2 space-y-4 z-50 flex flex-col items-center w-full max-w-sm pointer-events-none">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`pointer-events-auto px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-md border flex items-center gap-3 w-full animate-in slide-in-from-top-full fade-in duration-300 ${t.type === 'success'
                                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-800'
                                : t.type === 'error'
                                    ? 'bg-red-50/90 border-red-200 text-red-800'
                                    : 'bg-white/90 border-slate-200 text-slate-800'
                            }`}
                    >
                        <span className="text-xl">{t.type === 'success' ? '✨' : t.type === 'error' ? '🚫' : '💡'}</span>
                        <span className="font-semibold text-sm">{t.message}</span>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}
