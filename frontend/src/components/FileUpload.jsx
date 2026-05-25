import { useRef, useState } from 'react'

/**
 * FileUpload
 * Props:
 *   label   {string}   - accessible label text
 *   accept  {string}   - file types, e.g. ".pkl,.h5"
 *   file    {File|null}
 *   onChange {Function} - called with the File object
 *   icon    {string}   - emoji shown in the drop zone
 */
export default function FileUpload({ label, accept, file, onChange, icon = '📁' }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleFile = (f) => {
    if (f) onChange(f)
  }

  const handleInputChange = (e) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
    // Reset the input value so the same file can be re-selected
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files?.[0]
    if (f) handleFile(f)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setDragging(false)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="file-upload-root">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        style={{ display: 'none' }}
        aria-label={label}
      />

      <div
        className={`drop-zone ${dragging ? 'drop-zone-active' : ''} ${file ? 'drop-zone-filled' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label={`${label} upload area`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
      >
        {file ? (
          <div className="drop-zone-filled-content">
            <div className="file-icon-wrap file-icon-success">
              <span className="file-icon">✓</span>
            </div>
            <div className="file-info">
              <p className="file-name">{file.name}</p>
              <p className="file-meta">{formatSize(file.size)} • Click to replace</p>
            </div>
          </div>
        ) : (
          <div className="drop-zone-empty-content">
            <div className="drop-icon-wrap">
              <span className="drop-icon">{icon}</span>
            </div>
            <div className="drop-text">
              <p className="drop-title">
                {dragging ? 'Drop file here' : `Drag & drop ${label}`}
              </p>
              <p className="drop-subtitle">
                or <span className="drop-browse">click to browse</span>
              </p>
              {accept && (
                <p className="drop-accepts">
                  Accepts: {accept.split(',').join('  ')}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
