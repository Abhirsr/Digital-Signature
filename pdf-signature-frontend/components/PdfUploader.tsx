
import { useState } from 'react';
import { pdfApi, SigningProfile } from '@/lib/api';
import { useToast } from './Toast';
import dynamic from 'next/dynamic';
import Dropdown from './Dropdown';

const SignaturePositioner = dynamic(() => import('./SignaturePositioner'), {
    ssr: false,
    loading: () => <p>Loading PDF Viewer...</p>,
});

interface PdfUploaderProps {
    profiles: SigningProfile[];
}

export default function PdfUploader({ profiles }: PdfUploaderProps) {
    const { toast } = useToast();
    const [selectedProfileId, setSelectedProfileId] = useState<number>(profiles[0]?.id || 0);
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
    const [isPositioning, setIsPositioning] = useState(false);

    const [config, setConfig] = useState<{
        reason: string;
        location: string;
        llx: number;
        lly: number;
        w: number;
        h: number;
        fontSize: number;
    }>({
        reason: 'Digital Signature',
        location: 'India',
        llx: 100, // Default X
        lly: 100, // Default Y
        w: 200,   // Default Width
        h: 100,   // Default Height
        fontSize: 12
    });

    // Display coordinates (top-left based) for UI, but internal llx/lly might be PDF coords
    // For simplicity, we store raw PDF coords in config if coming from positioner, 
    // OR we interpret manual input as PDF coords directly.

    // We'll trust the Positioner to give us correct 'llx' and 'lly' (bottom-up) 
    // OR we interpret UI inputs as user units.

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setSignedPdfUrl(null);
            toast('PDF uploaded successfully', 'info');
        }
    };

    const handlePositionSave = (rect: { llx: number, lly: number, urx: number, ury: number, width: number, height: number, x: number, y: number }) => {
        setConfig(prev => ({
            ...prev,
            llx: Math.round(rect.llx),
            lly: Math.round(rect.lly),
            w: Math.round(rect.width),
            h: Math.round(rect.height)
        }));
        setIsPositioning(false);
        toast('Signature position updated', 'success');
    };

    const handleSign = async () => {
        if (!file || !selectedProfileId) {
            toast('Please select a profile and upload a PDF', 'error');
            return;
        }
        setIsLoading(true);
        try {
            const urx = config.llx + config.w;
            const ury = config.lly + config.h;

            const result = await pdfApi.signPdf(selectedProfileId, file, {
                ...config,
                urx,
                ury
            });
            const url = URL.createObjectURL(result.blob);
            setSignedPdfUrl(url);
            toast('Document signed successfully!', 'success');
        } catch (error) {
            toast('Failed to sign document', 'error');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            {isPositioning && file && (
                <SignaturePositioner
                    file={file}
                    initialConfig={config}
                    onSave={handlePositionSave}
                    onCancel={() => setIsPositioning(false)}
                />
            )}

            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <Dropdown
                            label="1. Select Digital ID"
                            options={profiles.map(p => ({
                                label: p.alias,
                                value: p.id,
                                description: p.organization,
                                icon: '🆔'
                            }))}
                            selectedId={selectedProfileId}
                            onChange={val => setSelectedProfileId(Number(val))}
                            placeholder="Select a profile"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-800 mb-2">2. Upload PDF</label>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors bg-white relative group">
                            <input type="file" onChange={handleFileChange} accept=".pdf" className="hidden" id="file-upload" />
                            <label htmlFor="file-upload" className="cursor-pointer block w-full h-full">
                                <div className="text-4xl mb-3 grayscale group-hover:grayscale-0 transition-all">📄</div>
                                <span className="text-blue-600 font-bold text-lg block">{file ? file.name : "Click to upload PDF"}</span>
                                <span className="text-slate-400 text-sm mt-1 block">Supported format: .pdf</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="space-y-6 bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-slate-900 text-lg">3. Signature Appearance</h3>
                        {file && (
                            <button
                                onClick={() => setIsPositioning(true)}
                                className="text-xs bg-indigo-600 text-white px-3 py-2 rounded-lg font-bold hover:bg-indigo-700 shadow-sm flex items-center gap-1"
                            >
                                🎯 position on pdf
                            </button>
                        )}
                    </div>

                    <div>
                        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1 block">Reason for Signing</label>
                        <input
                            type="text"
                            className="w-full p-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 font-medium"
                            value={config.reason}
                            onChange={e => setConfig({ ...config, reason: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { label: 'X Position (Left)', key: 'llx' },
                            { label: 'Y Position (Bottom)', key: 'lly' },
                            { label: 'Width', key: 'w' },
                            { label: 'Height', key: 'h' }
                        ].map((field) => (
                            <div key={field.key}>
                                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1 block">{field.label}</label>
                                <input
                                    type="number"
                                    className="w-full p-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 font-mono"
                                    value={config[field.key as keyof typeof config]}
                                    onChange={e => setConfig({ ...config, [field.key]: Number(e.target.value) })}
                                />
                            </div>
                        ))}
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1 block">Font Size</label>
                        <input
                            type="number"
                            className="w-full p-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 font-mono"
                            value={config.fontSize}
                            onChange={e => setConfig({ ...config, fontSize: Number(e.target.value) })}
                        />
                    </div>
                </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
                <button
                    onClick={handleSign}
                    disabled={!file || isLoading}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-lg hover:shadow-xl disabled:opacity-50 transition-all flex justify-center items-center gap-3 transform hover:-translate-y-1"
                >
                    {isLoading ? (
                        <>
                            <span className="animate-spin text-2xl">⚪</span>
                            <span>Signing Document...</span>
                        </>
                    ) : (
                        'Sign Document Now'
                    )}
                </button>
            </div>

            {signedPdfUrl && (
                <div className="mt-8 bg-green-50 border border-green-200 rounded-xl p-8 text-center animate-in fade-in slide-in-from-bottom-4">
                    <div className="text-green-700 font-extrabold mb-2 text-2xl">✅ Document Signed Successfully!</div>
                    <p className="text-green-600 mb-6">Your document has been secured with a digital signature.</p>
                    <a
                        href={signedPdfUrl}
                        download={`signed_${file?.name}`}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold shadow-lg transition-transform hover:scale-105"
                    >
                        <span>⬇️ Download Signed PDF</span>
                    </a>
                </div>
            )}
        </div>
    );
}
