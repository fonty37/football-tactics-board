import React, { useRef } from 'react';
import type { DrawingToolType } from '../types';

interface TopBarProps {
  selectedTool: DrawingToolType;
  onToolChange: (tool: DrawingToolType) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onExportJSON: () => void;
  onExportPNG: () => void;
  onImportJSON: (json: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  boardName: string;
  onBoardNameChange: (name: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  selectedTool,
  onToolChange,
  onUndo,
  onRedo,
  onClear,
  onExportJSON,
  onExportPNG,
  onImportJSON,
  canUndo,
  canRedo,
  boardName,
  onBoardNameChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const json = event.target?.result as string;
      onImportJSON(json);
    };
    reader.readAsText(file);
  };

  const toolButton = (tool: DrawingToolType, label: string, shortcut: string) => (
    <button
      onClick={() => onToolChange(tool)}
      className={`px-4 py-2 rounded font-medium transition ${
        selectedTool === tool
          ? 'bg-blue-600 text-white'
          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
      }`}
      title={`${label} (${shortcut})`}
      aria-label={`${label} tool`}
      aria-pressed={selectedTool === tool}
    >
      {label}
    </button>
  );

  return (
    <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center gap-4 flex-wrap">
      {/* Board name */}
      <input
        type="text"
        value={boardName}
        onChange={(e) => onBoardNameChange(e.target.value)}
        className="bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
        placeholder="Board name"
        aria-label="Board name"
      />

      <div className="w-px h-8 bg-gray-600" />

      {/* Drawing tools */}
      <div className="flex gap-2">
        {toolButton('select', 'Select', 'V')}
        {toolButton('freehand', 'Draw', 'D')}
        {toolButton('pass', 'Pass', 'P')}
        {toolButton('run', 'Run', 'R')}
      </div>

      <div className="w-px h-8 bg-gray-600" />

      {/* Undo/Redo */}
      <div className="flex gap-2">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="px-4 py-2 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
        >
          Undo
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="px-4 py-2 rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Redo (Ctrl+Y)"
          aria-label="Redo"
        >
          Redo
        </button>
        <button
          onClick={onClear}
          className="px-4 py-2 rounded bg-red-700 text-white hover:bg-red-600"
          aria-label="Clear all drawings"
        >
          Clear
        </button>
      </div>

      <div className="w-px h-8 bg-gray-600" />

      {/* Export/Import */}
      <div className="flex gap-2">
        <button
          onClick={onExportJSON}
          className="px-4 py-2 rounded bg-green-700 text-white hover:bg-green-600"
          aria-label="Export to JSON"
        >
          Export JSON
        </button>
        <button
          onClick={onExportPNG}
          className="px-4 py-2 rounded bg-green-700 text-white hover:bg-green-600"
          aria-label="Export to PNG"
        >
          Export PNG
        </button>
        <button
          onClick={handleImport}
          className="px-4 py-2 rounded bg-blue-700 text-white hover:bg-blue-600"
          aria-label="Import from JSON"
        >
          Import
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
