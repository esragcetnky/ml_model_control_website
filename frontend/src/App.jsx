import { useState, useEffect } from 'react'
import axios from 'axios'
import StepIndicator from './components/StepIndicator.jsx'
import FileUpload from './components/FileUpload.jsx'
import TaskSelector from './components/TaskSelector.jsx'
import ColumnSelector from './components/ColumnSelector.jsx'
import Results from './components/Results.jsx'

const STEPS = ['Upload Model', 'Upload Data', 'Configure', 'Results']
const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export default function App() {
  const [currentStep, setCurrentStep] = useState(0)
  const [modelFile, setModelFile] = useState(null)
  const [dataFile, setDataFile] = useState(null)
  const [columns, setColumns] = useState([])
  const [preview, setPreview] = useState([])
  const [taskType, setTaskType] = useState('classification')
  const [targetColumn, setTargetColumn] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')

  // Auto-fetch columns when a data file is set
  useEffect(() => {
    if (!dataFile) return

    const fetchColumns = async () => {
      setLoading(true)
      setError('')
      try {
        const form = new FormData()
        form.append('data_file', dataFile)
        const res = await axios.post(`${API_BASE}/api/columns`, form)
        setColumns(res.data.columns || [])
        setPreview(res.data.preview || [])
        setTargetColumn((res.data.columns || [])[0] || '')
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Failed to read CSV columns')
        setColumns([])
        setPreview([])
      } finally {
        setLoading(false)
      }
    }

    fetchColumns()
  }, [dataFile])

  const handleModelChange = (file) => {
    setModelFile(file)
    setResults(null)
    setError('')
  }

  const handleDataChange = (file) => {
    setDataFile(file)
    setResults(null)
    setColumns([])
    setError('')
  }

  const handleNext = () => {
    setError('')
    if (currentStep === 0 && !modelFile) {
      setError('Please upload a model file first.')
      return
    }
    if (currentStep === 1 && !dataFile) {
      setError('Please upload a data CSV file first.')
      return
    }
    if (currentStep < 2) {
      setCurrentStep((s) => s + 1)
    }
  }

  const handleBack = () => {
    setError('')
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1)
    }
  }

  const handleEvaluate = async () => {
    if (!modelFile || !dataFile) {
      setError('Both model file and data file are required.')
      return
    }
    if ((taskType === 'classification' || taskType === 'regression') && !targetColumn) {
      setError('Please select a target column.')
      return
    }

    setLoading(true)
    setError('')
    setResults(null)

    try {
      const form = new FormData()
      form.append('model_file', modelFile)
      form.append('data_file', dataFile)
      form.append('task_type', taskType)
      if (taskType !== 'clustering') {
        form.append('target_column', targetColumn)
      }

      const res = await axios.post(`${API_BASE}/api/evaluate`, form)

      if (res.data.error) {
        setError(res.data.error)
      } else {
        setResults(res.data)
        setCurrentStep(3)
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Evaluation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setCurrentStep(0)
    setModelFile(null)
    setDataFile(null)
    setColumns([])
    setPreview([])
    setTaskType('classification')
    setTargetColumn('')
    setLoading(false)
    setResults(null)
    setError('')
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <span className="header-logo">⚙️</span>
            <div>
              <h1 className="header-title">ML Model Evaluator</h1>
              <p className="header-subtitle">Upload, evaluate, and visualize your machine learning models</p>
            </div>
          </div>
          {currentStep > 0 && (
            <button className="btn btn-ghost" onClick={handleReset}>
              Start Over
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="app-main">
        {currentStep < 3 && (
          <div className="step-indicator-wrap">
            <StepIndicator steps={STEPS.slice(0, 3)} currentStep={currentStep} />
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="error-banner" role="alert">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
            <button className="error-close" onClick={() => setError('')}>✕</button>
          </div>
        )}

        {/* Step 0: Upload Model */}
        {currentStep === 0 && (
          <div className="card step-card">
            <div className="card-header">
              <div className="step-badge">1</div>
              <div>
                <h2 className="card-title">Upload Your Model</h2>
                <p className="card-desc">Supported formats: .pkl, .h5, .keras, .pt, .pth, .onnx</p>
              </div>
            </div>
            <div className="card-body">
              <FileUpload
                label="Model File"
                accept=".pkl,.h5,.keras,.pt,.pth,.onnx"
                file={modelFile}
                onChange={handleModelChange}
                icon="🧠"
              />
              <div className="format-tags">
                {['.pkl', '.h5', '.keras', '.pt', '.pth', '.onnx'].map((ext) => (
                  <span key={ext} className="tag">{ext}</span>
                ))}
              </div>
            </div>
            <div className="card-footer">
              <button
                className="btn btn-primary"
                onClick={handleNext}
                disabled={!modelFile}
              >
                Next: Upload Data →
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Upload Data */}
        {currentStep === 1 && (
          <div className="card step-card">
            <div className="card-header">
              <div className="step-badge">2</div>
              <div>
                <h2 className="card-title">Upload Dataset</h2>
                <p className="card-desc">Upload a CSV file containing features and (optionally) labels</p>
              </div>
            </div>
            <div className="card-body">
              <FileUpload
                label="CSV Dataset"
                accept=".csv"
                file={dataFile}
                onChange={handleDataChange}
                icon="📊"
              />
              {loading && (
                <div className="inline-loading">
                  <div className="spinner spinner-sm" />
                  <span>Reading columns…</span>
                </div>
              )}
              {columns.length > 0 && !loading && (
                <div className="columns-preview">
                  <p className="preview-label">
                    <strong>{columns.length}</strong> columns detected
                  </p>
                  <div className="column-tags">
                    {columns.slice(0, 20).map((col) => (
                      <span key={col} className="tag">{col}</span>
                    ))}
                    {columns.length > 20 && (
                      <span className="tag tag-muted">+{columns.length - 20} more</span>
                    )}
                  </div>
                  {preview.length > 0 && (
                    <div className="preview-table-wrap">
                      <p className="preview-label">Data preview (first 5 rows)</p>
                      <div className="table-scroll">
                        <table className="preview-table">
                          <thead>
                            <tr>
                              {columns.map((col) => (
                                <th key={col}>{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {preview.map((row, i) => (
                              <tr key={i}>
                                {columns.map((col) => (
                                  <td key={col}>{row[col]}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="card-footer card-footer-between">
              <button className="btn btn-secondary" onClick={handleBack}>
                ← Back
              </button>
              <button
                className="btn btn-primary"
                onClick={handleNext}
                disabled={!dataFile || loading}
              >
                Next: Configure →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Configure */}
        {currentStep === 2 && (
          <div className="card step-card">
            <div className="card-header">
              <div className="step-badge">3</div>
              <div>
                <h2 className="card-title">Configure Evaluation</h2>
                <p className="card-desc">Select the evaluation task and target column</p>
              </div>
            </div>
            <div className="card-body">
              <div className="config-section">
                <h3 className="section-label">Task Type</h3>
                <TaskSelector value={taskType} onChange={setTaskType} />
              </div>

              {taskType !== 'clustering' && (
                <div className="config-section">
                  <ColumnSelector
                    columns={columns}
                    value={targetColumn}
                    onChange={setTargetColumn}
                    label="Target Column"
                  />
                </div>
              )}

              <div className="config-summary">
                <div className="summary-row">
                  <span className="summary-key">Model:</span>
                  <span className="summary-val">{modelFile?.name}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-key">Dataset:</span>
                  <span className="summary-val">{dataFile?.name}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-key">Task:</span>
                  <span className="summary-val summary-val-capitalize">{taskType}</span>
                </div>
                {taskType !== 'clustering' && targetColumn && (
                  <div className="summary-row">
                    <span className="summary-key">Target:</span>
                    <span className="summary-val">{targetColumn}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="card-footer card-footer-between">
              <button className="btn btn-secondary" onClick={handleBack}>
                ← Back
              </button>
              <button
                className="btn btn-primary btn-evaluate"
                onClick={handleEvaluate}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner spinner-sm spinner-white" />
                    Evaluating…
                  </>
                ) : (
                  '🚀 Run Evaluation'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {currentStep === 3 && results && (
          <div className="results-container">
            <div className="results-header">
              <div>
                <h2 className="results-title">Evaluation Results</h2>
                <p className="results-subtitle">
                  <span className="badge badge-task">{taskType}</span>
                  {taskType !== 'clustering' && (
                    <span className="badge badge-column">Target: {targetColumn}</span>
                  )}
                </p>
              </div>
              <button className="btn btn-secondary" onClick={handleReset}>
                New Evaluation
              </button>
            </div>
            <Results results={results} taskType={taskType} />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>ML Model Evaluator • Supports sklearn, Keras, PyTorch, ONNX</p>
      </footer>
    </div>
  )
}
