import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Pencil, Plus, Search, Shield, X } from 'lucide-react'
import api from '../api/client'

const ROLE_BADGE = {
  admin: 'bg-brand-900 text-white border-brand-900',
  outlet_manager: 'bg-blue-50 text-blue-700 border-blue-200',
  operations_staff: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  customer: 'bg-amber-50 text-amber-700 border-amber-200',
}

export default function StaffPage() {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [outlets, setOutlets] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role_id: '',
    status: 'active',
    outlet_ids: [],
  })
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  useEffect(() => {
    const loadLookups = async () => {
      const [rolesRes, outletsRes] = await Promise.all([
        api.get('/roles'),
        api.get('/outlets', { params: { per_page: 100 } }),
      ])
      setRoles(rolesRes.data.data || [])
      setOutlets(outletsRes.data.data || [])
    }
    loadLookups()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/users', {
        params: { page, search: search || undefined, role: roleFilter || undefined },
      })
      setUsers(data.data || [])
      setMeta(data.meta || { current_page: 1, last_page: 1, total: 0 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(fetchUsers, 250)
    return () => clearTimeout(t)
  }, [page, search, roleFilter])

  const selectedRoleName = roles.find((r) => String(r.id) === String(form.role_id))?.name
  const needsOutlets = ['outlet_manager', 'operations_staff'].includes(selectedRoleName)

  const toggleOutlet = (outletId) => {
    setForm((prev) => ({
      ...prev,
      outlet_ids: prev.outlet_ids.includes(outletId)
        ? prev.outlet_ids.filter((id) => id !== outletId)
        : [...prev.outlet_ids, outletId],
    }))
  }

  const openCreate = () => {
    setEditing(null)
    const staffRole = roles.find((r) => r.name === 'operations_staff') || roles[0]
    setForm({
      name: '',
      email: '',
      password: '',
      role_id: staffRole ? String(staffRole.id) : '',
      status: 'active',
      outlet_ids: [],
    })
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (user) => {
    setEditing(user)
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role_id: String(user.role_id),
      status: user.status,
      outlet_ids: user.outlets?.map((o) => o.id) || [],
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    try {
      const payload = {
        ...form,
        role_id: Number(form.role_id),
        outlet_ids: needsOutlets ? form.outlet_ids : [],
      }
      if (!payload.password) delete payload.password

      if (editing) {
        await api.put(`/users/${editing.id}`, payload)
        showToast('Staff access updated.')
      } else {
        await api.post('/users', payload)
        showToast('Staff account created.')
      }
      setModalOpen(false)
      fetchUsers()
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0]
      setFormError(firstErr || err.response?.data?.message || 'Unable to save user.')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Staff & Outlet Access</h1>
          <p className="text-sm text-ink-500 mt-0.5">
            Assign roles and restrict Managers & Staff strictly to authorized outlets ({meta.total} accounts).
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold flex items-center gap-2 shadow-md shadow-brand-900/15 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Staff
        </motion.button>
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
            placeholder="Search staff by name or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500 focus:ring-4 focus:ring-mint-500/15"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            setPage(1)
            setRoleFilter(e.target.value)
          }}
          className="px-3.5 py-2 rounded-xl border border-border-200 text-sm bg-white outline-none focus:border-mint-500"
        >
          <option value="">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div className="reloop-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas-50 border-b border-border-200 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">User</th>
                <th className="px-5 py-3.5 font-semibold">Role</th>
                <th className="px-5 py-3.5 font-semibold">Assigned Outlets</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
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
                : users.map((u) => (
                    <tr key={u.id} className="hover:bg-canvas-50/70 transition">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-ink-900">{u.name}</p>
                        <p className="text-xs text-ink-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            ROLE_BADGE[u.role] || 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <Shield className="w-3 h-3" /> {u.role_label}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {u.role === 'admin' ? (
                          <span className="text-xs font-medium text-brand-900">All Outlets (Global)</span>
                        ) : u.role === 'customer' ? (
                          <span className="text-xs text-ink-500">Customer Portal Only</span>
                        ) : u.outlets?.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {u.outlets.map((o) => (
                              <span
                                key={o.id}
                                className="px-2 py-0.5 rounded-md bg-mint-100/70 text-brand-900 text-xs font-medium"
                              >
                                {o.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-amber-700">No outlet assigned</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {u.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openEdit(u)}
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
              className="bg-white rounded-3xl p-7 w-full max-w-lg shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{editing ? 'Edit Staff Access' : 'Add Staff Account'}</h2>
                <button type="button" onClick={() => setModalOpen(false)} className="text-ink-500 hover:text-ink-900">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {formError}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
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
                  <label className="text-xs font-medium block mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium block mb-1">Role</label>
                  <select
                    required
                    value={form.role_id}
                    onChange={(e) => setForm({ ...form, role_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm bg-white outline-none focus:border-mint-500"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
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
                <label className="text-xs font-medium block mb-1">
                  {editing ? 'New Password (optional)' : 'Password (min 8 chars)'}
                </label>
                <input
                  type="password"
                  required={!editing}
                  minLength={8}
                  placeholder={editing ? 'Leave blank to keep existing password' : 'Enter password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border-200 text-sm outline-none focus:border-mint-500"
                />
              </div>

              {needsOutlets && (
                <div>
                  <label className="text-xs font-medium block mb-2">Permitted Outlets (`user_outlets`)</label>
                  <div className="flex flex-wrap gap-2">
                    {outlets.map((o) => {
                      const active = form.outlet_ids.includes(o.id)
                      return (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => toggleOutlet(o.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                            active
                              ? 'bg-brand-900 text-white border-brand-900'
                              : 'bg-canvas-50 text-ink-900 border-border-200 hover:border-mint-500'
                          }`}
                        >
                          {o.name} ({o.code})
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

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
                  Save Account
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
