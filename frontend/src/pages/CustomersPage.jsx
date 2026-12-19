import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Pencil, Phone, Plus, Search, UserCheck, X } from 'lucide-react'
import api from '../api/client'

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '' })
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/customers', {
        params: { page, search: search || undefined },
      })
      setCustomers(data.data || [])
      setMeta(data.meta || { current_page: 1, last_page: 1, total: 0 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(fetchCustomers, 250)
    return () => clearTimeout(t)
  }, [page, search])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', phone: '', email: '' })
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (cust) => {
    setEditing(cust)
    setForm({ name: cust.name, phone: cust.phone, email: cust.email || '' })
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    try {
      const payload = { ...form, email: form.email.trim() || null }
      if (editing) {
        await api.put(`/customers/${editing.id}`, payload)
        showToast('Customer updated.')
      } else {
        await api.post('/customers', payload)
        showToast('Customer added.')
      }
      setModalOpen(false)
      fetchCustomers()
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0]
      setFormError(firstErr || err.response?.data?.message || 'Unable to save customer.')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Customers</h1>
          <p className="text-sm text-ink-500 mt-0.5">
            Minimum-necessary customer directory ready for QR container dispatch ({meta.total} total).
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-brand-900/15 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </motion.button>
      </div>

      <div className="reloop-card rounded-2xl p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
            placeholder="Search by name, phone, or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500 focus:ring-4 focus:ring-mint-500/15"
          />
        </div>
      </div>

      <div className="reloop-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas-50 border-b border-border-200 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Customer Name</th>
                <th className="px-5 py-3.5 font-semibold">Phone</th>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="px-5 py-3.5 font-semibold">Portal Access</th>
                <th className="px-5 py-3.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-200">
              {loading
                ? [1, 2, 3].map((i) => (
                    <tr key={i}>
                      <td colSpan={5} className="px-5 py-4">
                        <div className="h-8 rounded-lg shimmer" />
                      </td>
                    </tr>
                  ))
                : customers.map((c) => (
                    <tr key={c.id} className="hover:bg-canvas-50/70 transition">
                      <td className="px-5 py-4 font-semibold text-ink-900">{c.name}</td>
                      <td className="px-5 py-4 font-mono text-xs text-ink-900">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-mint-500" /> {c.phone}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-ink-500">
                        {c.email ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5" /> {c.email}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {c.has_portal ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <UserCheck className="w-3 h-3" /> Linked
                          </span>
                        ) : (
                          <span className="text-xs text-ink-500">Walk-in / Manual</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openEdit(c)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-900 hover:text-mint-500 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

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
                <h2 className="text-xl font-bold">{editing ? 'Edit Customer' : 'New Customer'}</h2>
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
                <label className="text-xs font-medium block mb-1">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium block mb-1">Phone Number</label>
                <input
                  required
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm font-mono outline-none focus:border-mint-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium block mb-1">Email (optional)</label>
                <input
                  type="email"
                  placeholder="customer@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                  Save Customer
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
