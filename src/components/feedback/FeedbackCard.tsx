"use client";

import { useState } from "react";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import StarBorderRoundedIcon from "@mui/icons-material/StarBorderRounded";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import { IFeedback } from "@/types/feedback";
import { FEEDBACK_STATUSES, FeedbackStatus, STAFF_NOTE_MAX } from "@/constants/feedback";

interface FeedbackCardProps {
  feedback: IFeedback;
  onStatusChange: (status: FeedbackStatus) => Promise<void>;
  onSaveNote: (note: string) => Promise<boolean>;
  onDelete: () => void;
}

const submittedFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
// Visit dates are stored without a time, so read them as UTC to avoid showing the day before
const visitFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

const STATUS_TONE: Record<FeedbackStatus, string> = {
  new: "border-saffron bg-saffron/10 text-saffron-deep",
  "in-progress": "border-amber-400 bg-amber-50 text-amber-800",
  resolved: "border-green-300 bg-green-50 text-green-800",
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center text-gold" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        n <= rating ? <StarRoundedIcon key={n} sx={{ fontSize: 20 }} /> : <StarBorderRoundedIcon key={n} sx={{ fontSize: 20 }} />
      )}
    </span>
  );
}

export default function FeedbackCard({ feedback, onStatusChange, onSaveNote, onDelete }: FeedbackCardProps) {
  const [statusBusy, setStatusBusy] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState(feedback.staffNote ?? "");
  const [noteBusy, setNoteBusy] = useState(false);

  const isComplaint = feedback.type === "Complaint";
  const replySubject = encodeURIComponent(`Your feedback to Sri Vihar (${feedback.branch})`);

  const changeStatus = async (status: FeedbackStatus) => {
    setStatusBusy(true);
    await onStatusChange(status);
    setStatusBusy(false);
  };

  const saveNote = async () => {
    setNoteBusy(true);
    const ok = await onSaveNote(note);
    setNoteBusy(false);
    if (ok) setEditingNote(false);
  };

  return (
    <article
      className={`sv-panel overflow-hidden border-l-4 ${
        feedback.status === "new" ? "border-l-saffron" : feedback.status === "in-progress" ? "border-l-amber-400" : "border-l-green-500"
      }`}
    >
      <div className="flex flex-col gap-4 p-5">
        {/* Classification and status */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                isComplaint ? "bg-red-100 text-red-800" : "bg-peacock/10 text-peacock"
              }`}
            >
              {feedback.type}
            </span>
            <span className="rounded-full bg-maroon/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-maroon">
              {feedback.focusArea}
            </span>
            <span className="text-sm font-semibold text-ink">{feedback.branch}</span>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <span className="sr-only sm:not-sr-only">Status</span>
            <select
              value={feedback.status}
              disabled={statusBusy}
              onChange={(e) => changeStatus(e.target.value as FeedbackStatus)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold disabled:opacity-60 ${STATUS_TONE[feedback.status]}`}
            >
              {FEEDBACK_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-muted">
          <span>Received {submittedFormat.format(new Date(feedback.createdAt))}</span>
          {feedback.visitDate && <span>Visit / order on {visitFormat.format(new Date(feedback.visitDate))}</span>}
          {feedback.rating ? <Stars rating={feedback.rating} /> : <span>No rating</span>}
        </div>

        <p className="whitespace-pre-line rounded-xl bg-cream/50 p-4 leading-relaxed text-ink">{feedback.message}</p>

        {/* Guest */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="font-semibold text-ink">{feedback.name}</span>
          <a href={`mailto:${feedback.email}`} className="inline-flex items-center gap-1 text-saffron-deep hover:underline">
            <MailOutlineRoundedIcon sx={{ fontSize: 17 }} />
            {feedback.email}
          </a>
          {feedback.phone && (
            <a href={`tel:${feedback.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 text-saffron-deep hover:underline">
              <PhoneRoundedIcon sx={{ fontSize: 17 }} />
              {feedback.phone}
            </a>
          )}
          {feedback.wantsFollowUp && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              <NotificationsActiveRoundedIcon sx={{ fontSize: 15 }} />
              Asked for a follow-up
            </span>
          )}
        </div>

        {/* Staff note: visible only in the dashboard */}
        <div className="border-t border-gold/25 pt-4">
          {editingNote ? (
            <div className="grid gap-2">
              <label htmlFor={`note-${feedback._id}`} className="text-sm font-semibold text-ink">
                Staff note <span className="font-normal text-ink-muted">(only staff see this)</span>
              </label>
              <textarea
                id={`note-${feedback._id}`}
                rows={3}
                autoFocus
                maxLength={STAFF_NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Called the guest on 22 Dec and offered a complimentary meal"
                className="sv-input resize-y"
              />
              <div className="flex gap-2">
                <button type="button" onClick={saveNote} disabled={noteBusy} className="sv-btn-primary px-4 py-1.5 text-sm">
                  {noteBusy ? "Saving..." : "Save note"}
                </button>
                <button
                  type="button"
                  disabled={noteBusy}
                  onClick={() => {
                    setNote(feedback.staffNote ?? "");
                    setEditingNote(false);
                  }}
                  className="rounded-xl px-4 py-1.5 text-sm text-ink-muted hover:bg-cream"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : feedback.staffNote ? (
            <div className="text-sm">
              <p className="mb-1 font-semibold text-ink">Staff note</p>
              <p className="whitespace-pre-line text-ink-muted">{feedback.staffNote}</p>
            </div>
          ) : null}

          {!editingNote && (
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`mailto:${feedback.email}?subject=${replySubject}`}
                className="flex items-center gap-1.5 rounded-full bg-[#0f5c5b] px-3.5 py-1.5 text-sm font-medium text-white transition hover:opacity-85"
              >
                <MailOutlineRoundedIcon sx={{ fontSize: 16 }} />
                Reply by email
              </a>
              <button
                type="button"
                onClick={() => setEditingNote(true)}
                className="rounded-full border border-gold/60 px-3.5 py-1.5 text-sm font-medium text-maroon transition hover:bg-cream"
              >
                {feedback.staffNote ? "Edit note" : "Add note"}
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="flex items-center gap-1.5 rounded-full border border-red-300 px-3.5 py-1.5 text-sm font-medium text-red-700 transition hover:border-red-700 hover:bg-red-700 hover:text-white"
              >
                <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
