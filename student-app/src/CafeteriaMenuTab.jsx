import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Coffee, Search, Plus, Ellipsis, Pencil, Trash2, Settings, UtensilsCrossed, X } from 'lucide-react';
import './CafeteriaMenu.css';

export default function CafeteriaMenuTab({ adminToken = '', isAdmin = false, isSuperAdmin = false }) {
  const canManage = isAdmin || isSuperAdmin;
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState(null);
  const [menuItemId, setMenuItemId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    category_id: '',
    price: '',
    is_available: true,
  });

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [categoryResponse, itemResponse] = await Promise.all([
        fetch('/api/cafeteria/categories'),
        fetch('/api/cafeteria/items'),
      ]);
      const categoryResult = await categoryResponse.json();
      const itemResult = await itemResponse.json();
      if (!categoryResponse.ok) throw new Error(categoryResult.error || 'Could not load cafeteria categories.');
      if (!itemResponse.ok) throw new Error(itemResult.error || 'Could not load cafeteria menu.');
      setCategories(Array.isArray(categoryResult.categories) ? categoryResult.categories : []);
      setItems(Array.isArray(itemResult.items) ? itemResult.items : []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMenu(); }, [loadMenu]);

  useEffect(() => {
    if (!itemModalOpen && !categoryModalOpen && !deleteTarget && !deleteCategoryTarget) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setItemModalOpen(false);
        setCategoryModalOpen(false);
        setDeleteTarget(null);
        setDeleteCategoryTarget(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [itemModalOpen, categoryModalOpen, deleteTarget, deleteCategoryTarget]);

  const openCreate = () => {
    setEditingItem(null);
    setImageFile(null);
    setFieldErrors({});
    setFormError('');
    setForm({
      name: '',
      description: '',
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      price: '',
      is_available: true,
    });
    setItemModalOpen(true);
  };

  const openEdit = (item) => {
    setMenuItemId(null);
    setEditingItem(item);
    setImageFile(null);
    setFieldErrors({});
    setFormError('');
    setForm({
      name: item.name || '',
      description: item.description || '',
      category_id: String(item.category_id || ''),
      price: String(item.price || '0'),
      is_available: Boolean(item.is_available),
    });
    setItemModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Item name is required.';
    if (!form.category_id) errors.category_id = 'Category is required.';
    if (!/^\d+(?:\.\d{1,3})?$/.test(String(form.price).trim())) {
      errors.price = 'Price must be a non-negative number with up to 3 decimal places.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveItem = async () => {
    if (!canManage || !adminToken) {
      setFormError('Administrator session is missing. Sign in again.');
      return;
    }
    if (!validateForm()) return;
    setFormError('');
    try {
      const body = new FormData();
      body.append('name', form.name.trim());
      body.append('description', form.description.trim());
      body.append('category_id', form.category_id);
      body.append('price', String(form.price).trim());
      body.append('is_available', form.is_available ? '1' : '0');
      if (imageFile) body.append('image', imageFile);
      const response = await fetch(editingItem ? `/api/admin/cafeteria/items/${editingItem.id}` : '/api/admin/cafeteria/items', {
        method: editingItem ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        throw new Error(result.error || 'Could not save the cafeteria item.');
      }
      setItemModalOpen(false);
      setEditingItem(null);
      setImageFile(null);
      await loadMenu();
    } catch (saveError) {
      setFormError(saveError.message);
    }
  };

  const updateAvailability = async (item, isAvailable) => {
    if (!canManage || !adminToken) return;
    setMenuItemId(null);
    try {
      const response = await fetch(`/api/admin/cafeteria/items/${item.id}/availability`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_available: isAvailable }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not update availability.');
      await loadMenu();
    } catch (availabilityError) {
      setError(availabilityError.message);
    }
  };

  const deleteItem = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`/api/admin/cafeteria/items/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Could not delete the cafeteria item.');
      }
      setDeleteTarget(null);
      await loadMenu();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const saveCategory = async () => {
    const name = categoryName.trim();
    if (!name) {
      setCategoryError('Category name is required.');
      return;
    }
    try {
      const response = await fetch('/api/admin/cafeteria/categories', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not add the category.');
      setCategoryName('');
      setCategoryError('');
      await loadMenu();
    } catch (saveError) {
      setCategoryError(saveError.message);
    }
  };

  const deleteCategory = async () => {
    if (!deleteCategoryTarget) return;
    try {
      const response = await fetch(`/api/admin/cafeteria/categories/${deleteCategoryTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not delete the category.');
      setDeleteCategoryTarget(null);
      await loadMenu();
    } catch (deleteError) {
      setCategoryError(deleteError.message);
    }
  };

  const filteredItems = useMemo(() => items.filter((item) => {
    if (category !== 'All' && item.category_name !== category) return false;
    const haystack = `${item.name} ${item.description || ''} ${item.category_name || ''}`.toLowerCase();
    return !query.trim() || haystack.includes(query.trim().toLowerCase());
  }), [items, category, query]);

  return (
    <div className="cafeteria-page">
      <section className="cafeteria-hero">
        <div>
          <span>GJU CAMPUS DINING</span>
          <h1>Cafeteria Menu</h1>
          <p>Browse today's available food and drinks.</p>
        </div>
        {canManage ? (
          <div className="cafeteria-hero-actions">
            <button type="button" className="cafeteria-category-button" onClick={() => { setCategoryError(''); setCategoryModalOpen(true); }}><Settings size={17} /> Manage Categories</button>
            <button type="button" className="cafeteria-add-button" onClick={openCreate}><Plus size={18} /> Add Item</button>
          </div>
        ) : <UtensilsCrossed size={58} />}
      </section>

      <div className="cafeteria-toolbar">
        <label className="cafeteria-search">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search food or drink" />
        </label>
      </div>

      <div className="cafeteria-categories">
        {['All', ...categories.map((item) => item.name)].map((item) => (
          <button key={item} type="button" className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>

      {loading ? (
        <div className="cafeteria-state">Loading cafeteria menu…</div>
      ) : error ? (
        <div className="cafeteria-state error" role="alert">{error}</div>
      ) : filteredItems.length === 0 ? (
        <div className="cafeteria-state">
          <Coffee size={32} />
          <strong>No menu items found</strong>
          <span>Try another category or search.</span>
        </div>
      ) : (
        <div className="cafeteria-grid">
          {filteredItems.map((item) => (
            <article className="cafeteria-card" key={item.id}>
              <div className="cafeteria-image">
                {item.image_url
                  ? <img src={item.image_url} alt={item.name} />
                  : <div className="cafeteria-image-fallback"><UtensilsCrossed size={34} /></div>}
                <span className={`cafeteria-availability ${item.is_available ? 'available' : 'sold-out'}`}>
                  {item.is_available ? 'Available' : 'Sold Out'}
                </span>
                {canManage && (
                  <div className="cafeteria-item-menu">
                    <button type="button" aria-label="Item management options" onClick={() => setMenuItemId((current) => current === item.id ? null : item.id)}>
                      <Ellipsis size={20} />
                    </button>
                    {menuItemId === item.id && (
                      <div className="cafeteria-item-menu-popover">
                        <button type="button" onClick={() => openEdit(item)}><Pencil size={15} /> Edit Item</button>
                        <button type="button" onClick={() => updateAvailability(item, false)}>Mark as Sold Out</button>
                        <button type="button" onClick={() => updateAvailability(item, true)}>Mark as Available</button>
                        <button type="button" className="danger" onClick={() => { setMenuItemId(null); setDeleteTarget(item); }}><Trash2 size={15} /> Delete Item</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="cafeteria-card-copy">
                <span className="cafeteria-category">{item.category_name}</span>
                <h2>{item.name}</h2>
                {item.description && <p>{item.description}</p>}
                <div className="cafeteria-card-footer">
                  <strong>{Number(item.price).toFixed(3)} JOD</strong>
                  <small>Updated {item.updated_at ? new Date(item.updated_at).toLocaleDateString() : 'recently'}</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {itemModalOpen && createPortal(
        <div className="cafeteria-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setItemModalOpen(false); }}>
          <article className="cafeteria-modal" role="dialog" aria-modal="true" aria-labelledby="cafeteria-item-title">
            <button type="button" className="cafeteria-modal-close" onClick={() => setItemModalOpen(false)} aria-label="Close"><X size={20} /></button>
            <div className="cafeteria-modal-heading">
              <span>CAFETERIA MENU</span>
              <h2 id="cafeteria-item-title">{editingItem ? 'Edit Item' : 'Add Item'}</h2>
            </div>
            {formError && <p className="cafeteria-form-error" role="alert">{formError}</p>}
            <div className="cafeteria-form">
              <label>Item name
                <input className={fieldErrors.name ? 'invalid' : ''} value={form.name} onChange={(event) => { setForm({ ...form, name: event.target.value }); setFieldErrors((current) => ({ ...current, name: '' })); }} />
                {fieldErrors.name && <small>{fieldErrors.name}</small>}
              </label>
              <label>Category
                <select className={fieldErrors.category_id ? 'invalid' : ''} value={form.category_id} onChange={(event) => { setForm({ ...form, category_id: event.target.value }); setFieldErrors((current) => ({ ...current, category_id: '' })); }}>
                  <option value="">Select category</option>
                  {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                {fieldErrors.category_id && <small>{fieldErrors.category_id}</small>}
              </label>
              <label>Price in JOD
                <input className={fieldErrors.price ? 'invalid' : ''} type="number" min="0" step="0.001" value={form.price} onChange={(event) => { setForm({ ...form, price: event.target.value }); setFieldErrors((current) => ({ ...current, price: '' })); }} />
                {fieldErrors.price && <small>{fieldErrors.price}</small>}
              </label>
              <label>Availability
                <select value={form.is_available ? '1' : '0'} onChange={(event) => setForm({ ...form, is_available: event.target.value === '1' })}>
                  <option value="1">Available</option>
                  <option value="0">Sold Out</option>
                </select>
              </label>
              <label>Food image
                <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] || null)} />
              </label>
              <label className="cafeteria-description">Description
                <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </label>
            </div>
            <div className="cafeteria-modal-actions">
              <button type="button" onClick={() => setItemModalOpen(false)}>Cancel</button>
              <button type="button" className="primary" onClick={saveItem}>{editingItem ? 'Save Changes' : 'Add Item'}</button>
            </div>
          </article>
        </div>,
        document.body,
      )}

      {categoryModalOpen && createPortal(
        <div className="cafeteria-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCategoryModalOpen(false); }}>
          <article className="cafeteria-modal cafeteria-category-modal" role="dialog" aria-modal="true" aria-labelledby="cafeteria-category-title">
            <button type="button" className="cafeteria-modal-close" onClick={() => setCategoryModalOpen(false)} aria-label="Close"><X size={20} /></button>
            <div className="cafeteria-modal-heading">
              <span>CAFETERIA MENU</span>
              <h2 id="cafeteria-category-title">Manage Categories</h2>
            </div>
            <div className="cafeteria-category-list">
              {categories.map((item) => (
                <div key={item.id}>
                  <span>{item.name}</span>
                  <button type="button" onClick={() => setDeleteCategoryTarget(item)} aria-label={`Delete ${item.name}`}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            <div className="cafeteria-category-add">
              <input value={categoryName} onChange={(event) => { setCategoryName(event.target.value); setCategoryError(''); }} placeholder="New category name" />
              <button type="button" onClick={saveCategory}>Add</button>
            </div>
            {categoryError && <p className="cafeteria-form-error" role="alert">{categoryError}</p>}
          </article>
        </div>,
        document.body,
      )}

      {deleteTarget && createPortal(
        <div className="cafeteria-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null); }}>
          <article className="cafeteria-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-cafeteria-item-title">
            <button type="button" className="cafeteria-modal-close" onClick={() => setDeleteTarget(null)} aria-label="Close"><X size={20} /></button>
            <h2 id="delete-cafeteria-item-title">Delete menu item?</h2>
            <p>Delete <strong>{deleteTarget.name}</strong> permanently?</p>
            <div className="cafeteria-confirm-actions">
              <button type="button" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" className="danger" onClick={deleteItem}>Delete Item</button>
            </div>
          </article>
        </div>,
        document.body,
      )}

      {deleteCategoryTarget && createPortal(
        <div className="cafeteria-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteCategoryTarget(null); }}>
          <article className="cafeteria-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-cafeteria-category-title">
            <button type="button" className="cafeteria-modal-close" onClick={() => setDeleteCategoryTarget(null)} aria-label="Close"><X size={20} /></button>
            <h2 id="delete-cafeteria-category-title">Delete category?</h2>
            <p>Delete <strong>{deleteCategoryTarget.name}</strong>?</p>
            <div className="cafeteria-confirm-actions">
              <button type="button" onClick={() => setDeleteCategoryTarget(null)}>Cancel</button>
              <button type="button" className="danger" onClick={deleteCategory}>Delete Category</button>
            </div>
          </article>
        </div>,
        document.body,
      )}
    </div>
  );
}
