// Values the website's Feedback form sends. Keep in step with the website's constants/feedback.ts.
export const FEEDBACK_TYPES = ["Compliment", "Complaint"] as const;
export const FEEDBACK_FOCUS_AREAS = ["Food", "Service"] as const;

// How far staff have got with a piece of feedback
export const FEEDBACK_STATUSES = [
  { value: "new", label: "New" },
  { value: "in-progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
] as const;

export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number]["value"];

export const FEEDBACK_STATUS_VALUES: string[] = FEEDBACK_STATUSES.map((s) => s.value);

export const STAFF_NOTE_MAX = 5000;
