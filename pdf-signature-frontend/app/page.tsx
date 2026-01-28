'use client';

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PdfUploader from "@/components/PdfUploader";
import { pdfApi, SigningProfile } from "@/lib/api";
import { ToastProvider, useToast } from "@/components/Toast";
import ConfirmationModal from "@/components/ConfirmationModal";


// Inner component to use Toast Hook
function DashboardContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();


  const [profiles, setProfiles] = useState<SigningProfile[]>([]);
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [newProfile, setNewProfile] = useState({ alias: '', organization: '', designation: '' });
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  // Confirmation State
  const [profileToDelete, setProfileToDelete] = useState<number | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (session?.user) {
      // Sync user and get ID
      pdfApi.authUser(session.user.email!, session.user.name!)
        .then(u => {
          setUserId(u.id);
          loadProfiles(u.id);
        })
        .catch(err => {
          console.error("Auth error", err);
          toast("Failed to connect to backend", "error");
        });
    }
  }, [status, session, router, toast]);

  const loadProfiles = async (id = userId) => {
    if (!id) return;
    setIsLoadingProfiles(true);
    try {
      const data = await pdfApi.getProfiles(id);
      setProfiles(data);
    } catch (e) {
      console.error(e);
      toast("Failed to load profiles", "error");
    } finally {
      setIsLoadingProfiles(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setIsSubmittingProfile(true);
    try {
      await pdfApi.createProfile(userId, newProfile.alias, newProfile.organization, newProfile.designation);
      setIsCreatingProfile(false);
      setNewProfile({ alias: '', organization: '', designation: '' });
      loadProfiles(userId);
      toast("Digital ID created successfully", "success");
    } catch (e) {
      toast("Failed to create profile", "error");
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  const handleDeleteClick = (profileId: number) => {
    setProfileToDelete(profileId);
  };

  const confirmDelete = async () => {
    if (!profileToDelete) return;
    try {
      await pdfApi.deleteProfile(profileToDelete);
      loadProfiles(userId!);
      toast("Digital ID deleted", "success");
    } catch (e) {
      toast("Failed to delete profile", "error");
    } finally {
      setProfileToDelete(null);
    }
  };

  // Logout Confirmation State
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const confirmLogout = async () => {
    setIsLoggingOut(true);
    setShowLogoutConfirm(false);
    // Instant UI feedback + Parallel execution
    await signOut({ redirect: false });
    router.push("/login");
  };

  // ... (inside the return JSX, before nav)

  if (status === "loading") return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
  if (!session) return null;

  // Block access if backend is down
  if (session.user?.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Service Unavailable</h2>
          <p className="text-slate-500 mb-8">{session.user.error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="inline-flex justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
            >
              Sign Out
            </button>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-50 transition-colors duration-300 relative">
      {isLoggingOut && (
        <div className="fixed inset-0 z-[100] bg-white/80 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-800 mb-3"></div>
            <div className="text-slate-800 font-bold">Securely Logging Out...</div>
          </div>
        </div>
      )}
      <ConfirmationModal
        isOpen={showLogoutConfirm}
        title="Confirm Logout"
        message="Are you sure you want to log out of your account?"
        confirmText="Log Out"
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />

      <ConfirmationModal
        isOpen={!!profileToDelete}
        title="Delete Digital ID"
        message="Are you sure you want to delete this Digital ID? This action cannot be undone."
        confirmText="Delete ID"
        onConfirm={confirmDelete}
        onCancel={() => setProfileToDelete(null)}
      />

      <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-30 shadow-sm transition-colors">
        <div className="flex items-center gap-3">
          <img src="/favicon.ico" alt="RSR" className="w-8 h-8 rounded-md" />
          <span className="font-bold text-slate-800 text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-500">RSR DigiSigner</span>
        </div>
        <div className="flex items-center gap-6">


          <div className="text-right hidden md:block">
            <div className="text-sm font-bold text-slate-800">{session.user?.name}</div>
            <div className="text-xs text-slate-500 font-medium">{session.user?.email}</div>
          </div>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="text-sm font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
          >
            Log Out
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-8 tracking-tight">Signature Dashboard</h1>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Column: Profile Management (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[400px] lg:h-[600px] relative z-0 transition-colors">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white rounded-t-xl sticky top-0 z-10 transition-colors">
                <h2 className="text-lg font-bold text-slate-800">Your Digital IDs</h2>
                <button
                  onClick={() => setIsCreatingProfile(!isCreatingProfile)}
                  className="text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 px-3 py-1.5 rounded-md font-bold transition-all"
                >
                  + New ID
                </button>
              </div>

              {isCreatingProfile && (
                <div className="p-4 bg-slate-50 border-b border-slate-200 animate-in slide-in-from-top-2">
                  <form onSubmit={handleCreateProfile} className="space-y-3">
                    <input
                      placeholder="Alias (e.g. Work ID)"
                      className="w-full text-sm p-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newProfile.alias}
                      onChange={e => setNewProfile({ ...newProfile, alias: e.target.value })}
                      required
                    />
                    <input
                      placeholder="Organization"
                      className="w-full text-sm p-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newProfile.organization}
                      onChange={e => setNewProfile({ ...newProfile, organization: e.target.value })}
                      required
                    />
                    <input
                      placeholder="Designation"
                      className="w-full text-sm p-2.5 border border-slate-300 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                      value={newProfile.designation}
                      onChange={e => setNewProfile({ ...newProfile, designation: e.target.value })}
                      required
                    />
                    <div className="flex gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={isSubmittingProfile}
                        className="flex-1 bg-blue-600 text-white text-sm py-2 rounded-lg hover:bg-blue-700 font-semibold shadow-sm disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2"
                      >
                        {isSubmittingProfile ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Creating...</span>
                          </>
                        ) : "Create ID"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsCreatingProfile(false)}
                        className="px-3 bg-white border border-slate-300 text-slate-600 text-sm py-2 rounded-lg hover:bg-slate-50 font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {isLoadingProfiles && (
                  <div className="flex justify-center p-8 text-slate-400">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                )}

                {!isLoadingProfiles && profiles.length === 0 && (
                  <div className="text-center py-10 px-4">
                    <div className="text-4xl mb-3">🪪</div>
                    <p className="text-sm text-slate-500 font-medium">No digital IDs found.</p>
                    <p className="text-xs text-slate-400 mt-1">Create one to start signing.</p>
                  </div>
                )}

                {profiles.map(profile => (
                  <div key={profile.id} className="group p-4 border border-slate-200 rounded-xl bg-white hover:border-blue-400 hover:shadow-md transition-all relative">
                    <div className="pr-8">
                      <div className="font-bold text-slate-800 text-base">{profile.alias}</div>
                      <div className="text-xs font-semibold text-blue-600 mt-0.5 uppercase tracking-wider">{profile.designation}</div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                        {profile.organization}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteClick(profile.id)}
                      className="absolute top-3 right-3 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                      title="Delete ID"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Signing Area (8 cols) */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 min-h-[600px] z-0 relative transition-colors">
              <div className="border-b border-slate-100 pb-6 mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Sign Document</h2>
                <p className="text-slate-500 mt-1">Select an ID and upload a PDF to apply your digital signature.</p>
              </div>

              {profiles.length > 0 ? (
                <PdfUploader profiles={profiles} />
              ) : (
                <div className="h-[400px] flex flex-col items-center justify-center text-center opacity-60 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50">
                  <div className="text-6xl mb-6 grayscale text-blue-200">✍️</div>
                  <h3 className="text-xl font-bold text-slate-700 mb-2">Ready to Sign?</h3>
                  <p className="text-slate-500 max-w-md mx-auto">Create a Digital ID from the panel on the left to begin signing your PDF documents secure and easily.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main Page Component wraps content in ToastProvider
export default function Dashboard() {
  return (
    <ToastProvider>
      <DashboardContent />
    </ToastProvider>
  );
}
