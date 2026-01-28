'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DropdownOption {
    label: string;
    value: string | number;
    description?: string;
    icon?: React.ReactNode;
}

interface DropdownProps {
    label: string;
    options: DropdownOption[];
    selectedId: string | number | null;
    onChange: (value: any) => void;
    placeholder?: string;
}

export default function Dropdown({ label, options, selectedId, onChange, placeholder = 'Select an option' }: DropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find(opt => opt.value === selectedId);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="space-y-1.5 relative" ref={dropdownRef}>
            <label className="block text-sm font-semibold text-slate-700">
                {label}
            </label>

            <button
                type="button"
                className={`w-full text-left bg-white border rounded-xl px-4 py-3 flex items-center justify-between transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-300 hover:border-slate-400'
                    }`}
                onClick={() => setIsOpen(!isOpen)}
            >
                {selectedOption ? (
                    <div className="flex items-center gap-2 overflow-hidden">
                        {selectedOption.icon && <span className="text-slate-500">{selectedOption.icon}</span>}
                        <div className="flex flex-col truncate">
                            <span className="text-sm font-medium text-slate-900 truncate">{selectedOption.label}</span>
                            {selectedOption.description && (
                                <span className="text-xs text-slate-500 truncate">{selectedOption.description}</span>
                            )}
                        </div>
                    </div>
                ) : (
                    <span className="text-sm text-slate-400">{placeholder}</span>
                )}

                <svg
                    className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="w-full mt-2 bg-white rounded-xl border border-slate-200 overflow-hidden"
                    >
                        <div className="p-1.5 space-y-0.5">
                            {options.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 transition-colors ${selectedId === option.value
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'hover:bg-slate-50 text-slate-700'
                                        }`}
                                >
                                    {option.icon && <span>{option.icon}</span>}
                                    <div className="flex flex-1 flex-col">
                                        <span className="text-sm font-medium">{option.label}</span>
                                        {option.description && (
                                            <span className={`text-xs ${selectedId === option.value ? 'text-blue-500' : 'text-slate-500'}`}>
                                                {option.description}
                                            </span>
                                        )}
                                    </div>
                                    {selectedId === option.value && (
                                        <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
