"use client";

import { useEffect, useRef, useState } from "react";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import { useToast } from "@/components/common/Toast";
import { LoadingState } from "@/components/common/StateViews";
import { BANNER_PAGES } from "@/constants/siteBanners";
import {
  BANNER_SUBTITLE_MAX_LENGTH,
  BANNER_TITLE_MAX_LENGTH,
  isValidSubtitleLink,
  SUBTITLE_LINK_MAX_LENGTH,
} from "@/constants/bannerFields";
import { BannerText, getBanners, saveBanner, uploadBannerImage } from "@/services/siteService";
import { BannerSettings } from "@/types/siteBanner";

const sameImages = (a: string[], b: string[]) => a.length === b.length && a.every((url, i) => url === b[i]);

const EMPTY_TEXT: BannerText = { title: "", subtitle: "", subtitleLink: "" };

const trimText = (text: BannerText): BannerText => ({
  title: text.title.trim(),
  subtitle: text.subtitle.trim(),
  subtitleLink: text.subtitleLink.trim(),
});

const sameText = (a: BannerText, b: BannerText) =>
  a.title === b.title && a.subtitle === b.subtitle && a.subtitleLink === b.subtitleLink;

// Gathers the per-field maps from the API into one text record per page
const textByPage = (data: BannerSettings) => {
  const pages = new Set([...Object.keys(data.titles), ...Object.keys(data.subtitles), ...Object.keys(data.links)]);
  const result: Record<string, BannerText> = {};
  for (const page of pages) {
    result[page] = {
      title: data.titles[page] || "",
      subtitle: data.subtitles[page] || "",
      subtitleLink: data.links[page] || "",
    };
  }
  return result;
};

const inputClass = (valid: boolean) =>
  `w-full rounded-xl border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold/60 ${
    valid ? "border-gold/40" : "border-red-600"
  }`;

// Page banners first, then the Function Booking section photos, so the list reads like the website
const PAGE_GROUPS = [
  { title: "Page banners", pages: BANNER_PAGES.filter((page) => page.subtitle) },
  { title: "Function Booking section photos", pages: BANNER_PAGES.filter((page) => !page.subtitle) },
];

const SubHeading = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="mb-3">
    <h4 className="text-lg font-bold text-maroon">{title}</h4>
    {hint && <p className="text-xs text-ink-muted">{hint}</p>}
  </div>
);

