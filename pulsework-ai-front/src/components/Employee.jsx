import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import api from '../config/api'

function Employee() {
  const [employees, setEmployees] = useState([])
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
    },
  })

  const fetchEmployees = async () => {
    setLoading(true)
    try {
      const response = await api.get('/employees')
      setEmployees(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to load employees from backend.',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    api
      .get('/employees')
      .then((response) => {
        if (!active) return
        setEmployees(Array.isArray(response.data) ? response.data : [])
      })
      .catch((error) => {
        if (!active) return
        setFeedback({
          type: 'error',
          message: error.response?.data?.message || 'Failed to load employees from backend.',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const onSubmit = async (data) => {
    setSubmitting(true)
    setFeedback({ type: '', message: '' })
    try {
      if (editId) {
        await api.put(`/employees/${editId}`, data)
        setFeedback({ type: 'success', message: 'Employee updated successfully.' })
      } else {
        await api.post('/employees', data)
        setFeedback({ type: 'success', message: 'Employee added successfully.' })
      }
      reset({ name: '', email: '', phone: '' })
      setEditId(null)
      await fetchEmployees()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Error saving employee.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (employee) => {
    reset({
      name: employee.name || '',
      email: employee.email || '',
      phone: employee.phone || '',
    })
    setEditId(employee._id)
    setFeedback({ type: '', message: '' })
  }

  const cancelEdit = () => {
    reset({ name: '', email: '', phone: '' })
    setEditId(null)
    setFeedback({ type: '', message: '' })
  }

  const deleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) {
      return
    }
    setFeedback({ type: '', message: '' })
    try {
      await api.delete(`/employees/${id}`)
      if (editId === id) {
        cancelEdit()
      }
      setFeedback({ type: 'success', message: 'Employee deleted successfully.' })
      await fetchEmployees()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Error deleting employee.',
      })
    }
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-6 text-left">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Employee Management</h1>
      <p className="text-sm text-gray-500 mb-6">
        Manage team members connected to the CRUD backend.
      </p>

      {feedback.message && (
        <div
          className={`mb-6 rounded border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-green-200 bg-green-50 text-green-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
        <h2 className="text-xl font-semibold text-purple-600 mb-4">
          {editId ? 'Update Employee' : 'Add Employee'}
        </h2>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              placeholder="Enter employee name"
              {...register('name', { required: 'Employee name is required' })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              placeholder="Enter employee email"
              {...register('email', { required: 'Employee email is required' })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Optional)</label>
            <input
              type="text"
              placeholder="Enter phone number"
              {...register('phone')}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-purple-600 text-white px-5 py-2 rounded text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Saving...' : editId ? 'Update Employee' : 'Add Employee'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="border border-gray-300 text-gray-700 px-4 py-2 rounded text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Employee List</h2>
          <span className="text-xs text-gray-500">{employees.length} total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Phone</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-6 text-center text-gray-500">
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-6 text-center text-gray-500">
                    No employees found.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee._id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-900">{employee.name}</td>
                    <td className="px-6 py-3 text-gray-600">{employee.email}</td>
                    <td className="px-6 py-3 text-gray-600">{employee.phone || '—'}</td>
                    <td className="px-6 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => startEdit(employee)}
                        className="text-purple-600 hover:underline font-medium"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEmployee(employee._id)}
                        className="text-red-600 hover:underline font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Employee
