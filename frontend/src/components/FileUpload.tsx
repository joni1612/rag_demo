import { useRef, useState, type DragEvent } from 'react'
import { ingestFile } from '../api'

type Status = 'idle' | 'uploading' | 'success' | 'error'

function FileUpload() {
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    setStatus('uploading')
    setProgress(0)
    setMessage('')

    try {
      const response = await ingestFile(file, setProgress)
      setStatus('success')
      setMessage(response.message)
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Upload failed')
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) void handleFile(file)
  }

  return (
    <div className="border-b border-slate-200 p-4">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        data-testid="upload-dropzone"
        className={`cursor-pointer rounded-md border-2 border-dashed px-4 py-6 text-center text-sm transition-colors ${
          isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 text-slate-500'
        }`}
      >
        Drag &amp; drop a PDF here, or click to select one
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          data-testid="upload-input"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void handleFile(file)
            event.target.value = ''
          }}
        />
      </div>

      {status === 'uploading' && (
        <div className="mt-2" data-testid="upload-progress">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1 text-xs text-slate-500">Uploading... {progress}%</p>
        </div>
      )}

      {status === 'success' && (
        <p className="mt-2 text-sm text-green-700" data-testid="upload-success">
          {message}
        </p>
      )}

      {status === 'error' && (
        <p className="mt-2 text-sm text-red-600" data-testid="upload-error">
          {message}
        </p>
      )}
    </div>
  )
}

export default FileUpload
