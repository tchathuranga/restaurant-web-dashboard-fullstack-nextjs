"use client"

import { useCallback, useEffect, useMemo, useState } from "react";
import SectionHeader from "@/components/common/SectionHeader";
import Categories from "@/components/menu/Categories";
import SearchBar from "@/components/common/SearchBar";
import ContainerBox from "@/components/common/ContainerBox";
import ItemContainer from "@/components/menu/ItemContainer";
import ItemFormDialog from "@/components/menu/ItemFormDialog";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import PageShell from "@/components/common/PageShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/StateViews";
import { useToast } from "@/components/common/Toast";
import { getAllItems, deleteItem } from "@/services/itemService";
import CategoryManagerDialog from "@/components/menu/CategoryManagerDialog";
import MenuStats from "@/components/menu/MenuStats";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import { getCategories } from "@/services/categoryService";
import { ICategory } from "@/types/category";
import { IItem, ItemData } from "@/types/item";

export default function Home() {
  const toast = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [itemsData, setItemsData] = useState<ItemData[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [categoriesOpen, setCategoriesOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<IItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IItem | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const loadItems = useCallback(async () => {
    const [categoryResult, result] = await Promise.all([getCategories(), getAllItems()]);
    if (categoryResult.success) setCategories(categoryResult.data || []);
    if (result.success) {
      setItemsData(result.data || []);
      setError("");
    } else {
      setError(result.error || "Could not load the menu");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { All: 0 };
    for (const group of itemsData) {
      result[group.Category] = group.data.length;
      result.All += group.data.length;
    }
    return result;
  }, [itemsData]);

  const visibleGroups = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    // Every category is listed in menu order, including those without dishes yet; dishes in a
    // category that isn't on the menu go last
    const groups: ItemData[] = [
      ...categories.map(
        ({ name }) => itemsData.find((group) => group.Category === name) ?? { Category: name, data: [] },
      ),
      ...itemsData.filter((group) => !categories.some(({ name }) => name === group.Category)),
    ];
    return groups
      .filter((group) => selectedCategory === "All" || group.Category === selectedCategory)
      .map((group) => ({
        ...group,
        data: group.data.filter((item) => typeof item.title === "string" && item.title.toLowerCase().includes(term)),
      }))
      .filter((group) => !term || group.data.length > 0);
  }, [itemsData, categories, selectedCategory, searchTerm]);

  // Subcategories follow the order set in the category manager; any stray names go last.
  // Those without dishes are listed too, except in search results.
  const listSubcategories = (category: string, names: string[]) => {
    const preferred = (categories.find((c) => c.name === category)?.subcategories || []).map((s) => s.name);
    return [
      ...preferred.filter((name) => !searchTerm.trim() || names.includes(name)),
      ...names.filter((name) => !preferred.includes(name)).sort(),
    ];
  };

  const openAdd = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const openEdit = (item: IItem) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    const result = await deleteItem(deleteTarget._id);
    setDeleting(false);

    if (result.success) {
      toast.success(`"${deleteTarget.title}" deleted`);
      setDeleteTarget(null);
      await loadItems();
    } else {
      toast.error(result.error || "Could not delete the item. Please try again");
    }
  };

  return (
    <PageShell>
      <SectionHeader
        title="Menu Management"
        buttonLabel="Add item"
        onButtonClick={openAdd}
      />

      {!loading && !error && <MenuStats dishCount={counts.All} categories={categories} />}

      <div className="sv-panel mb-6 p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            placeholder="Search dishes by name"
            className="sm:flex-1"
          />
          <button
            type="button"
            onClick={() => setCategoriesOpen(true)}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-maroon/70 px-4 py-2.5 text-sm font-semibold text-maroon transition hover:bg-maroon hover:text-ivory"
          >
            <TuneRoundedIcon fontSize="small" />
            Manage categories
          </button>
        </div>

        <Categories
          categories={categories}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
          counts={counts}
        />
      </div>

      <ContainerBox>
        {loading ? (
          <LoadingState label="Loading the menu..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => { setLoading(true); loadItems(); }} />
        ) : visibleGroups.length === 0 ? (
          searchTerm ? (
            <EmptyState title="No dishes match your search" hint={`Nothing found for "${searchTerm}". Check the spelling or clear the search.`} actionLabel="Clear search" onAction={() => setSearchTerm("")} />
          ) : (
            <EmptyState title="No dishes here yet" hint="Add the first dish to this category." actionLabel="Add item" onAction={openAdd} />
          )
        ) : (
          visibleGroups.map((group) => (
            <div key={group.Category}>
              <div className="mb-4 flex items-center gap-3 px-1">
                <h2 className="text-2xl font-bold text-maroon">{group.Category}</h2>
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-ink-muted">{group.data.length}</span>
                <span className="h-px flex-1 bg-gradient-to-r from-gold/50 to-transparent" />
              </div>

              {listSubcategories(
                group.Category,
                Array.from(new Set(group.data.map((item) => item.subcategory || group.Category))),
              ).map((subcategory) => {
                const dishes = group.data.filter((item) => (item.subcategory || group.Category) === subcategory);
                return (
                  <div key={subcategory}>
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-700 pb-3 px-1">
                      {subcategory}
                    </p>
                    {dishes.length === 0 ? (
                      <p className="mb-8 rounded-xl border border-dashed border-gold/50 px-4 py-3 text-sm text-ink-muted">
                        <span className="font-semibold">Unavailable.</span> No dishes here yet.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 pb-8">
                        {dishes.map((item) => (
                          <ItemContainer
                            key={item._id}
                            image={item.image}
                            title={item.title}
                            price={item.price}
                            onDelete={() => setDeleteTarget(item)}
                            onUpdate={() => openEdit(item)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </ContainerBox>

      <ItemFormDialog
        open={formOpen}
        item={editingItem}
        categories={categories}
        defaultCategory={selectedCategory === "All" ? undefined : selectedCategory}
        onClose={() => setFormOpen(false)}
        onSaved={loadItems}
      />

      <CategoryManagerDialog
        open={categoriesOpen}
        categories={categories}
        onClose={() => setCategoriesOpen(false)}
        onChanged={async () => {
          // A deleted or renamed category may be the one currently filtered on
          setSelectedCategory("All");
          await loadItems();
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this dish?"
        message={`"${deleteTarget?.title ?? ""}" will be removed from the website menu. This can't be undone.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageShell>
  );
}
