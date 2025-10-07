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
  onFlipBoard: () => void;
  boardFlipped: boolean;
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
  onFlipBoard,
  boardFlipped,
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
      className={`px-3 py-1.5 text-sm rounded font-medium transition ${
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
    <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center gap-3 flex-wrap">
      {/* Drawing Tools Group */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500 uppercase tracking-wide mr-1">Tools</span>
        {toolButton('select', 'Select', 'V')}
        {toolButton('freehand', 'Draw', 'D')}
        {toolButton('pass', 'Pass', 'P')}
        {toolButton('run', 'Run', 'R')}
      </div>

      <div className="w-px h-8 bg-gray-600" />

      {/* Edit Actions Group */}
      <div className="flex items-center gap-2">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="px-3 py-1.5 text-sm rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
        >
          Undo
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="px-3 py-1.5 text-sm rounded bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          title="Redo (Ctrl+Y)"
          aria-label="Redo"
        >
          Redo
        </button>
        <button
          onClick={onClear}
          className="px-3 py-1.5 text-sm rounded bg-red-700/80 text-white hover:bg-red-600 transition"
          aria-label="Clear all drawings"
        >
          Clear
        </button>
      </div>

      <div className="w-px h-8 bg-gray-600" />

      {/* File Actions Group */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500 uppercase tracking-wide mr-1">Export</span>
        <button
          onClick={onExportJSON}
          className="px-3 py-1.5 text-sm rounded bg-green-700/80 text-white hover:bg-green-600 transition"
          aria-label="Export to JSON"
        >
          JSON
        </button>
        <button
          onClick={onExportPNG}
          className="px-3 py-1.5 text-sm rounded bg-green-700/80 text-white hover:bg-green-600 transition"
          aria-label="Export to PNG"
        >
          PNG
        </button>
        <button
          onClick={handleImport}
          className="px-3 py-1.5 text-sm rounded bg-blue-700/80 text-white hover:bg-blue-600 transition"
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

      <div className="w-px h-8 bg-gray-600" />

      {/* Flip Board Button */}
      <button
        onClick={onFlipBoard}
        className={`px-3 py-1.5 text-sm rounded flex items-center gap-2 transition ${
          boardFlipped
            ? 'bg-blue-600 text-white'
            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        }`}
        title="Rotate board 180° to view from opposite end"
        aria-label="Flip board"
        aria-pressed={boardFlipped}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Flip
      </button>

      {/* Board Name - moved to right side, smaller */}
      <div className="ml-auto">
        <input
          type="text"
          value={boardName}
          onChange={(e) => onBoardNameChange(e.target.value)}
          className="bg-gray-700/50 text-sm text-white px-3 py-1.5 rounded border border-gray-600 focus:outline-none focus:border-blue-500 w-48"
          placeholder="Board name"
          aria-label="Board name"
        />
      </div>
    </div>
  );
};
