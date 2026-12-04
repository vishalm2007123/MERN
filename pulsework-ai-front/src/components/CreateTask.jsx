import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { api, aiApi } from '../config/api'

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(1, 'Description is required'),
  summary: z.string().optional(),
  employee: z.string().min(1, 'Please select an employee'),
  priority: z.enum(['Low', 'Medium', 'High'], { error: 'Please select a priority' }),
  dueDate: z.string().min(1, 'Please select a due date'),
  status: z.enum(['Pending', 'In Progress', 'Completed'], { error: 'Please select a status' }),
  attachmentUrl: z.string().optional(),
  attachmentName: z.string().optional(),
})

const DEFAULT_VALUES = {
  title: '',
  description: '',
  summary: '',
  employee: '',
  priority: '',
  dueDate: '',
  status: 'Pending',
  attachmentUrl: '',
  attachmentName: '',
}

const FALLBACK_EMPLOYEES = ['Alice', 'Bob', 'Charlie', 'Diana']

function CreateTask() {
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [editId, setEditId] = useState(null)
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [summarizing, setSummarizing] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })
  const fileInputRef = useRef(null)

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  })

  const selectedEmployee = useWatch({ control, name: 'employee' })
  const attachmentUrl = useWatch({ control, name: 'attachmentUrl' })
  const attachmentName = useWatch({ control, name: 'attachmentName' })

  const fetchTasks = async () => {
    setLoadingTasks(true)
    try {
      const res = await api.get('/tasks')
      setTasks(Array.isArray(res.data) ? res.data : [])
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to load tasks from backend.',
      })
    } finally {
      setLoadingTasks(false)
    }
  }

  useEffect(() => {
    let active = true
    api
      .get('/tasks')
      .then((res) => {
        if (!active) return
        setTasks(Array.isArray(res.data) ? res.data : [])
      })
      .catch((error) => {
        if (!active) return
        setFeedback({
          type: 'error',
          message: error.response?.data?.message || 'Failed to load tasks from backend.',
        })
      })
      .finally(() => {
        if (active) setLoadingTasks(false)
      })

    api
      .get('/employees')
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setEmployees(res.data)
        }
      })
      .catch(() => {
        // Keep fallback options available if employees endpoint is unreachable
      })

    return () => {
      active = false
    }
  }, [])

  const employeeOptions = employees.length > 0 ? employees.map((emp) => emp.name) : FALLBACK_EMPLOYEES
  const allEmployeeOptions =
    selectedEmployee && !employeeOptions.includes(selectedEmployee)
      ? [selectedEmployee, ...employeeOptions]
      : employeeOptions

  const handleSummarize = async () => {
    const description = getValues('description')?.trim()
    if (!description) {
      setFeedback({
        type: 'error',
        message: 'Enter a task description before generating an AI summary.',
      })
      return
    }

    setSummarizing(true)
    setFeedback({ type: '', message: '' })
    try {
      const res = await aiApi.post('/ai/generate', { prompt: description })
      setValue('summary', res.data?.response || '', { shouldDirty: true })
      setFeedback({ type: 'success', message: 'AI summary generated with Gemini.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to generate AI summary.',
      })
    } finally {
      setSummarizing(false)
    }
  }

  const onSubmit = async (data) => {
    setSubmitting(true)
    setFeedback({ type: '', message: '' })
    try {
      if (editId) {
        await api.put(`/tasks/${editId}`, data)
        setFeedback({ type: 'success', message: 'Task updated successfully.' })
      } else {
        await api.post('/tasks', data)
        setFeedback({ type: 'success', message: 'Task created successfully.' })
      }
      reset(DEFAULT_VALUES)
      setEditId(null)
      await fetchTasks()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to save task.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleAttachmentUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    setUploadingFile(true)
    setFeedback({ type: '', message: '' })
    try {
      const res = await api.post('/upload', formData)
      setValue('attachmentUrl', res.data?.url || '', { shouldDirty: true })
      setValue('attachmentName', res.data?.originalName || file.name, { shouldDirty: true })
      setFeedback({ type: 'success', message: 'Attachment uploaded.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to upload attachment.',
      })
    } finally {
      setUploadingFile(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeAttachment = () => {
    setValue('attachmentUrl', '', { shouldDirty: true })
    setValue('attachmentName', '', { shouldDirty: true })
  }

  const startEdit = (task) => {
    reset({
      title: task.title || '',
      description: task.description || '',
      summary: task.summary || '',
      employee: task.employee || '',
      priority: task.priority || '',
      dueDate: task.dueDate || '',
      status: task.status || 'Pending',
      attachmentUrl: task.attachmentUrl || '',
      attachmentName: task.attachmentName || '',
    })
    setEditId(task._id)
    setFeedback({ type: '', message: '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    reset(DEFAULT_VALUES)
    setEditId(null)
    setFeedback({ type: '', message: '' })
  }

  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }
    setFeedback({ type: '', message: '' })
    try {
      await api.delete(`/tasks/${id}`)
      if (editId === id) {
        cancelEdit()
      }
      setFeedback({ type: 'success', message: 'Task deleted successfully.' })
      await fetchTasks()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to delete task.',
      })
    }
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-6 text-left">
      <div className="max-w-2xl mx-auto p-6 bg-white border border-gray-200 rounded-lg mb-10">
        <h2 className="text-2xl font-bold text-purple-600 mb-6">
          {editId ? 'Update Task' : 'Create New Task'}
        </h2>

        {feedback.message && (
          <div
            className={`mb-4 rounded border px-4 py-3 text-sm ${
              feedback.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-green-200 bg-green-50 text-green-700'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
            <input
              type="text"
              placeholder="Enter task title"
              {...register('title')}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <button
                type="button"
                onClick={handleSummarize}
                disabled={summarizing}
                className="text-xs font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50"
              >
                {summarizing ? 'Summarizing...' : 'AI Summarize Description'}
              </button>
            </div>
            <textarea
              placeholder="Enter task description"
              rows={3}
              {...register('description')}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              AI Summary (Optional)
            </label>
            <textarea
              placeholder="Click 'AI Summarize Description' or enter a short summary"
              rows={2}
              {...register('summary')}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assigned Employee
              </label>
              <select
                {...register('employee')}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="">Select employee</option>
                {allEmployeeOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              {errors.employee && (
                <p className="text-red-500 text-xs mt-1">{errors.employee.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                {...register('priority')}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="">Select priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {errors.priority && (
                <p className="text-red-500 text-xs mt-1">{errors.priority.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                {...register('dueDate')}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
              />
              {errors.dueDate && (
                <p className="text-red-500 text-xs mt-1">{errors.dueDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Task Status</label>
              <select
                {...register('status')}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="">Select status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              {errors.status && (
                <p className="text-red-500 text-xs mt-1">{errors.status.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Attachment (Optional)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleAttachmentUpload}
              disabled={uploadingFile}
              className="w-full text-sm text-gray-700 file:mr-4 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
            />
            {uploadingFile && <p className="text-xs text-gray-500 mt-1">Uploading file...</p>}
            {attachmentUrl && (
              <div className="mt-2 flex items-center justify-between rounded border border-purple-200 bg-purple-50 px-3 py-2 text-xs">
                <a
                  href={attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-purple-700 font-medium hover:underline truncate mr-3"
                >
                  {attachmentName || 'Uploaded Attachment'}
                </a>
                <button
                  type="button"
                  onClick={removeAttachment}
                  className="text-red-600 hover:underline font-medium shrink-0"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 mt-2">
            <button
              type="submit"
              disabled={submitting || uploadingFile}
              className="flex-1 bg-purple-600 text-white py-2 px-4 rounded font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Saving...' : editId ? 'Update Task' : 'Create Task'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="border border-gray-300 text-gray-700 py-2 px-4 rounded font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Tasks</h3>
          <span className="text-xs text-gray-500">{tasks.length} total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium">Title &amp; Summary</th>
                <th className="px-6 py-3 font-medium">Employee</th>
                <th className="px-6 py-3 font-medium">Priority</th>
                <th className="px-6 py-3 font-medium">Due Date</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loadingTasks ? (
                <tr>
                  <td colSpan="6" className="px-6 py-6 text-center text-gray-500">
                    Loading tasks...
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-6 text-center text-gray-500">
                    No tasks found. Create your first task above.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-gray-50 align-top">
                    <td className="px-6 py-3">
                      <p className="font-medium text-gray-900">{task.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{task.description}</p>
                      {task.summary && (
                        <p className="text-xs text-purple-700 bg-purple-50 rounded px-2 py-1 mt-2">
                          <strong>AI Summary:</strong> {task.summary}
                        </p>
                      )}
                      {task.attachmentUrl && (
                        <a
                          href={task.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block text-xs text-purple-600 hover:underline mt-2"
                        >
                          Attachment: {task.attachmentName || 'View File'}
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-3 text-gray-700">{task.employee}</td>
                    <td className="px-6 py-3 text-gray-700">{task.priority}</td>
                    <td className="px-6 py-3 text-gray-700">{task.dueDate}</td>
                    <td className="px-6 py-3 text-gray-700">{task.status}</td>
                    <td className="px-6 py-3 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => startEdit(task)}
                        className="text-purple-600 hover:underline font-medium"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task._id)}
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

export default CreateTask
