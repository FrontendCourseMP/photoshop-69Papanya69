import { useState } from 'react'
import './App.css'
import { FileUpload } from './components/FileUpload'
import { Canvas } from './components/Canvas'
import { Export } from './components/Export'
import { StatusBar } from './components/StatusBar'
import type { ImageData } from './utils'

function App() {
  const [imageData, setImageData] = useState<ImageData | null>(null)
  const [error, setError] = useState<string>('')

  return (
    <div className="app">
      <header className="app-header">
        <h1><i className="fas fa-image"></i> Image Editor</h1>
        <p>GB7 • PNG • JPG</p>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError('')}><i className="fas fa-times"></i></button>
        </div>
      )}

      <div className="main-container">
        <aside className="sidebar">
          <div className="sidebar-section">
            <h2><i className="fas fa-folder-open"></i> Open</h2>
            <FileUpload
              onImageLoaded={setImageData}
              onError={setError}
            />
          </div>

          {imageData && (
            <div className="sidebar-section">
              <h2><i className="fas fa-download"></i> Export</h2>
              <Export imageData={imageData} />
            </div>
          )}
        </aside>

        <div className="canvas-wrapper">
          <Canvas imageData={imageData} />
        </div>
      </div>

      <StatusBar imageData={imageData} />
    </div>
  )
}

export default App
