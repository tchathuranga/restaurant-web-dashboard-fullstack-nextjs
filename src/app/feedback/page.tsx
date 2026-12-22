"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import MarkEmailUnreadRoundedIcon from "@mui/icons-material/MarkEmailUnreadRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import SectionHeader from "@/components/common/SectionHeader";
import SearchBar from "@/components/common/SearchBar";
import PageShell from "@/components/common/PageShell";
import ContainerBox from "@/components/common/ContainerBox";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/StateViews";
import { useToast } from "@/components/common/Toast";
import FeedbackCard from "@/components/feedback/FeedbackCard";
import { deleteFeedback, getAllFeedback, updateFeedback } from "@/services/feedbackService";
import { FEEDBACK_FOCUS_AREAS, FEEDBACK_STATUSES, FEEDBACK_TYPES, FeedbackStatus } from "@/constants/feedback";
import { IFeedback } from "@/types/feedback";

const PAGE_SIZE = 20;
type StatusFilter = "all" | FeedbackStatus;

const selectClass = "sv-input py-2! text-sm sm:w-auto";

export default function FeedbackPage() {
  const toast = useToast();
  const [items, setItems] = useState<IFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [status, setStatus] = useState<StatusFilter>("all");
  const [type, setType] = useState("");
  const [focusArea, setFocusArea] = useState("");
  const [branch, setBranch] = useState("");
  const [search, setSearch] = useState("");
  // How many cards are shown for the current filters; changing a filter starts again from the first page
  const filterKey = JSON.stringify([status, type, focusArea, branch, search]);
  const [paging, setPaging] = useState({ key: filterKey, count: PAGE_SIZE });
  const shown = paging.key === filterKey ? paging.count : PAGE_SIZE;

  const [deleteTarget, setDeleteTarget] = useState<IFeedback | null>(null);
  const [deleting, setDeleting] = useState(false);

  const apply = useCallback((result: Awaited<ReturnType<typeof getAllFeedback>>) => {
    if (result.success && result.data) {
      setItems(result.data);
      setError("");
    } else {
      setError(result.error || "Could not load feedback");
    }
    setLoading(false);
  }, []);

  const reload = () => {
    setLoading(true);
    getAllFeedback().then(apply);
  };

  useEffect(() => {
    let cancelled = false;
    getAllFeedback().then((result) => {
      if (!cancelled) apply(result);
    });
    return () => {
      cancelled = true;
    };
  }, [apply]);

  const stats = useMemo(() => {
    const rated = items.filter((f) => f.rating);
    const average = rated.length ? rated.reduce((sum, f) => sum + (f.rating ?? 0), 0) / rated.length : null;
    return {
      total: items.length,
      new: items.filter((f) => f.status === "new").length,
      openComplaints: items.filter((f) => f.type === "Complaint" && f.status !== "resolved").length,
      average,
      ratedCount: rated.length,
    };
  }, [items]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: items.length };
    for (const f of items) counts[f.status] = (counts[f.status] ?? 0) + 1;
    return counts;
  }, [items]);

  const branches = useMemo(() => [...new Set(items.map((f) => f.branch))].sort(), [items]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter(
      (f) =>
        (status === "all" || f.status === status) &&
        (!type || f.type === type) &&
        (!focusArea || f.focusArea === focusArea) &&
        (!branch || f.branch === branch) &&
        (!term || [f.name, f.email, f.phone, f.message, f.staffNote ?? ""].some((v) => v.toLowerCase().includes(term)))
    );
  }, [items, status, type, focusArea, branch, search]);

  const hasFilters = status !== "all" || type || focusArea || branch || search;
  const clearFilters = () => {
    setStatus("all");
    setType("");
    setFocusArea("");
    setBranch("");
    setSearch("");
  };

  const replace = (updated: IFeedback) => setItems((prev) => prev.map((f) => (f._id === updated._id ? updated : f)));

  const changeStatus = async (feedback: IFeedback, next: FeedbackStatus) => {
    const result = await updateFeedback(feedback._id, { status: next });
    if (result.success && result.data) {
      replace(result.data);
      toast.success(`Marked as ${FEEDBACK_STATUSES.find((s) => s.value === next)?.label.toLowerCase()}`);
    } else {
      toast.error(result.error || "Could not change the status. Please try again");
    }
  };

  const saveNote = async (feedback: IFeedback, note: string) => {
    const result = await updateFeedback(feedback._id, { staffNote: note });
    if (result.success && result.data) {
      replace(result.data);
      toast.success("Note saved");
      return true;
    }
    toast.error(result.error || "Could not save the note. Please try again");
    return false;
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteFeedback(deleteTarget._id);
    setDeleting(false);

    if (result.success) {
      setItems((prev) => prev.filter((f) => f._id !== deleteTarget._id));
      toast.success("Feedback deleted");
      setDeleteTarget(null);
    } else {
      toast.error(result.error || "Could not delete the feedback. Please try again");
    }
  };

  const statCards = [
    { label: "New", value: stats.new, icon: <MarkEmailUnreadRoundedIcon />, tone: "bg-saffron/12 text-saffron-deep" },
    { label: "Open complaints", value: stats.openComplaints, icon: <ReportProblemRoundedIcon />, tone: "bg-red-100 text-red-700" },
    {
      label: stats.ratedCount ? `Average of ${stats.ratedCount} rating${stats.ratedCount === 1 ? "" : "s"}` : "Average rating",
      value: stats.average ? stats.average.toFixed(1) : "–",
      icon: <StarRoundedIcon />,
      tone: "bg-gold/15 text-[#9a7a12]",
    },
    { label: "Total received", value: stats.total, icon: <ForumRoundedIcon />, tone: "bg-peacock/10 text-peacock" },
  ];

  return (
    <PageShell>
      <SectionHeader title="Feedback" />

      <div className="mb-6 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="sv-stat">
            <div className={`sv-stat-icon ${stat.tone}`}>{stat.icon}</div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold leading-none text-ink sm:text-3xl">{loading ? "…" : stat.value}</p>
              <p className="mt-1 text-xs font-medium text-ink-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Status tabs */}
      <div role="group" aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
        {[{ value: "all", label: "All" }, ...FEEDBACK_STATUSES].map((s) => {
          const selected = status === s.value;
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={selected}
              onClick={() => setStatus(s.value as StatusFilter)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                selected ? "border-saffron-deep bg-saffron text-ivory shadow-md" : "border-gold/50 bg-[#fffdf8] text-ink hover:bg-cream"
              }`}
            >
              {s.label}
              <span className={`rounded-full px-2 text-xs ${selected ? "bg-ivory/25" : "bg-cream text-ink-muted"}`}>
                {statusCounts[s.value] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchBar
          searchValue={search}
          onSearchChange={setSearch}
          placeholder="Search by guest, email, phone or words in the feedback"
          className="lg:max-w-md"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex">
          <select aria-label="Feedback type" value={type} onChange={(e) => setType(e.target.value)} className={selectClass}>
            <option value="">All types</option>
            {FEEDBACK_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}s
              </option>
            ))}
          </select>
          <select aria-label="Focus area" value={focusArea} onChange={(e) => setFocusArea(e.target.value)} className={selectClass}>
            <option value="">Food &amp; service</option>
            {FEEDBACK_FOCUS_AREAS.map((a) => (
              <option key={a} value={a}>
                {a} only
              </option>
            ))}
          </select>
          <select aria-label="Branch or location" value={branch} onChange={(e) => setBranch(e.target.value)} className={selectClass}>
            <option value="">All locations</option>
            {branches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ContainerBox>
        {loading ? (
          <LoadingState label="Loading feedback..." />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          hasFilters ? (
            <EmptyState title="No feedback matches these filters" actionLabel="Clear search and filters" onAction={clearFilters} />
          ) : (
            <EmptyState
              title="No feedback yet"
              hint="Compliments and complaints guests send from the website's Feedback page will appear here."
            />
          )
        ) : (
          <>
            <p className="mb-4 text-sm text-ink-muted">
              Showing {Math.min(shown, filtered.length)} of {filtered.length}
            </p>
            <div className="grid gap-5">
              {filtered.slice(0, shown).map((feedback) => (
                <FeedbackCard
                  key={feedback._id}
                  feedback={feedback}
                  onStatusChange={(next) => changeStatus(feedback, next)}
                  onSaveNote={(note) => saveNote(feedback, note)}
                  onDelete={() => setDeleteTarget(feedback)}
                />
              ))}
            </div>
            {shown < filtered.length && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => setPaging({ key: filterKey, count: shown + PAGE_SIZE })}
                  className="rounded-xl border border-gold/60 px-5 py-2.5 font-semibold text-maroon transition hover:bg-cream"
                >
                  Show more
                </button>
              </div>
            )}
          </>
        )}
      </ContainerBox>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this feedback?"
        message={`The ${deleteTarget?.type.toLowerCase() ?? "feedback"} from ${deleteTarget?.name ?? ""} will be removed for good. This can't be undone.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageShell>
  );
}
