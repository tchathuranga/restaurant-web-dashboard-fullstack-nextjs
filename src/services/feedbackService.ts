import { IFeedback } from '@/types/feedback';
import { FeedbackStatus } from '@/constants/feedback';
import { DELETE, jsonBody, request } from '@/services/apiClient';

const BASE_URL = '/api/feedback';

export const getAllFeedback = () => request<IFeedback[]>(BASE_URL);

export const updateFeedback = (id: string, changes: { status?: FeedbackStatus; staffNote?: string | null }) =>
  request<IFeedback>(`${BASE_URL}/${id}`, jsonBody('PUT', changes));

export const deleteFeedback = (id: string) => request<IFeedback>(`${BASE_URL}/${id}`, DELETE);
