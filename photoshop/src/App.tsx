import { useState } from 'react'
import './App.css'
import { Header } from './components/Header'
import { Toolbar, type ToolType } from './components/Toolbar'
import { FileUpload } from './components/FileUpload'
import { Canvas } from './components/Canvas'
import { ChannelsPanel } from './components/ChannelsPanel'
import { ColorInfo } from './components/ColorInfo'
import { Export } from './components/Export'
import { StatusBar } from './components/StatusBar'
import type { ImageData } from './utils'

function App() {
  const [imageData, setImageData] = useState<ImageData | null>(null)
  const [error, setError] = useState<string>('')
  const [activeTool, setActiveTool] = useState<ToolType>('pointer')
  const [activeChannels, setActiveChannels] = useState({
    r: true,
    g: true,
    b: true,
    a: true,
  })
  const [colorInfo, setColorInfo] = useState<{
    color: { r: number; g: number; b: number; a?: number } | null
    x: number | null
    y: number | null
  }>({ color: null, x: null, y: null })
  const [showColorInfo, setShowColorInfo] = useState(false)

  const handlePixelClick = (x: number, y: number, color: { r: number; g: number; b: number; a?: number }) => {
    setColorInfo({ color, x, y })
    setShowColorInfo(true)
  }

  return (
    <div className="app">
      <Header />

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError('')}><i className="fas fa-times"></i></button>
        </div>
      )}

      <div className="main-layout">
        <Toolbar activeTool={activeTool} onToolSelect={setActiveTool} />

        <div className="workspace">
          {/* Left Panel - File Operations */}
          <aside className="left-panel">
            <div className="panel-section">
              <h2><i className="fas fa-folder-open"></i> Open</h2>
              <FileUpload
                onImageLoaded={setImageData}
                onError={setError}
              />
            </div>

            {imageData && (
              <div className="panel-section">
                <h2><i className="fas fa-download"></i> Export</h2>
                <Export imageData={imageData} />
              </div>
            )}
          </aside>

          {/* Center - Canvas */}
          <div className="canvas-area">
            <Canvas
              imageData={imageData}
              activeChannels={activeChannels}
              activeTool={activeTool}
              onPixelClick={handlePixelClick}
            />
          </div>

          {/* Right Panel - Channels */}
          {imageData && (
            <aside className="right-panel">
              <ChannelsPanel
                imageData={imageData}
                activeChannels={activeChannels}
                onChannelsChange={setActiveChannels}
              />
            </aside>
          )}
        </div>
      </div>

      <StatusBar imageData={imageData} />

      <ColorInfo
        color={colorInfo.color}
        x={colorInfo.x}
        y={colorInfo.y}
        visible={showColorInfo}
        onClose={() => setShowColorInfo(false)}
      />
    </div>
  )
}

export default App
