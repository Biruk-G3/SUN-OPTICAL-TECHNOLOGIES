import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

/**
 * Fixed preset color palette. Admins pick one of these by name when creating
 * or editing a service — not free-form CSS — so the site's visual language
 * stays consistent and safe.
 */
export const SERVICE_COLOR_PRESETS = {
  blue:    { pill: 'bg-blue-50 text-blue-700 border-blue-100',       card: 'bg-blue-50 border-blue-100',       iconBg: 'bg-blue-100',    iconColor: 'text-blue-600',    accent: 'text-blue-600',    swatch: 'bg-blue-500' },
  cyan:    { pill: 'bg-cyan-50 text-cyan-700 border-cyan-100',       card: 'bg-cyan-50 border-cyan-100',       iconBg: 'bg-cyan-100',    iconColor: 'text-cyan-600',    accent: 'text-cyan-600',    swatch: 'bg-cyan-500' },
  pink:    { pill: 'bg-pink-50 text-pink-700 border-pink-100',       card: 'bg-pink-50 border-pink-100',       iconBg: 'bg-pink-100',    iconColor: 'text-pink-600',    accent: 'text-pink-600',    swatch: 'bg-pink-500' },
  violet:  { pill: 'bg-violet-50 text-violet-700 border-violet-100', card: 'bg-violet-50 border-violet-100',   iconBg: 'bg-violet-100',  iconColor: 'text-violet-600',  accent: 'text-violet-600',  swatch: 'bg-violet-500' },
  amber:   { pill: 'bg-amber-50 text-amber-700 border-amber-100',    card: 'bg-amber-50 border-amber-100',     iconBg: 'bg-amber-100',   iconColor: 'text-amber-600',   accent: 'text-amber-600',   swatch: 'bg-amber-500' },
  emerald: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-100', card: 'bg-emerald-50 border-emerald-100', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', accent: 'text-emerald-600', swatch: 'bg-emerald-500' },
  teal:    { pill: 'bg-teal-50 text-teal-700 border-teal-100',       card: 'bg-teal-50 border-teal-100',       iconBg: 'bg-teal-100',    iconColor: 'text-teal-600',    accent: 'text-teal-600',    swatch: 'bg-teal-500' },
  orange:  { pill: 'bg-orange-50 text-orange-700 border-orange-100', card: 'bg-orange-50 border-orange-100',   iconBg: 'bg-orange-100',  iconColor: 'text-orange-600',  accent: 'text-orange-600',  swatch: 'bg-orange-500' },
  rose:    { pill: 'bg-rose-50 text-rose-700 border-rose-100',       card: 'bg-rose-50 border-rose-100',       iconBg: 'bg-rose-100',    iconColor: 'text-rose-600',    accent: 'text-rose-600',    swatch: 'bg-rose-500' },
  indigo:  { pill: 'bg-indigo-50 text-indigo-700 border-indigo-100', card: 'bg-indigo-50 border-indigo-100',   iconBg: 'bg-indigo-100',  iconColor: 'text-indigo-600',  accent: 'text-indigo-600',  swatch: 'bg-indigo-500' },
  slate:   { pill: 'bg-slate-50 text-slate-700 border-slate-100',    card: 'bg-slate-50 border-slate-100',     iconBg: 'bg-slate-100',   iconColor: 'text-slate-600',   accent: 'text-slate-600',   swatch: 'bg-slate-500' },
  lime:    { pill: 'bg-lime-50 text-lime-700 border-lime-100',       card: 'bg-lime-50 border-lime-100',       iconBg: 'bg-lime-100',    iconColor: 'text-lime-600',    accent: 'text-lime-600',    swatch: 'bg-lime-500' },
}

export function getColorClasses(colorKey) {
  return SERVICE_COLOR_PRESETS[colorKey] || SERVICE_COLOR_PRESETS.blue
}

