import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, X, Building2, MapPin, Pencil } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function OutletsPage() {
  const { hasRole } = useAuth()
  const isAdmin = hasRole('admin')

  const [outlets, setOutlets] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', code: '', address: '', status: 'active' })
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState('')

  const fetchOutlets = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/outlets', {
        params: { search: search || undefined, status: statusFilter || undefined },
      })
      setOutlets(data.data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(fetchOutlets, 250)
    return () => clearTimeout(t)
  }, [search, statusFilter])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', code: '', address: '', status: 'active' })
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (outlet) => {
    setEditing(outlet)
    setForm({ name: outlet.name, code: outlet.code, address: outlet.address || '', status: outlet.status })
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    try {
      if (editing) {
        await api.put(`/outlets/${editing.id}`, form)
        setToast('Outlet updated successfully.')
      } else {
        await api.post('/outlets', form)
        setToast('Outlet created successfully.')
      }
      setModalOpen(false)
      fetchOutlets()
      setTimeout(() => setToast(''), 3000)
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0]
      setFormError(firstErr || err.response?.data?.message || 'Unable to save outlet.')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Outlets</h1>
          <p className="text-sm text-ink-500 mt-0.5">Manage active restaurant hubs and kitchen branches.</p>
        </div>

        {isAdmin && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openCreate}
            className="px-4 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-brand-900/15 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Outlet
          </motion.button>
        )}
      </div>

      {/* Filters */}
      <div className="reloop-card rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by outlet name or code..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500 focus:ring-4 focus:ring-mint-500/15"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-border-200 text-sm bg-white outline-none focus:border-mint-500"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Outlet Cards / Loading Skeleton */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading
          ? [1, 2, 3].map((i) => <div key={i} className="h-40 rounded-2xl shimmer" />)
          : outlets.map((outlet, idx) => (
              <motion.div
                key={outlet.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="reloop-card rounded-2xl p-5 flex flex-col justify-between hover:border-mint-500/60 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-mint-100 text-brand-900 flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        outlet.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {outlet.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-ink-900 mt-4">{outlet.name}</h3>
                  <p className="font-mono text-xs text-ink-500 mt-0.5">{outlet.code}</p>
                  <p className="text-sm text-ink-500 mt-3 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-mint-500" />
                    <span>{outlet.address || 'No address added'}</span>
                  </p>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => openEdit(outlet)}
                    className="mt-4 pt-3 border-t border-border-200 text-xs font-semibold text-brand-900 hover:text-mint-500 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit Outlet
                  </button>
                )}
              </motion.div>
            ))}
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-brand-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onSubmit={handleSave}
              className="bg-white rounded-3xl p-7 w-full max-w-md shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{editing ? 'Edit Outlet' : 'New Outlet'}</h2>
                <button type="button" onClick={() => setModalOpen(false)} className="text-ink-500 hover:text-ink-900">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {formError}
                </div>
              )}

              <div>
                <label className="text-xs font-medium block mb-1">Outlet Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium block mb-1">Outlet Code</label>
                  <input
                    required
                    placeholder="RL-HUB-03"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm font-mono outline-none focus:border-mint-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm bg-white outline-none focus:border-mint-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium block mb-1">Address</label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border-200 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Save Outlet
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 px-4 py-3 rounded-xl bg-brand-950 text-white text-sm shadow-xl border border-mint-500/40"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
