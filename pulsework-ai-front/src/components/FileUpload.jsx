import { useEffect, useRef, useState } from 'react'
import api from '../config/api'

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FileUpload() {
  const [uploads, setUploads] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const [feedback, setFeedback] = useState({ type: '', message: '' })
  const fileInputRef = useRef(null)

  const fetchUploads = async () => {
    setLoading(true)
    try {
      const res = await api.get('/upload')
      setUploads(Array.isArray(res.data) ? res.data : [])
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to load uploaded files.',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    api
      .get('/upload')
      .then((res) => {
        if (!active) return
        setUploads(Array.isArray(res.data) ? res.data : [])
      })
      .catch((error) => {
        if (!active) return
        setFeedback({
          type: 'error',
          message: error.response?.data?.message || 'Failed to load uploaded files.',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null
    setSelectedFile(file)
    setFeedback({ type: '', message: '' })
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!selectedFile) {
      setFeedback({ type: 'error', message: 'Please choose a file to upload.' })
      return
    }

    const formData = new FormData()
    formData.append('file', selectedFile)

    setUploading(true)
    setFeedback({ type: '', message: '' })
    try {
      await api.post('/upload', formData)
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      setFeedback({ type: 'success', message: 'File uploaded successfully.' })
      await fetchUploads()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to upload file.',
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this uploaded file?')) {
      return
    }
    setFeedback({ type: '', message: '' })
    try {
      await api.delete(`/upload/${id}`)
      setFeedback({ type: 'success', message: 'File deleted successfully.' })
      await fetchUploads()
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.response?.data?.message || 'Failed to delete file.',
      })
    }
  }

  const handleCopyUrl = async (id, url) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setFeedback({ type: 'error', message: 'Could not copy URL to clipboard.' })
    }
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-6 text-left">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">File Uploads</h1>
      <p className="text-sm text-gray-500 mb-6">
        Upload documents or images to Cloudinary via the backend upload API.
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
        <h2 className="text-xl font-semibold text-purple-600 mb-4">Upload a File</h2>
        <form onSubmit={handleUpload} className="flex flex-col sm:flex-row sm:items-center gap-4">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="flex-1 text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
          />
          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="bg-purple-600 text-white px-5 py-2 rounded text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {uploading ? 'Uploading...' : 'Upload File'}
          </button>
        </form>
        {selectedFile && (
          <p className="text-xs text-gray-500 mt-3">
            Selected: <strong>{selectedFile.name}</strong> ({formatBytes(selectedFile.size)})
          </p>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Uploaded Files</h2>
          <span className="text-xs text-gray-500">{uploads.length} total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 font-medium">Preview / Name</th>
                <th className="px-6 py-3 font-medium">Type</th>
                <th className="px-6 py-3 font-medium">Size</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-6 text-center text-gray-500">
                    Loading uploaded files...
                  </td>
                </tr>
              ) : uploads.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-6 text-center text-gray-500">
                    No files uploaded yet.
                  </td>
                </tr>
              ) : (
                uploads.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        {item.mimeType?.startsWith('image/') && (
                          <img
                            src={item.url}
                            alt={item.originalName}
                            className="w-10 h-10 object-cover rounded border border-gray-200"
                          />
                        )}
                        <div>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-purple-600 hover:underline"
                          >
                            {item.originalName}
                          </a>
                          <p className="text-xs text-gray-400 truncate max-w-xs">{item.public_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-gray-600">{item.mimeType || '—'}</td>
                    <td className="px-6 py-3 text-gray-600">{formatBytes(item.size)}</td>
                    <td className="px-6 py-3 text-right whitespace-nowrap space-x-3">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-purple-600 hover:underline font-medium"
                      >
                        Open
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(item._id, item.url)}
                        className="text-gray-700 hover:underline font-medium"
                      >
                        {copiedId === item._id ? 'Copied!' : 'Copy URL'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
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

export default FileUpload