/**
 * Fixed preset icon set. The first 8 are the original service icons (kept
 * identical so existing services look unchanged); the rest are generic
 * options for new services admins create later.
 */
const ICON_PATHS = {
  eye_exam:     <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>,
  contact_lens: <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-12c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>,
  pediatric:    <path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/>,
  prescription: <path d="M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm6.5-6.5v3h-3v-3h3M19 5h-6v6h6V5zm-6 8h1.5v1.5H13V13zm1.5 1.5H16V16h-1.5v-1.5zM16 13h1.5v1.5H16V13zm-3 3h1.5v1.5H13V16zm1.5 1.5H16V19h-1.5v-1.5zM16 16h1.5v1.5H16V16zm1.5-1.5H19V16h-1.5v-1.5zm0 3H19V19h-1.5v-1.5zM22 7h-2V4h-3V2h3V-1h2v3h3v2h-3v3z"/>,
  sunglasses:   <path d="M12.01 4C8.13 4 4.5 5.96 2 9h20c-2.5-3.04-6.13-5-9.99-5zM2.5 11l1.5 6h4c1.1 0 2-.9 2-2v-4H2.5zm13.5 0v4c0 1.1.9 2 2 2h4l1.5-6H16z"/>,
  low_vision:   <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>,
  post_surgery: <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>,
  frame_lens:   <path d="M2 5.27L3.28 4 20 20.72 18.73 22l-3.42-3.42c-.68.38-1.48.63-2.31.72V21h-2v-1.7c-3.41-.49-6-3.39-6-6.8v-1h2v1c0 2.76 2.24 5 5 5 .71 0 1.38-.15 1.99-.42L2 5.27zM12 3c3.41 0 6 2.91 6.01 6.3l1.99-1.27V12.5c0 .6-.1 1.17-.27 1.71L12 7.27V3z"/>,
  star:         <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>,
  heart:        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>,
  clock:        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.5 5H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>,
  tag:          <path d="M20.59 13.41L13.42 20.58c-.36.36-.86.58-1.41.58s-1.05-.22-1.41-.58L2 12V2h10l8.59 8.59c.78.78.78 2.04 0 2.82zM6.5 5C5.67 5 5 5.67 5 6.5S5.67 8 6.5 8 8 7.33 8 6.5 7.33 5 6.5 5z"/>,
  sparkles:     <path d="M12 0l1.94 6.06L20 8l-6.06 1.94L12 16l-1.94-6.06L4 8l6.06-1.94z"/>,
}

export const SERVICE_ICON_KEYS = Object.keys(ICON_PATHS)

export function ServiceIcon({ iconKey, className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      {ICON_PATHS[iconKey] || ICON_PATHS.eye_exam}
    </svg>
  )
}

/** Picks the bilingual name/description based on the current language. */
export function serviceName(service, language) {
  if (!service) return ''
  return (language === 'am' ? service.name_am : service.name_en) || service.name_en
}
export function serviceDescription(service, language) {
  if (!service) return ''
  return (language === 'am' ? service.description_am : service.description_en) || service.description_en
}

/**
 * Fetches services from Supabase.
 * Pass { activeOnly: true } on public-facing pages so deactivated services
 * don't show up for customers. Admin views default to seeing everything.
 */
export function useServices({ activeOnly = false } = {}) {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchServices = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let query = supabase.from('services').select('*').order('sort_order', { ascending: true })
      if (activeOnly) query = query.eq('is_active', true)
      const { data, error } = await query
      if (error) throw error
      setServices(data || [])
    } catch (e) {
      console.error('[SOT] useServices: failed to fetch services:', e)
      setError(e)
      setServices([])
    } finally {
      setLoading(false)
    }
  }, [activeOnly])

  useEffect(() => {
    fetchServices()
  }, [fetchServices])

  const getServiceById = useCallback(
    (id) => services.find((s) => s.id === id),
    [services]
  )

  return { services, loading, error, refetch: fetchServices, getServiceById }
}