const BannerManager = () => {
  const toast = useToast();
  const [saved, setSaved] = useState<Record<string, string[]>>({});
  const [drafts, setDrafts] = useState<Record<string, string[]>>({});
  const [savedText, setSavedText] = useState<Record<string, BannerText>>({});
  const [textDrafts, setTextDrafts] = useState<Record<string, BannerText>>({});
  const [loading, setLoading] = useState(true);
  const [busyPage, setBusyPage] = useState<string>("");
  const [selectedKey, setSelectedKey] = useState<string>(BANNER_PAGES[0].key);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    getBanners().then((result) => {
      if (result.success && result.data) {
        setSaved(result.data.images);
        setDrafts(result.data.images);
        const text = textByPage(result.data);
        setSavedText(text);
        setTextDrafts(text);
      } else {
        toast.error(result.error || "Could not load the banners");
      }
      setLoading(false);
    });
  }, []);

  const tell = (_page: string, n: { severity: "success" | "error"; text: string }) =>
    n.severity === "success" ? toast.success(n.text) : toast.error(n.text);
  const setDraft = (page: string, images: string[]) => setDrafts((prev) => ({ ...prev, [page]: images }));
  const setTextField = (page: string, field: keyof BannerText, value: string) =>
    setTextDrafts((prev) => ({ ...prev, [page]: { ...(prev[page] || EMPTY_TEXT), [field]: value } }));

  const isDirty = (page: string) =>
    !sameImages(drafts[page] || [], saved[page] || []) ||
    !sameText(trimText(textDrafts[page] || EMPTY_TEXT), savedText[page] || EMPTY_TEXT);

  const discard = (page: string) => {
    setDraft(page, saved[page] || []);
    setTextDrafts((prev) => ({ ...prev, [page]: savedText[page] || EMPTY_TEXT }));
  };

  const handleFiles = async (page: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    if (!file.type.startsWith("image/")) {
      tell(page, { severity: "error", text: "Please select an image file" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      tell(page, { severity: "error", text: "File size must be less than 10MB" });
      return;
    }

    setBusyPage(page);
    const result = await uploadBannerImage(file);
    setBusyPage("");

    if (result.success && result.url) {
      setDrafts((prev) => ({ ...prev, [page]: [...(prev[page] || []), result.url as string] }));
      tell(page, { severity: "success", text: "Image uploaded. Click Save changes to publish it." });
    } else {
      tell(page, { severity: "error", text: result.error || "Image upload failed" });
    }
    const input = fileInputs.current[page];
    if (input) input.value = "";
  };

  const move = (page: string, index: number, direction: -1 | 1) => {
    const images = [...(drafts[page] || [])];
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    [images[index], images[target]] = [images[target], images[index]];
    setDraft(page, images);
  };

  const persist = async (page: string, images: string[], text: BannerText, successText: string) => {
    setBusyPage(page);
    const result = await saveBanner(page, images, text);
    setBusyPage("");

    if (result.success) {
      setSaved((prev) => ({ ...prev, [page]: images }));
      setDraft(page, images);
      setSavedText((prev) => ({ ...prev, [page]: text }));
      setTextDrafts((prev) => ({ ...prev, [page]: text }));
      tell(page, { severity: "success", text: successText });
    } else {
      tell(page, { severity: "error", text: result.error || "Failed to save banner" });
    }
  };

  if (loading) {
    return <LoadingState label="Loading banners..." />;
  }

  const page = BANNER_PAGES.find((p) => p.key === selectedKey) || BANNER_PAGES[0];
  const draft = drafts[page.key] || [];
  const current = saved[page.key] || [];
  const textDraft = textDrafts[page.key] || EMPTY_TEXT;
  const text = trimText(textDraft);
  const currentText = savedText[page.key] || EMPTY_TEXT;
  const linkValid = isValidSubtitleLink(text.subtitleLink);
  const imagesDirty = !sameImages(draft, current);
  const dirty = isDirty(page.key);
  const busy = busyPage === page.key;
  const unsavedCount = BANNER_PAGES.filter((p) => isDirty(p.key)).length;

  const addImageButton = (
    <button
      type="button"
      disabled={busy}
      onClick={() => fileInputs.current[page.key]?.click()}
      className="flex min-h-36 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gold/50 bg-white/60 p-4 text-maroon font-semibold hover:border-saffron hover:bg-cream transition disabled:opacity-50"
    >
      <AddPhotoAlternateOutlinedIcon />
      {busy ? "Working..." : "Add image"}
      <span className="text-xs font-normal text-ink-muted">JPG or PNG, up to 10MB</span>
    </button>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_1fr] lg:items-start">
      {/* Page picker: a dropdown on small screens, a grouped list beside the editor on large ones */}
      <div className="lg:hidden">
        <label htmlFor="banner-page" className="block text-sm font-semibold text-maroon mb-1">
          Page to edit
        </label>
        <select
          id="banner-page"
          value={page.key}
          onChange={(e) => setSelectedKey(e.target.value)}
          className="sv-input"
        >
          {PAGE_GROUPS.map((group) => (
            <optgroup key={group.title} label={group.title}>
              {group.pages.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                  {isDirty(p.key) ? " • unsaved" : ""}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <nav aria-label="Banner pages" className="sv-panel hidden p-3 lg:block lg:sticky lg:top-6">
        {PAGE_GROUPS.map((group) => (
          <div key={group.title} className="mb-3 last:mb-0">
            <p className="px-2 pt-1 pb-2 text-xs font-semibold uppercase tracking-wider text-saffron-deep">{group.title}</p>
            <ul className="grid gap-0.5">
              {group.pages.map((p) => {
                const selected = p.key === page.key;
                const custom = (saved[p.key] || []).length > 0;
                return (
                  <li key={p.key}>
                    <button
                      type="button"
                      onClick={() => setSelectedKey(p.key)}
                      aria-current={selected ? "page" : undefined}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${
                        selected ? "bg-cream font-semibold text-maroon" : "text-ink hover:bg-cream/60"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${custom ? "bg-green-600" : "bg-gold/50"}`}
                        title={custom ? "Custom image live" : "Using website default"}
                      />
                      <span className="flex-1 truncate">{p.label.replace("Function Booking – ", "")}</span>
                      {isDirty(p.key) && (
                        <span className="rounded-full bg-saffron/15 px-1.5 text-[11px] font-semibold text-saffron-deep">Unsaved</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <p className="mt-2 border-t border-gold/30 px-2 pt-2 text-xs text-ink-muted">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-600" /> custom image
          <span className="ml-3 mr-1 inline-block h-2 w-2 rounded-full bg-gold/50" /> website default
        </p>
      </nav>

      <section className="sv-panel overflow-hidden" aria-labelledby="banner-editor-title">
        <div className="flex flex-col gap-3 border-b border-gold/30 p-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 id="banner-editor-title" className="text-2xl font-bold text-maroon">{page.label}</h3>
            <p className="text-sm text-ink-muted">{page.hint}</p>
          </div>
          <span
            className={`self-start whitespace-nowrap text-xs font-semibold px-3 py-1 rounded-full ${
              current.length > 0 ? "bg-green-100 text-green-800" : "bg-cream text-amber-800"
            }`}
          >
            {current.length > 0 ? `${current.length} custom image${current.length > 1 ? "s" : ""} live` : "Using website default"}
          </span>
        </div>

        <div className="grid gap-8 p-5">
          <div>
            <SubHeading
              title="Images"
              hint={page.key === "home" ? "Use the arrows to set the order they rotate in." : undefined}
            />
            <input
              ref={(el) => { fileInputs.current[page.key] = el; }}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(page.key, e.target.files)}
            />
            {draft.length === 0 && (
              <p className="text-sm text-ink-muted mb-3">
                No custom image. The website shows its built-in banner for this page.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {draft.map((url, index) => (
                <div key={`${url}-${index}`} className="rounded-xl overflow-hidden border border-gold/40 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`${page.label} banner ${index + 1}`} className="w-full h-36 object-cover" />
                  <div className="flex items-center justify-between p-2 text-sm">
                    <span className="text-ink-muted">#{index + 1}</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        aria-label="Move earlier"
                        disabled={index === 0}
                        onClick={() => move(page.key, index, -1)}
                        className="px-2 py-1 rounded-lg border border-gold/40 disabled:opacity-30 hover:bg-cream"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label="Move later"
                        disabled={index === draft.length - 1}
                        onClick={() => move(page.key, index, 1)}
                        className="px-2 py-1 rounded-lg border border-gold/40 disabled:opacity-30 hover:bg-cream"
                      >
                        →
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraft(page.key, draft.filter((_, i) => i !== index))}
                        className="px-2 py-1 rounded-lg bg-red-700 text-white hover:bg-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {addImageButton}
            </div>
          </div>

          {page.subtitle && (
            <div className="border-t border-gold/30 pt-6">
              <SubHeading title="Banner text" hint="Leave a field empty to keep the website's built-in text." />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label htmlFor={`title-${page.key}`} className="block text-sm font-semibold text-maroon mb-1">
                    Title
                  </label>
                  <input
                    id={`title-${page.key}`}
                    type="text"
                    maxLength={BANNER_TITLE_MAX_LENGTH}
                    value={textDraft.title}
                    onChange={(e) => setTextField(page.key, "title", e.target.value)}
                    placeholder="Leave empty to use the website's built-in title"
                    className={inputClass(true)}
                  />
                </div>

                <div>
                  <label htmlFor={`subtitle-${page.key}`} className="block text-sm font-semibold text-maroon mb-1">
                    Subtitle button text
                  </label>
                  <input
                    id={`subtitle-${page.key}`}
                    type="text"
                    maxLength={BANNER_SUBTITLE_MAX_LENGTH}
                    value={textDraft.subtitle}
                    onChange={(e) => setTextField(page.key, "subtitle", e.target.value)}
                    placeholder="Leave empty to use the website's built-in subtitle"
                    className={inputClass(true)}
                  />
                </div>

                <div>
                  <label htmlFor={`subtitle-link-${page.key}`} className="block text-sm font-semibold text-maroon mb-1">
                    Subtitle button link
                  </label>
                  <input
                    id={`subtitle-link-${page.key}`}
                    type="text"
                    inputMode="url"
                    maxLength={SUBTITLE_LINK_MAX_LENGTH}
                    value={textDraft.subtitleLink}
                    onChange={(e) => setTextField(page.key, "subtitleLink", e.target.value)}
                    placeholder="/food-menu or https://..."
                    aria-invalid={!linkValid}
                    className={inputClass(linkValid)}
                  />
                </div>
                <p className={`md:col-span-2 -mt-2 text-xs ${linkValid ? "text-ink-muted" : "text-red-700"}`}>
                  {linkValid
                    ? "The subtitle button opens this page. Use a website path like /food-menu or a full URL. Leave the link empty to hide the subtitle."
                    : "Use a website path starting with / (like /food-menu) or a full URL starting with https://"}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gold/30 bg-parchment/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {current.length > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => persist(page.key, [], currentText, "Restored the website's default banner image.")}
                className="py-2 text-sm text-ink-muted hover:text-red-700 disabled:opacity-50"
              >
                Restore default image
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            {dirty && <span className="text-sm font-medium text-saffron-deep">You have unsaved changes</span>}
            <button
              type="button"
              disabled={busy || !dirty}
              onClick={() => discard(page.key)}
              className="rounded-xl border border-gold/60 px-4 py-2 font-semibold text-ink transition hover:bg-cream disabled:opacity-40 disabled:pointer-events-none"
            >
              Discard
            </button>
            <button
              type="button"
              disabled={busy || !dirty || !linkValid}
              onClick={() =>
                persist(
                  page.key,
                  draft,
                  text,
                  imagesDirty && !draft.length ? "Restored the website's default banner." : "Banner published to the website."
                )
              }
              className="sv-btn-primary px-5 py-2 disabled:opacity-40 disabled:pointer-events-none"
            >
              Save changes
            </button>
          </div>
        </div>
      </section>

      {unsavedCount > 1 && (
        <p className="text-sm text-saffron-deep lg:col-start-2">
          {unsavedCount} pages have unsaved changes. Each page is saved on its own.
        </p>
      )}
    </div>
  );
};

export default BannerManager;
