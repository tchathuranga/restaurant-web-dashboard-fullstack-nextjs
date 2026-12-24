"use client";

import { useCallback, useEffect, useState } from "react";
import Dialog from "@mui/material/Dialog";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import FormContainer from "@/components/common/FormContainer";
import Field from "@/components/common/Field";
import RowActions from "@/components/common/RowActions";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/StateViews";
import { useToast } from "@/components/common/Toast";
import { IBranch } from "@/types/branch";
import {
  getBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  importDefaultBranches,
} from "@/services/siteService";

const EMPTY_FORM = { name: "", address: "", hours: "", phone: "", whatsapp: "", mapUrl: "", uberUrl: "", pickmeUrl: "" };
type FormState = typeof EMPTY_FORM;

type FieldGroup = "details" | "contact" | "ordering";

const FIELDS: { key: keyof FormState; label: string; placeholder: string; group: FieldGroup; required?: boolean; hint?: string; half?: boolean }[] = [
  { key: "name", group: "details", label: "Branch name", placeholder: "Sri Vihar – Nugegoda", required: true, hint: "Shown in the header menus. The footer drops the \"Sri Vihar –\" part." },
  { key: "address", group: "details", label: "Address", placeholder: "280 High Level Road, Nugegoda", required: true },
  { key: "hours", group: "details", label: "Opening hours", placeholder: "10:00 AM - 10:00 PM", required: true, half: true },
  { key: "phone", group: "details", label: "Phone", placeholder: "+94 11 282 9298", required: true, half: true },
  { key: "whatsapp", group: "contact", label: "WhatsApp number", placeholder: "+94 77 123 4567", hint: "Shown on the Function Booking page so guests can send a booking enquiry. Leave empty to hide WhatsApp for this branch." },
  { key: "mapUrl", group: "contact", label: "Google Maps link", placeholder: "https://maps.app.goo.gl/...", hint: "In Google Maps, open the branch, tap Share and copy the link. The footer opens it when the branch name is clicked." },
  { key: "uberUrl", group: "ordering", label: "Uber Eats link", placeholder: "https://www.ubereats.com/...", hint: "Leave empty to hide Uber Eats for this branch." },
  { key: "pickmeUrl", group: "ordering", label: "PickMe Food link", placeholder: "https://food.pickme.lk/...", hint: "Leave empty to hide PickMe for this branch." },
];

// The form is split into these sections, in this order
const FIELD_GROUPS: { key: FieldGroup; title: string; hint?: string }[] = [
  { key: "details", title: "Branch details" },
  { key: "contact", title: "Contact & location", hint: "Optional" },
  { key: "ordering", title: "Online ordering", hint: "Optional. Shown in the header's \"Order online\" menu." },
];

const NotSet = () => <span className="text-gray-400">Not set</span>;

// One delivery service on a branch card: a link when set, a muted pill when not
const OrderChip = ({ label, url }: { label: string; url?: string }) =>
  url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800 hover:underline"
    >
      {label} ✓
    </a>
  ) : (
    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">{label}: not set</span>
  );

