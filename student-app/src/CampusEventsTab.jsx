import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, MapPin, Search, Bookmark, Clock3, Users, ExternalLink, X, Grid2X2, Ellipsis, Pencil, Trash2, Plus } from 'lucide-react';
import './CampusEvents.css';

const CATEGORIES = ['All', 'Academic', 'Workshops', 'Career', 'Sports', 'Social', 'Cultural', 'Other'];

const formatDate = (value) => {
  if (!value) return 'Date unavailable';
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};

const getAmmanToday = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Amman',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const normalizeRegistrationUrl = (value) => {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

export default function CampusEventsTab({ userToken, adminToken = '', isAdmin = false, isSuperAdmin = false }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [view, setView] = useState('grid');
  const [section, setSection] = useState('upcoming');
  const [selected, setSelected] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [managedEvents, setManagedEvents] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [menuEventId, setMenuEventId] = useState(null);
  const [deleteEventTarget, setDeleteEventTarget] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [managementSection, setManagementSection] = useState('my');
  const [coverFile, setCoverFile] = useState(null);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Academic',
    event_date: '',
    start_time: '',
    end_time: '',
    location: '',
    organizer: '',
    registration_url: '',
    featured: false,
  });

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const headers = userToken ? { Authorization: `Bearer ${userToken}` } : {};
      const response = await fetch('/api/events', { headers });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load campus events.');
      setEvents(Array.isArray(result.events) ? result.events : []);
      setSavedIds(new Set((result.events || []).filter((event) => event.saved).map((event) => event.id)));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [userToken]);

  useEffect(() => { loadEvents(); }, [loadEvents]);

  const loadManagedEvents = useCallback(async () => {
    if (!(isAdmin || isSuperAdmin)) return;
    if (!adminToken) {
      setError('Administrator session is missing. Sign in again to manage campus events.');
      setLoading(false);
      return;
    }
    try {
      const response = await fetch('/api/admin/events', { headers: { Authorization: `Bearer ${adminToken}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load managed events.');
      setManagedEvents(Array.isArray(result.events) ? result.events : []);
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [adminToken, isAdmin, isSuperAdmin]);

  useEffect(() => { loadManagedEvents(); }, [loadManagedEvents]);

  useEffect(() => {
    if (!selected && !createOpen && !deleteEventTarget) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSelected(null);
        setCreateOpen(false);
        setDeleteEventTarget(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selected, createOpen, deleteEventTarget]);

  const toggleSaved = async (eventId) => {
    if (isAdmin || isSuperAdmin) return;
    const wasSaved = savedIds.has(eventId);
    try {
      const response = await fetch(wasSaved ? `/api/events/${eventId}/save` : `/api/events/${eventId}/save`, {
        method: wasSaved ? 'DELETE' : 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Could not update saved events.');
      }
      setSavedIds((current) => {
        const next = new Set(current);
        if (wasSaved) next.delete(eventId); else next.add(eventId);
        return next;
      });
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const openCreate = () => {
    setEditingEvent(null);
    setCoverFile(null);
    setFormError('');
    setFieldErrors({});
    setForm({
      title: '',
      description: '',
      category: 'Academic',
      event_date: '',
      start_time: '',
      end_time: '',
      location: '',
      organizer: '',
      registration_url: '',
      featured: false,
    });
    setCreateOpen(true);
  };

  const openEdit = (event) => {
    setMenuEventId(null);
    setEditingEvent(event);
    setCoverFile(null);
    setFormError('');
    setFieldErrors({});
    setForm({
      title: event.title || '',
      description: event.description || '',
      category: event.category || 'Academic',
      event_date: event.event_date || '',
      start_time: event.start_time || '',
      end_time: event.end_time || '',
      location: event.location || '',
      organizer: event.organizer || '',
      registration_url: event.registration_url || '',
      featured: Boolean(event.featured),
    });
    setCreateOpen(true);
  };

  const validateEventForm = () => {
    const errors = {};
    if (!form.title.trim()) errors.title = 'Event title is required.';
    if (!form.event_date) {
      errors.event_date = 'Event date is required.';
    } else if (form.event_date < getAmmanToday()) {
      const isHistoricalUnchanged = Boolean(
        editingEvent
        && String(editingEvent.event_date || '').slice(0, 10) === form.event_date
      );
      if (!isHistoricalUnchanged) errors.event_date = 'Event date cannot be in the past.';
    }
    if (form.start_time && form.end_time && form.end_time <= form.start_time) {
      errors.end_time = 'End time must be after start time.';
    }
    if (form.registration_url.trim()) {
      try {
        const normalized = normalizeRegistrationUrl(form.registration_url);
        const url = new URL(normalized);
        if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
          errors.registration_url = 'Registration URL must be a valid HTTP or HTTPS link.';
        }
      } catch {
        errors.registration_url = 'Registration URL must be a valid HTTP or HTTPS link.';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveManagedEvent = async (status) => {
    if (!adminToken) return;
    if (!validateEventForm()) {
      setFormError('');
      return;
    }
    setFormError('');
    try {
      const payload = {
        ...form,
        registration_url: normalizeRegistrationUrl(form.registration_url) || null,
        status,
      };
      let body;
      let headers = { Authorization: `Bearer ${adminToken}` };
      if (coverFile) {
        body = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          body.append(key, value === true ? '1' : value === false ? '0' : value ?? '');
        });
        body.append('cover', coverFile);
      } else {
        headers = { ...headers, 'Content-Type': 'application/json' };
        body = JSON.stringify(payload);
      }
      const response = await fetch(editingEvent ? `/api/admin/events/${editingEvent.id}` : '/api/admin/events', {
        method: editingEvent ? 'PUT' : 'POST',
        headers,
        body,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        throw new Error(result.error || 'Could not save the event.');
      }
      setCreateOpen(false);
      setEditingEvent(null);
      setCoverFile(null);
      await Promise.all([loadEvents(), loadManagedEvents()]);
    } catch (saveError) {
      setFormError(saveError.message);
    }
  };

  const deleteManagedEvent = async (eventId) => {
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Could not delete the event.');
      }
      setMenuEventId(null);
      await Promise.all([loadEvents(), loadManagedEvents()]);
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const cancelManagedEvent = async (event) => {
    try {
      const response = await fetch(`/api/admin/events/${event.id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...event, status: 'cancelled', event_date: event.event_date, registration_url: event.registration_url || '' }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Could not cancel the event.');
      }
      setMenuEventId(null);
      await Promise.all([loadEvents(), loadManagedEvents()]);
    } catch (cancelError) {
      setError(cancelError.message);
    }
  };

  const filteredEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sourceEvents = section === 'my' || section === 'drafts' || section === 'all' ? managedEvents : events;
    return sourceEvents.filter((event) => {
      const eventDate = new Date(`${event.event_date}T12:00:00`);
      if (section === 'drafts' && event.status !== 'draft') return false;
      if (section === 'my' && event.status === 'draft') return false;
      if (section === 'saved' && !savedIds.has(event.id)) return false;
      if (section === 'past' && eventDate >= today) return false;
      if (section === 'upcoming' && eventDate < today) return false;
      if (category !== 'All' && event.category !== category) return false;
      const haystack = `${event.title} ${event.description || ''} ${event.organizer || ''}`.toLowerCase();
      return !query.trim() || haystack.includes(query.trim().toLowerCase());
    }).sort((first, second) => `${first.event_date} ${first.start_time || ''}`.localeCompare(`${second.event_date} ${second.start_time || ''}`));
  }, [events, managedEvents, query, category, section, savedIds]);

  const addToCalendar = (event) => {
    const start = `${event.event_date}T${event.start_time || '09:00:00'}`;
    const end = `${event.event_date}T${event.end_time || event.start_time || '10:00:00'}`;
    const formatCalendar = (value) => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: `${formatCalendar(start)}/${formatCalendar(end)}`,
      details: event.description || '',
      location: event.location || '',
    });
    window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="campus-events-page">
      <section className="campus-events-hero">
        <div>
          <span>UNIMATE CAMPUS</span>
          <h1>Campus Events</h1>
          <p>Discover workshops, activities, academic sessions, and university life.</p>
        </div>
        {(isAdmin || isSuperAdmin) ? (
          <button type="button" className="campus-events-create-button" onClick={openCreate}><Plus size={18} /> Create Event</button>
        ) : (
          <CalendarDays size={58} />
        )}
      </section>

      <div className="campus-events-toolbar">
        <label className="campus-events-search">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events, topics, or organizers" />
        </label>
        <div className="campus-events-view-toggle" aria-label="Event view">
          <button type="button" className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}><Grid2X2 size={17} /> List</button>
          <button type="button" className={view === 'calendar' ? 'active' : ''} onClick={() => setView('calendar')}><CalendarDays size={17} /> Calendar</button>
        </div>
      </div>

      <div className="campus-events-sections">
        {(isAdmin || isSuperAdmin ? ['upcoming', 'past'] : ['upcoming', 'saved', 'past']).map((item) => (
          <button key={item} type="button" className={section === item ? 'active' : ''} onClick={() => setSection(item)}>
            {item === 'upcoming' ? 'Upcoming' : item === 'saved' ? 'Saved' : 'Past'}
          </button>
        ))}
        {(isAdmin || isSuperAdmin) && (
          <>
            <button type="button" className={section === 'my' ? 'active' : ''} onClick={() => setSection('my')}>My Events</button>
            <button type="button" className={section === 'drafts' ? 'active' : ''} onClick={() => setSection('drafts')}>Drafts</button>
            {isSuperAdmin && (
              <button type="button" className={section === 'all' ? 'active' : ''} onClick={() => setSection('all')}>All Events</button>
            )}
          </>
        )}
      </div>

      <div className="campus-events-categories">
        {CATEGORIES.map((item) => (
          <button key={item} type="button" className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>

      {loading ? <div className="campus-events-state">Loading campus events…</div> : error ? <div className="campus-events-state error" role="alert">{error}</div> : filteredEvents.length === 0 ? (
        <div className="campus-events-state">
          <CalendarDays size={32} />
          <strong>No events found</strong>
          <span>Try another category or search.</span>
        </div>
      ) : view === 'calendar' ? (
        <div className="campus-events-calendar">
          {filteredEvents.map((event) => (
            <button type="button" key={event.id} onClick={() => setSelected(event)}>
              <time>{new Date(`${event.event_date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time>
              <span><strong>{event.title}</strong><small>{event.start_time || 'Time TBA'} · {event.location || 'Location TBA'}</small></span>
            </button>
          ))}
        </div>
      ) : (
        <>
          {filteredEvents.some((event) => event.featured) && (
            <div className="campus-events-featured-heading"><span>Featured</span></div>
          )}
          <div className="campus-events-grid">
          {filteredEvents.map((event) => (
            <article className="campus-event-card" key={event.id}>
              <div className={`campus-event-cover category-${event.category?.toLowerCase() || 'other'}`}>
                {event.cover_url ? <img src={event.cover_url} alt="" /> : <span>{event.category?.[0] || 'E'}</span>}
                <span className="campus-event-category">{event.category}</span>
                {!isAdmin && !isSuperAdmin && (
                  <button type="button" className={savedIds.has(event.id) ? 'saved' : ''} onClick={() => toggleSaved(event.id)} aria-label={savedIds.has(event.id) ? 'Unsave event' : 'Save event'}>
                    <Bookmark size={18} fill={savedIds.has(event.id) ? 'currentColor' : 'none'} />
                  </button>
                )}
              </div>
              <div className="campus-event-copy">
                <h2>{event.title}</h2>
                {(isSuperAdmin || section === 'my' || section === 'drafts') && (
                  <div className="campus-event-management-menu">
                    <button type="button" aria-label="Event management options" onClick={() => setMenuEventId((current) => current === event.id ? null : event.id)}>
                      <Ellipsis size={20} />
                    </button>
                    {menuEventId === event.id && (
                      <div className="campus-event-management-popover">
                        <button type="button" onClick={() => openEdit(event)}><Pencil size={15} /> Edit</button>
                        <button type="button" onClick={() => cancelManagedEvent(event)}>Cancel</button>
                        <button type="button" className="danger" onClick={() => { setMenuEventId(null); setDeleteEventTarget(event); }}><Trash2 size={15} /> Delete</button>
                      </div>
                    )}
                  </div>
                )}
                <p>{event.description}</p>
                <div className="campus-event-meta">
                  <span><CalendarDays size={15} /> {formatDate(event.event_date)}</span>
                  <span><Clock3 size={15} /> {event.start_time || 'Time TBA'}{event.end_time ? ` – ${event.end_time}` : ''}</span>
                  <span><MapPin size={15} /> {event.location || 'Location TBA'}</span>
                  <span><Users size={15} /> {event.organizer || 'GJU'}</span>
                </div>
                <button type="button" className="campus-event-details" onClick={() => setSelected(event)}>View Details</button>
              </div>
            </article>
          ))}
          </div>
        </>
      )}

      {deleteEventTarget && createPortal(
        <div className="campus-event-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteEventTarget(null); }}>
          <article className="campus-event-delete-modal" role="dialog" aria-modal="true" aria-labelledby="delete-event-title">
            <button type="button" className="campus-event-modal-close" onClick={() => setDeleteEventTarget(null)} aria-label="Close"><X size={20} /></button>
            <h2 id="delete-event-title">Delete event?</h2>
            <p>Are you sure you want to permanently delete <strong>{deleteEventTarget.title}</strong>? Saved copies will also be removed.</p>
            <div className="campus-event-delete-actions">
              <button type="button" onClick={() => setDeleteEventTarget(null)}>Cancel</button>
              <button type="button" className="danger" onClick={async () => {
                await deleteManagedEvent(deleteEventTarget.id);
                setDeleteEventTarget(null);
              }}>Delete Event</button>
            </div>
          </article>
        </div>,
        document.body,
      )}

      {createOpen && createPortal(
        <div className="campus-event-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}>
          <article className="campus-event-create-modal" role="dialog" aria-modal="true" aria-labelledby="create-event-title">
            <button type="button" className="campus-event-modal-close" onClick={() => setCreateOpen(false)} aria-label="Close"><X size={20} /></button>
            <div className="campus-event-create-heading">
              <span>EVENT MANAGEMENT</span>
              <h2 id="create-event-title">{editingEvent ? 'Edit Campus Event' : 'Create Campus Event'}</h2>
            </div>
            {formError && <p className="campus-events-state error" role="alert">{formError}</p>}
            <div className="campus-event-create-form">
              <label>Event title
                <input className={fieldErrors.title ? 'invalid' : ''} value={form.title} onChange={(event) => {
                  setForm({ ...form, title: event.target.value });
                  setFieldErrors((current) => ({ ...current, title: '' }));
                }} />
                {fieldErrors.title && <small className="campus-event-field-error">{fieldErrors.title}</small>}
              </label>
              <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                {CATEGORIES.filter((item) => item !== 'All').map((item) => <option key={item}>{item}</option>)}
              </select></label>
              <label>Date
                <input className={fieldErrors.event_date ? 'invalid' : ''} type="date" min={getAmmanToday()} value={form.event_date} onChange={(event) => {
                  setForm({ ...form, event_date: event.target.value });
                  setFieldErrors((current) => ({ ...current, event_date: '' }));
                }} />
                {fieldErrors.event_date && <small className="campus-event-field-error">{fieldErrors.event_date}</small>}
              </label>
              <label>Start time
                <input className={fieldErrors.start_time ? 'invalid' : ''} type="time" value={form.start_time} onChange={(event) => {
                  const nextStart = event.target.value;
                  setForm((current) => ({ ...current, start_time: nextStart }));
                  setFieldErrors((current) => ({
                    ...current,
                    start_time: '',
                    end_time: form.end_time && form.end_time <= nextStart ? 'End time must be after start time.' : '',
                  }));
                }} />
                {fieldErrors.start_time && <small className="campus-event-field-error">{fieldErrors.start_time}</small>}
              </label>
              <label>End time
                <input className={fieldErrors.end_time ? 'invalid' : ''} type="time" min={form.start_time || undefined} value={form.end_time} onChange={(event) => {
                  const nextEnd = event.target.value;
                  setForm({ ...form, end_time: nextEnd });
                  setFieldErrors((current) => ({
                    ...current,
                    end_time: form.start_time && nextEnd <= form.start_time ? 'End time must be after start time.' : '',
                  }));
                }} />
                {fieldErrors.end_time && <small className="campus-event-field-error">{fieldErrors.end_time}</small>}
              </label>
              <label>Location<input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
              <label>Organizer<input value={form.organizer} onChange={(event) => setForm({ ...form, organizer: event.target.value })} /></label>
              <label>Registration link
                <input className={fieldErrors.registration_url ? 'invalid' : ''} type="text" value={form.registration_url} onChange={(event) => {
                  setForm({ ...form, registration_url: event.target.value });
                  setFieldErrors((current) => ({ ...current, registration_url: '' }));
                }} />
                {fieldErrors.registration_url && <small className="campus-event-field-error">{fieldErrors.registration_url}</small>}
              </label>
              <label>Cover image<input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(event) => setCoverFile(event.target.files?.[0] || null)} /></label>
              <label className="campus-event-featured-toggle"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Featured event</label>
              <label className="campus-event-description">Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            </div>
            <div className="campus-event-create-actions">
              <button type="button" onClick={() => saveManagedEvent('draft')}>Save as Draft</button>
              <button type="button" className="primary" onClick={() => saveManagedEvent('published')}>Publish Event</button>
            </div>
          </article>
        </div>,
        document.body,
      )}

      {selected && createPortal(
        <div className="campus-event-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <article className="campus-event-modal" role="dialog" aria-modal="true" aria-labelledby="campus-event-title">
            <button type="button" className="campus-event-modal-close" onClick={() => setSelected(null)} aria-label="Close"><X size={20} /></button>
            <div className={`campus-event-modal-cover category-${selected.category?.toLowerCase() || 'other'}`}>
              {selected.cover_url ? <img src={selected.cover_url} alt="" /> : <span>{selected.category?.[0] || 'E'}</span>}
            </div>
            <div className="campus-event-modal-copy">
              <span className="campus-event-modal-category">{selected.category}</span>
              <h2 id="campus-event-title">{selected.title}</h2>
              <p>{selected.description || 'No additional description is available.'}</p>
              <div className="campus-event-modal-meta">
                <span><CalendarDays size={17} /> {formatDate(selected.event_date)}</span>
                <span><Clock3 size={17} /> {selected.start_time || 'Time TBA'}{selected.end_time ? ` – ${selected.end_time}` : ''}</span>
                <span><MapPin size={17} /> {selected.location || 'Location TBA'}</span>
                <span><Users size={17} /> {selected.organizer || 'GJU'}</span>
              </div>
              <div className="campus-event-modal-actions">
                {!isAdmin && !isSuperAdmin && (
                  <button type="button" onClick={() => toggleSaved(selected.id)}><Bookmark size={17} fill={savedIds.has(selected.id) ? 'currentColor' : 'none'} /> {savedIds.has(selected.id) ? 'Saved' : 'Save event'}</button>
                )}
                <button type="button" onClick={() => addToCalendar(selected)}><CalendarDays size={17} /> Add to Calendar</button>
                {selected.registration_url && <a href={selected.registration_url} target="_blank" rel="noreferrer">Register <ExternalLink size={16} /></a>}
              </div>
            </div>
          </article>
        </div>,
        document.body,
      )}
    </div>
  );
}
