'use client';

import { useEffect, useState } from 'react';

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
  const [itemErrors, setItemErrors] = useState({});

  async function refreshMenu() {
    const res = await fetch('/api/admin/menu', { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to load menu');
    }
    setItems(data.items ?? []);
  }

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
    setAddError('');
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
      await refreshMenu();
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
    setBusyItemId(itemId);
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
      await refreshMenu();
    } catch {
      setItemErrors((prev) => ({
        ...prev,
        [itemId]: 'Network error while updating item',
      }));
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleToggleActive(item) {
    setBusyItemId(item.id);
    setItemErrors((prev) => ({ ...prev, [item.id]: '' }));

    try {
      const res = await fetch(`/api/admin/menu/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !item.is_active }),
      });

      const data = await res.json();
      if (!res.ok) {
        setItemErrors((prev) => ({
          ...prev,
          [item.id]: data.error || 'Unable to update item status',
        }));
        return;
      }

      await refreshMenu();
    } catch {
      setItemErrors((prev) => ({
        ...prev,
        [item.id]: 'Network error while updating item status',
      }));
    } finally {
      setBusyItemId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Add item form */}
      <form
        onSubmit={handleAddSubmit}
        className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
      >
        <h2 className="text-base font-semibold text-stone-900">
          Add Menu Item
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="add-name"
              className="mb-1 block text-xs font-medium text-stone-700"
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
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="add-category"
              className="mb-1 block text-xs font-medium text-stone-700"
            >
              Category
            </label>
            <input
              id="add-category"
              type="text"
              required
              value={addForm.category}
              onChange={(e) =>
                setAddForm({ ...addForm, category: e.target.value })
              }
              placeholder="Coffee"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="add-price"
              className="mb-1 block text-xs font-medium text-stone-700"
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
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="add-image"
              className="mb-1 block text-xs font-medium text-stone-700"
            >
              Image URL (optional)
            </label>
            <input
              id="add-image"
              type="url"
              value={addForm.imageUrl}
              onChange={(e) =>
                setAddForm({ ...addForm, imageUrl: e.target.value })
              }
              placeholder="https://..."
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="add-description"
            className="mb-1 block text-xs font-medium text-stone-700"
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
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-500 focus:border-stone-600 focus:outline-none"
          />
        </div>

        {addError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {addError}
          </p>
        )}

        <button
          type="submit"
          disabled={adding}
          className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
        >
          {adding ? 'Adding...' : 'Add Item'}
        </button>
      </form>

      {/* Menu items list */}
      {loading ? (
        <p className="text-sm text-stone-600">Loading menu items...</p>
      ) : loadError ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {loadError}
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-600">
          No menu items yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isBusy = busyItemId === item.id;
            const isEditing = editingId === item.id;
            const errMsg = itemErrors[item.id];

            return (
              <article
                key={item.id}
                className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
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
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        aria-label="Edit item name"
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900"
                      />
                      <input
                        type="text"
                        required
                        value={editForm.category}
                        onChange={(e) =>
                          setEditForm({ ...editForm, category: e.target.value })
                        }
                        aria-label="Edit category"
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={editForm.price}
                        onChange={(e) =>
                          setEditForm({ ...editForm, price: e.target.value })
                        }
                        aria-label="Edit price"
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900"
                      />
                      <input
                        type="url"
                        value={editForm.imageUrl}
                        onChange={(e) =>
                          setEditForm({ ...editForm, imageUrl: e.target.value })
                        }
                        placeholder="Image URL (optional)"
                        aria-label="Edit image URL"
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900 placeholder:text-stone-500"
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
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900 placeholder:text-stone-500"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isBusy}
                        className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-stone-900">
                          {item.name}
                        </h3>
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-700">
                          {item.category}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            item.is_active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-200 text-stone-700'
                          }`}
                        >
                          {item.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                      {item.description && (
                        <p className="mt-1 text-sm text-stone-600">
                          {item.description}
                        </p>
                      )}
                      <p className="mt-1 text-sm font-semibold text-stone-900">
                        ₹{Number(item.price).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEdit(item)}
                        className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(item)}
                        className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-50"
                      >
                        {item.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </div>
                )}

                {errMsg && (
                  <p
                    role="alert"
                    className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700"
                  >
                    {errMsg}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
