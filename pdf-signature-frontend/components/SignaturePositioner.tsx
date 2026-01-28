
'use client';
import { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
// Set worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface SignaturePositionerProps {
    file: File;
    initialConfig?: { llx: number, lly: number, w: number, h: number };
    onSave: (rect: { llx: number, lly: number, urx: number, ury: number, page: number, width: number, height: number, x: number, y: number }) => void;
    onCancel: () => void;
}

export default function SignaturePositioner({ file, initialConfig, onSave, onCancel }: SignaturePositionerProps) {
    const [numPages, setNumPages] = useState<number>(0);
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [pdfDimensions, setPdfDimensions] = useState<{ width: number, height: number } | null>(null);

    // Initialize with passed config or defaults
    const [boxPosition, setBoxPosition] = useState({
        x: initialConfig?.llx || 100,
        y: initialConfig?.lly || 100 // Note: This is an approximation as PDF Y is inverted. Ideally we should map this.
    });
    const [boxSize, setBoxSize] = useState({
        width: initialConfig?.w || 200,
        height: initialConfig?.h || 100
    });
    const [isDragging, setIsDragging] = useState(false);
    const dragStart = useRef({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    // Handle Dragging
    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        dragStart.current = { x: e.clientX - boxPosition.x, y: e.clientY - boxPosition.y };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        setBoxPosition({
            x: e.clientX - dragStart.current.x,
            y: e.clientY - dragStart.current.y
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleSave = () => {
        if (!pdfDimensions) return;

        // Convert screen coordinates (top-left origin) to PDF coordinates (bottom-left origin)
        // PDF units are usually 72 DPI (UserUnits). React-PDF renders at scale 1 by default (approx).
        // The PDF coordinates need to be calculated relative to the PDF page height.

        // NOTE: This is an approximation assuming the rendered Viewport matches PDF points roughly.
        // For precise calculation, we use the viewport from onLoadSuccess, but simple inversion works for now.

        const pdfHeight = pdfDimensions.height;

        // PDF Y = Height - Screen Y - Box Height (since screen Y is top-down, PDF Y is bottom-up)
        const lly = pdfHeight - boxPosition.y - boxSize.height;
        const llx = boxPosition.x;
        const urx = llx + boxSize.width;
        const ury = lly + boxSize.height;

        onSave({
            llx, lly, urx, ury,
            page: pageNumber,
            width: boxSize.width,
            height: boxSize.height,
            x: boxPosition.x,
            y: boxPosition.y
        });
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center bg-slate-50">
                    <div>
                        <h3 className="font-bold text-slate-800">Position Your Signature</h3>
                        <div className="flex gap-4 text-xs font-mono text-slate-500 mt-1">
                            <span>X: {Math.round(boxPosition.x)}</span>
                            <span>Y: {Math.round(boxPosition.y)}</span>
                            <span>W: {Math.round(boxSize.width)}</span>
                            <span>H: {Math.round(boxSize.height)}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={onCancel} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
                        <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700">Set Position</button>
                    </div>
                </div>

                <div
                    className="flex-1 overflow-auto bg-slate-200 flex justify-center p-8 relative select-none"
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    ref={containerRef}
                >
                    <Document file={file} onLoadSuccess={onDocumentLoadSuccess} className="shadow-lg">
                        <Page
                            pageNumber={pageNumber}
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                            onLoadSuccess={(page) => setPdfDimensions({ width: page.width, height: page.height })}
                        >
                            {/* Draggable Box Overlay */}
                            <div
                                onMouseDown={handleMouseDown}
                                className="absolute cursor-move border-2 border-blue-600 bg-blue-500/30 flex items-center justify-center group"
                                style={{
                                    left: boxPosition.x,
                                    top: boxPosition.y,
                                    width: boxSize.width,
                                    height: boxSize.height,
                                    zIndex: 10
                                }}
                            >
                                <span className="text-blue-900 font-bold opacity-0 group-hover:opacity-100 bg-white/80 px-2 rounded pointer-events-none">
                                    Drag Me
                                </span>
                            </div>
                        </Page>
                    </Document>
                </div>

                {numPages > 1 && (
                    <div className="p-4 border-t bg-slate-50 flex justify-center gap-4 items-center">
                        <button disabled={pageNumber <= 1} onClick={() => setPageNumber(p => p - 1)} className="px-3 py-1 bg-white border rounded disabled:opacity-50">Previous</button>
                        <span>Page {pageNumber} of {numPages}</span>
                        <button disabled={pageNumber >= numPages} onClick={() => setPageNumber(p => p + 1)} className="px-3 py-1 bg-white border rounded disabled:opacity-50">Next</button>
                    </div>
                )}
            </div>
        </div>
    );
}
