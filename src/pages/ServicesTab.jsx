import { useState } from 'react'
import { supabase } from '../lib/supabase'
import {
  ServiceIcon,
  SERVICE_ICON_KEYS,
  SERVICE_COLOR_PRESETS,
  getColorClasses,
} from '../hooks/useServices'

// ─── Small icon set for this tab's own chrome ──────────────────────────────
const Icon = {
  plus:     <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd"/>,
  trash:    <><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></>,
  edit:     <path d="M17.414 2.586a2 2 0 010 2.828l-1.086 1.086-2.828-2.828 1.086-1.086a2 2 0 012.828 0zM12.086 6.5L3 15.586V18.5h2.914l9.086-9.086-2.914-2.914z"/>,
  x:        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>,
  chevronUp:   <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd"/>,
  chevronDown: <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/>,
  eyeOff:   <path d="M2 4.27l1.28-1.27 16.72 16.72-1.27 1.27-3.02-3.02c-1.12.4-2.34.63-3.71.63-5 0-9.27-3.11-11-7.5.87-2.22 2.37-4.11 4.24-5.44L2 4.27zM12 7a5 5 0 015 5c0 .64-.13 1.24-.36 1.8l-1.55-1.55c.07-.24.11-.5.11-.75a3.19 3.19 0 00-3.19-3.19c-.25 0-.51.04-.75.11L9.71 7.07c.72-.24 1.49-.37 2.29-.37zm-1.94 3.19L12.94 13a3.16 3.16 0 01-2.88-2.81z"/>,
  eyeOn:    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>,
}

function Ico({ d, size = 'w-4 h-4', vb = '0 0 20 20' }) {
  return (
    <svg className={size} viewBox={vb} fill="currentColor">
      {typeof d === 'string' ? <path d={d} /> : d}
    </svg>
  )
}

// Turns "Frame Adjustment" into a stable, unique slug id like the existing
// static keys (eye_exam, contact_lens, ...) so booking/branch_services rows
// keep working exactly the same way for services created through this UI.
function slugify(nameEn) {
  const base = nameEn
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40)
  return base || 'service'
}

function uniqueId(base, existingIds) {
  if (!existingIds.includes(base)) return base
  let n = 2
  while (existingIds.includes(`${base}_${n}`)) n++
  return `${base}_${n}`
}

