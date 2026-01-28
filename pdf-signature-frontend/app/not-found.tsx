import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 px-4">
            <div className="flex max-w-md flex-col items-center text-center p-8 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800">
                <div className="mb-6 rounded-full bg-slate-100 p-4 dark:bg-slate-800 text-slate-500 dark:text-slate-400 ring-8 ring-slate-50 dark:ring-slate-800/50">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                    </svg>
                </div>
                <h2 className="mb-3 text-2xl font-bold tracking-tight">Page Not Found</h2>
                <p className="mb-8 text-slate-500 dark:text-slate-400 leading-relaxed text-sm">
                    We couldn't find the page you were looking for. It might have been removed, renamed, or doesn't exist.
                </p>
                <Link
                    href="/"
                    className="w-full rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500 hover:shadow active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                    Return Home
                </Link>
            </div>
        </div>
    );
}
