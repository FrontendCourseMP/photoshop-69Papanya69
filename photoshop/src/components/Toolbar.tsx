import React from 'react';
import './Toolbar.css';

export type ToolType = 'pointer' | 'colorpicker' | 'none';

interface ToolbarProps {
  activeTool: ToolType;
  onToolSelect: (tool: ToolType) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onToolSelect }) => {
  const tools = [
    {
      id: 'pointer' as ToolType,
      icon: 'fas fa-arrow-pointer',
      label: 'Selection',
      tooltip: 'Selection Tool (V)',
    },
    {
      id: 'colorpicker' as ToolType,
      icon: 'fas fa-eyedropper',
      label: 'Color Picker',
      tooltip: 'Color Picker Tool (I)',
    },
  ];

  return (
    <aside className="toolbar">
      <div className="toolbar-header">
        <i className="fas fa-toolbox"></i>
        <span>Tools</span>
      </div>

      <div className="toolbar-tools">
        {tools.map((tool) => (
          <button
            key={tool.id}
            className={`tool-button ${activeTool === tool.id ? 'active' : ''}`}
            onClick={() => onToolSelect(tool.id)}
            title={tool.tooltip}
          >
            <i className={tool.icon}></i>
            <span className="tool-label">{tool.label}</span>
          </button>
        ))}
      </div>

      <div className="toolbar-divider"></div>

      <div className="toolbar-section">
        <h3><i className="fas fa-circle"></i> Color</h3>
        <div className="color-preview">
          <div className="color-box foreground" title="Foreground color"></div>
          <div className="color-box background" title="Background color"></div>
        </div>
      </div>
    </aside>
  );
};