// ─── Create / edit form ─────────────────────────────────────────────────────
function ServiceForm({ initial, existingIds, nextSortOrder, onCancel, onSaved }) {
  const isEdit = !!initial
  const [form, setForm] = useState({
    name_en: initial?.name_en || '',
    name_am: initial?.name_am || '',
    description_en: initial?.description_en || '',
    description_am: initial?.description_am || '',
    icon: initial?.icon_key || SERVICE_ICON_KEYS[0],
    color: initial?.color_key || 'blue',
    is_active: initial?.is_active ?? true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name_en.trim() || !form.name_am.trim()) {
      setError('Please enter the service name in both English and Amharic.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload = {
        name_en: form.name_en.trim(),
        name_am: form.name_am.trim(),
        description_en: form.description_en.trim(),
        description_am: form.description_am.trim(),
        icon_key: form.icon,
        color_key: form.color,
        is_active: form.is_active,
      }
      if (isEdit) {
        const { error: err } = await supabase.from('services').update(payload).eq('id', initial.id)
        if (err) throw err
      } else {
        const id = uniqueId(slugify(form.name_en), existingIds)
        const { error: err } = await supabase
          .from('services')
          .insert([{ id, ...payload, sort_order: nextSortOrder }])
        if (err) throw err
      }
      onSaved()
    } catch (e) {
      console.error('[SOT] ServiceForm save:', e)
      setError('Failed to save the service. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const inp = 'w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all'
  const label = 'block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2'

  return (
    <div className="bg-gray-50 dark:bg-gray-700/40 rounded-2xl border border-gray-200 dark:border-gray-600 p-6 mb-6">
      <h3 className="font-bold text-gray-900 dark:text-white mb-1">{isEdit ? 'Edit Service' : 'New Service'}</h3>
      <p className="text-gray-400 dark:text-gray-500 text-sm mb-5">
        {isEdit
          ? 'Changes apply immediately across the site.'
          : 'The service becomes available to assign to branches right away.'}
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Name (English)</label>
            <input type="text" className={inp} placeholder="e.g. Frame Adjustment"
              value={form.name_en} onChange={e => set('name_en', e.target.value)} required />
          </div>
          <div>
            <label className={label}>Name (Amharic)</label>
            <input type="text" className={inp} placeholder="የፍሬም ማስተካከያ"
              value={form.name_am} onChange={e => set('name_am', e.target.value)} required />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>Description (English)</label>
            <textarea rows={2} className={inp} placeholder="Short description shown to customers"
              value={form.description_en} onChange={e => set('description_en', e.target.value)} />
          </div>
          <div>
            <label className={label}>Description (Amharic)</label>
            <textarea rows={2} className={inp} placeholder="ለደንበኞች የሚታይ አጭር መግለጫ"
              value={form.description_am} onChange={e => set('description_am', e.target.value)} />
          </div>
        </div>

        <div>
          <label className={label}>Icon</label>
          <div className="flex flex-wrap gap-2">
            {SERVICE_ICON_KEYS.map(key => (
              <button key={key} type="button" onClick={() => set('icon', key)}
                title={key.replace(/_/g, ' ')}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
                  form.icon === key
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-primary/40 hover:text-primary'
                }`}>
                <ServiceIcon iconKey={key} className="w-5 h-5" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={label}>Color</label>
          <div className="flex flex-wrap gap-2">
            {Object.keys(SERVICE_COLOR_PRESETS).map(key => (
              <button key={key} type="button" onClick={() => set('color', key)}
                title={key}
                className={`w-8 h-8 rounded-full ${SERVICE_COLOR_PRESETS[key].swatch} flex items-center justify-center transition-all ${
                  form.color === key ? 'ring-2 ring-offset-2 ring-gray-400 dark:ring-offset-gray-800' : 'opacity-70 hover:opacity-100'
                }`}>
                {form.color === key && (
                  <svg className="w-4 h-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer w-fit">
          <button type="button" role="switch" aria-checked={form.is_active}
            onClick={() => set('is_active', !form.is_active)}
            className="relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none"
            style={{ background: form.is_active ? '#29ABE2' : '#cbd5e1' }}>
            <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300"
              style={{ transform: form.is_active ? 'translateX(20px)' : 'translateX(0)' }} />
          </button>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
            {form.is_active ? 'Active — visible to customers' : 'Inactive — hidden from customers'}
          </span>
        </label>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-400 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3 pt-1">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold disabled:opacity-60">
            {saving ? <span className="flex items-center gap-2"><div className="spinner w-4 h-4" />Saving…</span> : isEdit ? 'Save Changes' : 'Create Service'}
          </button>
          <button type="button" onClick={onCancel} className="px-6 py-3 rounded-xl text-sm font-semibold text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 transition-all">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

// ─── Single service row ─────────────────────────────────────────────────────
function ServiceRow({ service, isFirst, isLast, busy, onEdit, onToggleActive, onDelete, onMove }) {
  const colors = getColorClasses(service.color_key)
  return (
    <div className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex flex-col gap-0.5 shrink-0">
        <button onClick={() => onMove('up')} disabled={isFirst || !!busy}
          className="w-6 h-5 flex items-center justify-center rounded text-gray-300 dark:text-gray-600 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
          <Ico d={Icon.chevronUp} size="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onMove('down')} disabled={isLast || !!busy}
          className="w-6 h-5 flex items-center justify-center rounded text-gray-300 dark:text-gray-600 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
          <Ico d={Icon.chevronDown} size="w-3.5 h-3.5" />
        </button>
      </div>

      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colors.iconBg} ${colors.iconColor}`}>
        <ServiceIcon iconKey={service.icon_key} className="w-5 h-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-900 dark:text-white text-sm truncate">{service.name_en}</span>
          {!service.is_active && (
            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 px-2 py-0.5 rounded-full shrink-0">
              Inactive
            </span>
          )}
        </div>
        <div className="text-xs text-gray-400 dark:text-gray-500 truncate">{service.name_am}</div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button onClick={() => onToggleActive(service)} disabled={busy === 'toggle'}
          title={service.is_active ? 'Deactivate (hide from customers)' : 'Activate (show to customers)'}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50">
          {busy === 'toggle' ? <div className="spinner w-3.5 h-3.5" /> : <Ico d={service.is_active ? Icon.eyeOn : Icon.eyeOff} size="w-4 h-4" />}
        </button>
        <button onClick={() => onEdit(service)}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-gray-500 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
          <Ico d={Icon.edit} size="w-4 h-4" />
        </button>
        <button onClick={() => onDelete(service)} disabled={busy === 'delete'}
          title="Delete permanently"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all disabled:opacity-50">
          {busy === 'delete' ? <div className="spinner w-3.5 h-3.5" /> : <Ico d={Icon.trash} size="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

// ─── Main tab ────────────────────────────────────────────────────────────────
// Receives `services` / `loading` / `error` / `refetch` as props — owned by a
// single useServices() call in AdminPage.jsx, the same pattern used for
// branches — so edits made here are immediately visible to the Branches tab's
// service picker and the Bookings tab's service filter without a page reload.
export default function ServicesTab({ services = [], loading, error, refetch }) {
  const [showForm, setShowForm] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [busyId, setBusyId] = useState(null) // { id, action: 'toggle' | 'delete' | 'move' }

  const sorted = [...services].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  const existingIds = services.map(s => s.id)
  const nextSortOrder = sorted.length ? (sorted[sorted.length - 1].sort_order ?? 0) + 10 : 10

  function startCreate() {
    setEditingService(null)
    setShowForm(true)
  }
  function startEdit(service) {
    setEditingService(service)
    setShowForm(true)
  }
  function closeForm() {
    setShowForm(false)
    setEditingService(null)
  }
  async function onSaved() {
    closeForm()
    await refetch()
  }

  async function toggleActive(service) {
    setBusyId({ id: service.id, action: 'toggle' })
    try {
      const { error: err } = await supabase
        .from('services')
        .update({ is_active: !service.is_active })
        .eq('id', service.id)
      if (err) throw err
      await refetch()
    } catch (e) {
      console.error('[SOT] toggleActive:', e)
      alert('Failed to update the service status. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  async function moveService(service, direction) {
    const idx = sorted.findIndex(s => s.id === service.id)
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= sorted.length) return
    const other = sorted[swapIdx]
    setBusyId({ id: service.id, action: 'move' })
    try {
      const a = service.sort_order ?? 0
      const b = other.sort_order ?? 0
      const [{ error: e1 }, { error: e2 }] = await Promise.all([
        supabase.from('services').update({ sort_order: b }).eq('id', service.id),
        supabase.from('services').update({ sort_order: a }).eq('id', other.id),
      ])
      if (e1) throw e1
      if (e2) throw e2
      await refetch()
    } catch (e) {
      console.error('[SOT] moveService:', e)
      alert('Failed to reorder services. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  async function deleteService(service) {
    setBusyId({ id: service.id, action: 'delete' })
    try {
      const [{ count: branchCount, error: bErr }, { count: bookingCount, error: kErr }] = await Promise.all([
        supabase.from('branch_services').select('branch_id', { count: 'exact', head: true }).eq('service_id', service.id),
        supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('service', service.id),
      ])
      if (bErr) throw bErr
      if (kErr) throw kErr

      if ((branchCount || 0) > 0 || (bookingCount || 0) > 0) {
        alert(
          `"${service.name_en}" is still assigned to ${branchCount || 0} branch(es) and has ${bookingCount || 0} booking(s) on record. ` +
          `Deactivate it instead — that hides it from customers without breaking existing data.`
        )
        return
      }

      if (!confirm(`Permanently delete "${service.name_en}"? This can't be undone.`)) return

      const { error: err } = await supabase.from('services').delete().eq('id', service.id)
      if (err) throw err
      await refetch()
    } catch (e) {
      console.error('[SOT] deleteService:', e)
      alert('Failed to delete the service. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Services</h2>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-0.5">
            Create and manage the services customers can book. Inactive services stay assignable to branches but are hidden from the public site.
          </p>
        </div>
        {!showForm && (
          <button onClick={startCreate}
            className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-primary text-white hover:opacity-90 shadow-sm shrink-0">
            <Ico d={Icon.plus} size="w-4 h-4" /> Add Service
          </button>
        )}
      </div>

      {showForm && (
        <ServiceForm
          initial={editingService}
          existingIds={existingIds}
          nextSortOrder={nextSortOrder}
          onCancel={closeForm}
          onSaved={onSaved}
        />
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-gray-300 dark:text-gray-600">
          <div className="spinner w-5 h-5" /><span className="text-sm">Loading…</span>
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">Couldn't load services</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Check your connection and try refreshing.</p>
        </div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">No services yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">Add your first service above.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {sorted.map((service, i) => (
            <ServiceRow
              key={service.id}
              service={service}
              isFirst={i === 0}
              isLast={i === sorted.length - 1}
              busy={busyId?.id === service.id ? busyId.action : null}
              onEdit={startEdit}
              onToggleActive={toggleActive}
              onDelete={deleteService}
              onMove={(dir) => moveService(service, dir)}
            />
          ))}
        </div>
      )}
    </div>
  )
}