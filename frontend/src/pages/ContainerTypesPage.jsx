import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Box, IndianRupee, Pencil, Plus, Search, X } from 'lucide-react'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function ContainerTypesPage() {
  const { hasRole } = useAuth()
  const canManage = hasRole('admin', 'outlet_manager')

  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    name: '',
    size: '',
    deposit_default: '50.00',
    description: '',
    status: 'active',
  })
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const fetchItems = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/container-types', {
        params: {
          page,
          search: search || undefined,
          status: statusFilter || undefined,
        },
      })
      setItems(data.data || [])
      setMeta(data.meta || { current_page: 1, last_page: 1, total: 0 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(fetchItems, 250)
    return () => clearTimeout(t)
  }, [page, search, statusFilter])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', size: '', deposit_default: '50.00', description: '', status: 'active' })
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      size: item.size,
      deposit_default: String(item.deposit_default),
      description: item.description || '',
      status: item.status,
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    try {
      const payload = { ...form, deposit_default: Number(form.deposit_default) }
      if (editing) {
        await api.put(`/container-types/${editing.id}`, payload)
        showToast('Container type updated.')
      } else {
        await api.post('/container-types', payload)
        showToast('Container type created.')
      }
      setModalOpen(false)
      fetchItems()
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0]
      setFormError(firstErr || err.response?.data?.message || 'Unable to save container type.')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Container Types & Deposit Rules</h1>
          <p className="text-sm text-ink-500 mt-0.5">
            Define reusable packaging categories, capacities, and default deposit amounts ({meta.total} total).
          </p>
        </div>

        {canManage && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={openCreate}
            className="px-4 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-brand-900/15 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Category
          </motion.button>
        )}
      </div>

      <div className="reloop-card rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
            placeholder="Search by container name or size..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500 focus:ring-4 focus:ring-mint-500/15"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1)
            setStatusFilter(e.target.value)
          }}
          className="px-3.5 py-2 rounded-xl border border-border-200 text-sm bg-white outline-none focus:border-mint-500"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
        {loading
          ? [1, 2, 3, 4].map((i) => <div key={i} className="h-48 rounded-2xl shimmer" />)
          : items.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="reloop-card rounded-2xl p-5 flex flex-col justify-between hover:border-mint-500/60 transition"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-mint-100 text-brand-900 flex items-center justify-center">
                      <Box className="w-5 h-5" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        item.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {item.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <h3 className="font-bold text-lg text-ink-900 mt-4">{item.name}</h3>
                  <p className="font-mono text-xs text-ink-500 mt-0.5">{item.size}</p>
                  <p className="text-xs text-ink-500 mt-2.5 line-clamp-2 min-h-[32px]">
                    {item.description || 'Standard reusable food container.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border-200 flex items-center justify-between">
                  <div className="flex items-center gap-1 font-display font-bold text-brand-900">
                    <IndianRupee className="w-3.5 h-3.5 text-mint-500" />
                    <span>{Number(item.deposit_default).toFixed(2)}</span>
                    <span className="text-[11px] font-sans font-normal text-ink-500 ml-0.5">deposit</span>
                  </div>

                  {canManage && (
                    <button
                      onClick={() => openEdit(item)}
                      className="text-xs font-semibold text-brand-900 hover:text-mint-500 flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
      </div>

      {!loading && items.length === 0 && (
        <div className="reloop-card rounded-2xl p-10 text-center text-sm text-ink-500">
          No container categories match your search.
        </div>
      )}

      {meta.last_page > 1 && (
        <div className="flex items-center justify-end gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3.5 py-1.5 rounded-xl border border-border-200 bg-white text-xs font-medium disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs text-ink-500">
            Page {meta.current_page} of {meta.last_page}
          </span>
          <button
            disabled={page >= meta.last_page}
            onClick={() => setPage((p) => p + 1)}
            className="px-3.5 py-1.5 rounded-xl border border-border-200 bg-white text-xs font-medium disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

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
                <h2 className="text-xl font-bold">{editing ? 'Edit Container Type' : 'New Container Type'}</h2>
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
                <label className="text-xs font-medium block mb-1">Category Name</label>
                <input
                  required
                  placeholder="e.g., Curry Box"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium block mb-1">Capacity / Size</label>
                  <input
                    required
                    placeholder="750 ml"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm font-mono outline-none focus:border-mint-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Default Deposit (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.deposit_default}
                    onChange={(e) => setForm({ ...form, deposit_default: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm font-mono outline-none focus:border-mint-500"
                  />
                </div>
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

              <div>
                <label className="text-xs font-medium block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                  Save Category
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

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
