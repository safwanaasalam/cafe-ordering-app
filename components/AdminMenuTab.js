'use client';

import { useEffect, useRef, useState } from 'react';
import {
  isValidMenuImageUrl,
  MENU_CATEGORIES,
  MENU_IMAGE_URL_ERROR,
} from '@/lib/menuCategories';
import { compareCategories } from '@/lib/uiHelpers';

const EMPTY_FORM = {
  name: '',
  category: '',
  description: '',
  price: '',
  imageUrl: '',
};

/**
 * Admin Menu tab: lists all menu items (including disabled), supports adding,
 * editing, and enabling/disabling items without hard deletion.
 */
export default function AdminMenuTab() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [addError, setAddError] = useState('');
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [busyItemId, setBusyItemId] = useState(null);
  const [busyAction, setBusyAction] = useState(null);
  const [itemErrors, setItemErrors] = useState({});
  const inFlightItemsRef = useRef(new Set());

  useEffect(() => {
    let active = true;

    async function loadMenu() {
      try {
        const res = await fetch('/api/admin/menu', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;

        if (!res.ok) {
          setLoadError(data.error || 'Failed to load menu');
        } else {
          setItems(data.items ?? []);
        }
      } catch {
        if (active) {
          setLoadError('Network error while loading menu.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMenu();
    return () => {
      active = false;
    };
  }, []);

  async function handleAddSubmit(event) {
    event.preventDefault();
    if (adding) return;
    setAddError('');
    if (!isValidMenuImageUrl(addForm.imageUrl)) {
      setAddError(MENU_IMAGE_URL_ERROR);
      return;
    }
    setAdding(true);

    try {
      const res = await fetch('/api/admin/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: addForm.name,
          category: addForm.category,
          description: addForm.description,
          price: Number(addForm.price),
          imageUrl: addForm.imageUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAddError(data.error || 'Unable to add menu item');
        return;
      }

      setAddForm(EMPTY_FORM);
      if (data.item) {
        setItems((prev) =>
          [...prev, data.item].sort((a, b) => a.name.localeCompare(b.name))
        );
      }
    } catch {
      setAddError('Network error while adding menu item');
    } finally {
      setAdding(false);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setEditForm({
      name: item.name,
      category: item.category,
      description: item.description || '',
      price: String(item.price),
      imageUrl: item.image_url || '',
    });
    setItemErrors((prev) => ({ ...prev, [item.id]: '' }));
  }

  async function handleEditSubmit(event, itemId) {
    event.preventDefault();
    if (inFlightItemsRef.current.has(itemId)) return;
    if (!isValidMenuImageUrl(editForm.imageUrl)) {
      setItemErrors((prev) => ({
        ...prev,
        [itemId]: MENU_IMAGE_URL_ERROR,
      }));
      return;
    }
    inFlightItemsRef.current.add(itemId);
    setBusyItemId(itemId);
    setBusyAction('edit');
    setItemErrors((prev) => ({ ...prev, [itemId]: '' }));

    try {
      const res = await fetch(`/api/admin/menu/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editForm.name,
          category: editForm.category,
          description: editForm.description,
          price: Number(editForm.price),
          imageUrl: editForm.imageUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setItemErrors((prev) => ({
          ...prev,
          [itemId]: data.error || 'Unable to update item',
        }));
        return;
      }

      setEditingId(null);
      if (data.item) {
        setItems((prev) =>
          prev.map((i) => (i.id === itemId ? data.item : i))
        );
      }
    } catch {
      setItemErrors((prev) => ({
        ...prev,
        [itemId]: 'Network error while updating item',
      }));
    } finally {
      inFlightItemsRef.current.delete(itemId);
      setBusyItemId(null);
      setBusyAction(null);
    }
  }

  async function handleToggleActive(item) {
    if (inFlightItemsRef.current.has(item.id)) return;
    inFlightItemsRef.current.add(item.id);
    setBusyItemId(item.id);
    setBusyAction('toggle');
    setItemErrors((prev) => ({ ...prev, [item.id]: '' }));

    const nextActive = !item.is_active;
    const snapshot = items;
    // Optimistically flip is_active immediately
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_active: nextActive } : i))
    );

    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });

      const data = await res.json();
      if (!res.ok) {
        setItems(snapshot);
        setItemErrors((prev) => ({
          ...prev,
          [item.id]: data.error || 'Unable to update item status',
        }));
        return;
      }

      if (data.item) {
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? data.item : i))
        );
      }
    } catch {
      setItems(snapshot);
      setItemErrors((prev) => ({
        ...prev,
        [item.id]: 'Network error while updating item status',
      }));
    } finally {
      inFlightItemsRef.current.delete(item.id);
      setBusyItemId(null);
      setBusyAction(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Add item form */}
      <form
        onSubmit={handleAddSubmit}
        className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-5 shadow-[var(--shadow-card)]"
      >
        <h2 className="text-xl font-bold text-[var(--text-espresso)]">
          Add Menu Item
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="add-name"
              className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
            >
              Name
            </label>
            <input
              id="add-name"
              type="text"
              required
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              placeholder="Cappuccino"
              className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            />
          </div>

          <div>
            <label
              htmlFor="add-category"
              className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
            >
              Category
            </label>
            <select
              id="add-category"
              required
              value={addForm.category}
              onChange={(e) =>
                setAddForm({ ...addForm, category: e.target.value })
              }
              className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            >
              <option value="">Choose a category</option>
              {MENU_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="add-price"
              className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
            >
              Price (₹)
            </label>
            <input
              id="add-price"
              type="number"
              min="0"
              step="0.01"
              required
              value={addForm.price}
              onChange={(e) =>
                setAddForm({ ...addForm, price: e.target.value })
              }
              placeholder="150"
              className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            />
          </div>

          <div>
            <label
              htmlFor="add-image"
              className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
            >
              Image URL (optional)
            </label>
            <input
              id="add-image"
              type="text"
              value={addForm.imageUrl}
              onChange={(e) =>
                setAddForm({ ...addForm, imageUrl: e.target.value })
              }
              placeholder="/menu/item.jpg"
              className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="add-description"
            className="mb-1.5 block text-base font-medium text-[var(--text-espresso)]"
          >
            Description
          </label>
          <input
            id="add-description"
            type="text"
            value={addForm.description}
            onChange={(e) =>
              setAddForm({ ...addForm, description: e.target.value })
            }
            placeholder="Espresso with steamed milk foam"
            className="min-h-[48px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-4 py-2.5 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-caramel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
          />
        </div>

        {addError && (
          <p
            role="alert"
            className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            {addError}
          </p>
        )}

        <button
          type="submit"
          disabled={adding}
          className="min-h-[48px] rounded-full bg-[var(--accent-caramel)] px-7 py-2.5 text-base font-bold text-white transition hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
        >
          {adding ? 'Adding...' : 'Add Item'}
        </button>
      </form>

      {/* Menu items list */}
      {loading ? (
        <p className="text-base text-[var(--text-muted)]">
          Loading menu items...
        </p>
      ) : loadError ? (
        <p
          role="alert"
          className="rounded-[var(--radius-card)] border border-red-300 bg-red-50 p-5 text-base text-red-800"
        >
          {loadError}
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-[var(--border-warm)] bg-white p-8 text-center text-base text-[var(--text-muted)]">
          No menu items yet.
        </p>
      ) : (
        <div className="space-y-8">
          {(() => {
            const grouped = new Map();
            for (const item of items) {
              const cat = item.category || 'Other';
              if (!grouped.has(cat)) grouped.set(cat, []);
              grouped.get(cat).push(item);
            }
            const sortedCategories = [...grouped.keys()].sort(compareCategories);

            return sortedCategories.map((category) => (
              <section key={category} className="space-y-3">
                <h3 className="text-lg font-bold text-[var(--text-espresso)]">
                  {category}
                </h3>
                {(grouped.get(category) ?? []).map((item) => {
                  const isBusy = busyItemId === item.id;
                  const isEditing = editingId === item.id;
                  const errMsg = itemErrors[item.id];
                  const hasUnknownEditCategory =
                    editForm.category &&
                    !MENU_CATEGORIES.includes(editForm.category);

                  return (
                    <article
                      key={item.id}
                      className={`rounded-[var(--radius-card)] border border-[var(--border-warm)] p-5 shadow-[var(--shadow-card)] ${
                        item.is_active
                          ? 'bg-white'
                          : 'bg-[var(--bg-cream)] opacity-80'
                      }`}
                    >
                      {isEditing ? (
                        <form
                          onSubmit={(e) => handleEditSubmit(e, item.id)}
                          className="space-y-3"
                        >
                          <div className="grid gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              required
                              value={editForm.name}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  name: e.target.value,
                                })
                              }
                              aria-label="Edit item name"
                              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-3 py-2 text-base text-[var(--text-espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                            />
                            <select
                              required
                              value={editForm.category}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  category: e.target.value,
                                })
                              }
                              aria-label="Edit category"
                              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-3 py-2 text-base text-[var(--text-espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                            >
                              {hasUnknownEditCategory && (
                                <option value={editForm.category}>
                                  {editForm.category}
                                </option>
                              )}
                              {MENU_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              required
                              value={editForm.price}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  price: e.target.value,
                                })
                              }
                              aria-label="Edit price"
                              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-3 py-2 text-base text-[var(--text-espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                            />
                            <input
                              type="text"
                              value={editForm.imageUrl}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  imageUrl: e.target.value,
                                })
                              }
                              placeholder="/menu/item.jpg (optional)"
                              aria-label="Edit image URL"
                              className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-3 py-2 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                            />
                          </div>
                          <input
                            type="text"
                            value={editForm.description}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                description: e.target.value,
                              })
                            }
                            placeholder="Description"
                            aria-label="Edit description"
                            className="min-h-[44px] w-full rounded-[var(--radius-input)] border border-[var(--border-warm)] bg-white px-3 py-2 text-base text-[var(--text-espresso)] placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="submit"
                              disabled={isBusy}
                              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-caramel)] px-5 text-sm font-bold text-white hover:bg-[var(--accent-caramel-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                            >
                              {isBusy && busyAction === 'edit' ? 'Saving...' : 'Save'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setEditingId(null)}
                              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-5 text-sm font-semibold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)]"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-lg font-bold text-[var(--text-espresso)]">
                                {item.name}
                              </h4>
                              <span className="rounded-full bg-[var(--tint-sand)] px-3 py-0.5 text-sm font-medium text-[var(--text-espresso)]">
                                {item.category}
                              </span>
                              <span
                                className={`rounded-full px-3 py-0.5 text-sm font-bold ${
                                  item.is_active
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-stone-200 text-[var(--text-espresso)]'
                                }`}
                              >
                                {item.is_active ? 'Active' : 'Disabled'}
                              </span>
                            </div>
                            {item.description && (
                              <p className="mt-1 text-base text-[var(--text-muted)]">
                                {item.description}
                              </p>
                            )}
                            <p className="mt-1.5 text-base font-bold text-[var(--text-espresso)]">
                              ₹{Number(item.price).toFixed(2)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => startEdit(item)}
                              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-white px-4 text-sm font-semibold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleActive(item)}
                              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-semibold text-[var(--text-espresso)] hover:bg-[var(--tint-sand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-caramel)] disabled:opacity-50"
                            >
                              {isBusy && busyAction === 'toggle'
                                ? 'Updating...'
                                : item.is_active
                                  ? 'Disable'
                                  : 'Enable'}
                            </button>
                          </div>
                        </div>
                      )}

                      {errMsg && (
                        <p
                          role="alert"
                          className="mt-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-800"
                        >
                          {errMsg}
                        </p>
                      )}
                    </article>
                  );
                })}
              </section>
            ));
          })()}
        </div>
      )}
    </div>
  );
}
