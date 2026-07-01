import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

// Fixed list of the 8 services SOT offers. Kept as a static constant (not a
// DB table) because service names/descriptions are single-sourced in
// src/locales/en.json + am.json under `services.list`. This array is only
// ever used to know which keys are valid / to render toggles — never to
// display a label directly.
export const ALL_SERVICES = [
  'eye_exam',
  'contact_lens',
  'pediatric',
  'prescription',
  'sunglasses',
  'low_vision',
  'post_surgery',
  'frame_lens',
]

function mapBranchRow(row) {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    phone: row.phone,
    whatsapp: row.whatsapp,
    lat: row.lat,
    lng: row.lng,
    isHQ: row.is_hq,
    // Flatten the joined branch_services rows into a plain array of service
    // keys, matching the shape the app already expects (b.services = [...]).
    services: (row.branch_services || []).map(s => s.service_id),
  }
}

/**
 * Fetches all branches (with their assigned services) from Supabase.
 * Replaces the old static import from src/data/branches.js.
 *
 * Usage:
 *   const { branches, loading, error, refetch, getBranchById, getBranchesByService } = useBranches()
 */
export function useBranches() {
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchBranches = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('*, branch_services(service_id)')
        .order('is_hq', { ascending: false })
        .order('name', { ascending: true })

      if (error) throw error
      setBranches((data || []).map(mapBranchRow))
    } catch (e) {
      console.error('[SOT] useBranches: failed to fetch branches:', e)
      setError(e)
      setBranches([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBranches()
  }, [fetchBranches])

  const getBranchById = useCallback(
    (id) => branches.find((b) => b.id === id),
    [branches]
  )

  const getBranchesByService = useCallback(
    (serviceKey) => {
      if (!serviceKey) return branches
      return branches.filter((b) => b.services.includes(serviceKey))
    },
    [branches]
  )

  return { branches, loading, error, refetch: fetchBranches, getBranchById, getBranchesByService }
}