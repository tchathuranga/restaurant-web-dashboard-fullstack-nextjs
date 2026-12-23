import { IBranch } from '@/types/branch';
import { BannerSettings } from '@/types/siteBanner';
import { DELETE, jsonBody, request } from '@/services/apiClient';

export { uploadBannerImage } from '@/services/uploadService';

// Banners
export const getBanners = () => request<BannerSettings>('/api/banners');

// Text fields of a page banner; empty title or subtitle uses the website's built-in text
export interface BannerText {
  title: string;
  subtitle: string;
  subtitleLink: string;
}

export const saveBanner = (page: string, images: string[], text: BannerText) =>
  request<unknown>('/api/banners', jsonBody('PUT', { page, images, ...text }));

// Branches
export const getBranches = () => request<IBranch[]>('/api/branches');

export const createBranch = (branch: Omit<IBranch, '_id'>) =>
  request<IBranch>('/api/branches', jsonBody('POST', branch));

export const updateBranch = (id: string, branch: Partial<IBranch>) =>
  request<IBranch>(`/api/branches/${id}`, jsonBody('PUT', branch));

export const deleteBranch = (id: string) => request<IBranch>(`/api/branches/${id}`, DELETE);

export const importDefaultBranches = () =>
  request<IBranch[]>('/api/branches/import-defaults', { method: 'POST' });