const BranchManager = () => {
  const toast = useToast();
  const [branches, setBranches] = useState<IBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<IBranch | null>(null);
  const [deleting, setDeleting] = useState(false);

  const refresh = useCallback(async () => {
    const result = await getBranches();
    if (result.success) {
      setBranches(result.data || []);
      setError("");
    } else {
      setError(result.error || "Could not load branches");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setOpen(true);
  };

  const openEdit = (branch: IBranch) => {
    setEditingId(branch._id || null);
    setForm({
      name: branch.name,
      address: branch.address,
      hours: branch.hours,
      phone: branch.phone,
      whatsapp: branch.whatsapp || "",
      mapUrl: branch.mapUrl || "",
      uberUrl: branch.uberUrl || "",
      pickmeUrl: branch.pickmeUrl || "",
    });
    setErrors({});
    setOpen(true);
  };

  const validate = () => {
    const next: typeof errors = {};
    for (const f of FIELDS) {
      const value = form[f.key].trim();
      if (f.required && !value) next[f.key] = `Please enter the ${f.label.toLowerCase()}`;
      if (f.key === "whatsapp" && value && !/^\+?[\d\s()-]{7,20}$/.test(value)) {
        next[f.key] = "Enter a phone number, e.g. +94 77 123 4567";
      }
      if ((f.key === "mapUrl" || f.key === "uberUrl" || f.key === "pickmeUrl") && value && !/^https?:\/\/\S+$/i.test(value)) {
        next[f.key] = "Enter a full link starting with https://";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    const result = editingId ? await updateBranch(editingId, form) : await createBranch(form);
    setSaving(false);

    if (!result.success) {
      toast.error(result.error || "Could not save the branch. Please try again");
      return;
    }
    toast.success(editingId ? "Branch updated. The website shows it right away." : "Branch added to the website.");
    setOpen(false);
    await refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    const result = await deleteBranch(deleteTarget._id);
    setDeleting(false);

    if (result.success) {
      toast.success(`"${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      await refresh();
    } else {
      toast.error(result.error || "Could not delete the branch. Please try again");
    }
  };

  const handleImport = async () => {
    const result = await importDefaultBranches();
    if (result.success) {
      toast.success("Current website branches imported. You can now edit them.");
      await refresh();
    } else {
      toast.error(result.error || "Could not import the branches");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <p className="text-sm text-ink-muted max-w-xl">
          Branch details appear on the Contact Us, Our Story and Function Booking pages, the Feedback form, the footer (with a map link), and the header&apos;s hours and
          &quot;Order online&quot; menus.
        </p>
        <button type="button" onClick={openAdd} className="sv-btn-primary px-5 py-2.5">
          + Add branch
        </button>
      </div>

      {loading ? (
        <LoadingState label="Loading branches..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => { setLoading(true); refresh(); }} />
      ) : branches.length === 0 ? (
        <div className="sv-panel">
          <EmptyState
            title="No branches saved yet"
            hint="The website is showing its built-in branches. Import them to start editing, or add a new one."
            actionLabel="Import current branches"
            onAction={handleImport}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {branches.map((branch) => (
            <div key={branch._id} className="sv-panel p-5 flex flex-col">
              <h3 className="text-2xl font-bold text-maroon">{branch.name}</h3>
              <p className="mt-1 flex items-start gap-1 text-sm text-ink-muted">
                <PlaceOutlinedIcon sx={{ fontSize: 18 }} className="mt-px shrink-0" />
                {branch.address}
              </p>

              <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-sm text-ink sm:grid-cols-2">
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Hours</dt><dd>{branch.hours}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Phone</dt><dd>{branch.phone}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">WhatsApp</dt><dd>{branch.whatsapp || <NotSet />}</dd></div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Map</dt>
                  <dd>{branch.mapUrl ? <a href={branch.mapUrl} target="_blank" rel="noopener noreferrer" className="text-saffron hover:underline">Open in Google Maps</a> : <NotSet />}</dd>
                </div>
              </dl>

              <div className="mt-4 mb-4">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">Order online</p>
                <div className="flex flex-wrap gap-2">
                  <OrderChip label="Uber Eats" url={branch.uberUrl} />
                  <OrderChip label="PickMe" url={branch.pickmeUrl} />
                </div>
              </div>

              <RowActions
                className="mt-auto pt-3 border-t border-gold/30"
                onEdit={() => openEdit(branch)}
                onDelete={() => setDeleteTarget(branch)}
              />
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onClose={saving ? undefined : () => setOpen(false)} fullWidth maxWidth="sm">
        <FormContainer
          title={editingId ? "Edit branch" : "Add a branch"}
          actionLabel={editingId ? "Save changes" : "Add branch"}
          saving={saving}
          onSave={handleSave}
          onDiscard={() => setOpen(false)}
        >
          {FIELD_GROUPS.map((group) => (
            <fieldset key={group.key} className="mb-5 border-b border-gold/20 last:mb-0 last:border-b-0">
              <legend className="mb-3 text-lg font-bold text-maroon">
                {group.title}
                {group.hint && <span className="ml-2 text-xs font-normal text-ink-muted">{group.hint}</span>}
              </legend>
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                {FIELDS.filter((field) => field.group === group.key).map((field) => (
                  <div key={field.key} className={field.half ? "" : "sm:col-span-2"}>
                    <Field label={field.label} htmlFor={`branch-${field.key}`} required={field.required} hint={field.hint} error={errors[field.key]}>
                      <input
                        id={`branch-${field.key}`}
                        type="text"
                        autoFocus={field.key === "name"}
                        className="sv-input"
                        placeholder={field.placeholder}
                        value={form[field.key]}
                        onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                      />
                    </Field>
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </FormContainer>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this branch?"
        message={`"${deleteTarget?.name ?? ""}" will disappear from every page of the website.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default BranchManager;
