import { FeedbackStatus } from "@/constants/feedback";

export interface IFeedback {
  _id: string;
  type: string;
  focusArea: string;
  branch: string;
  visitDate: string | null;
  rating: number | null;
  message: string;
  name: string;
  email: string;
  phone: string;
  wantsFollowUp: boolean;
  status: FeedbackStatus;
  staffNote: string | null;
  createdAt: string;
  updatedAt: string;
}
