const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api').replace(/\/pdf\/?$/, '');

export interface SignPdfResponse {
    blob: Blob;
    filename: string;
}

export interface RegisterUserRequest{
    email:string;
    fullName:string;
}

export interface HealthResponse {
    status: string;
    service: string;
}

export interface User {
    id: number;
    email: string;
    fullName: string;
    organization?: string;
    designation?: string;
    keystoreCreated: boolean;
}

export interface SigningProfile {
    id: number;
    alias: string;
    organization: string;
    designation: string;
}

export const pdfApi = {
    /**
     * Sync Google User with Backend
     */
    async authUser(email: string, fullName: string): Promise<User> {
        const response = await fetch(`${API_BASE_URL}/users/auth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, fullName })
        });
        return response.json();
    },

    /**
     * Create a new Signing Profile (Digital ID)
     */
    async createProfile(userId: number, alias: string, organization: string, designation: string): Promise<SigningProfile> {
        const formData = new FormData();
        formData.append('alias', alias);
        formData.append('organization', organization);
        formData.append('designation', designation);

        const response = await fetch(`${API_BASE_URL}/users/${userId}/profiles`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) throw new Error('Failed to create profile');
        return response.json();
    },

    /**
     * Get all profiles for a user
     */
    async getProfiles(userId: number): Promise<SigningProfile[]> {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/profiles`);
        if (!response.ok) throw new Error('Failed to fetch profiles');
        return response.json();
    },

    /**
     * Delete a profile
     */
    async deleteProfile(profileId: number): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/users/profiles/${profileId}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Failed to delete profile');
    },

    /**
     * Sign a PDF file with a specific profile
     */
    async signPdf(profileId: number, file: File, config: {
        reason: string;
        location: string;
        llx: number;
        lly: number;
        urx: number;
        ury: number;
        fontSize?: number;
    }): Promise<SignPdfResponse> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('reason', config.reason);
        formData.append('location', config.location);
        formData.append('llx', config.llx.toString());
        formData.append('lly', config.lly.toString());
        formData.append('urx', config.urx.toString());
        formData.append('ury', config.ury.toString());
        if (config.fontSize) formData.append('fontSize', config.fontSize.toString());

        const response = await fetch(`${API_BASE_URL}/pdf/sign/${profileId}`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({
                error: 'Failed to sign PDF',
            }));
            throw new Error(errorData.error || 'Failed to sign PDF');
        }

        const blob = await response.blob();
        return {
            blob,
            filename: `signed_${file.name}`,
        };
    },

    /**
     * Check API health
     */
    async healthCheck(): Promise<HealthResponse> {
        const response = await fetch(`${API_BASE_URL}/health`);

        if (!response.ok) {
            throw new Error('API is not available');
        }

        return response.json();
    },
};
