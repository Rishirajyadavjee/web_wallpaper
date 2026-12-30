import React, { useState } from 'react';
import { Check, Copy, Edit3, Plus, Save, Trash2 } from 'lucide-react';
import { useSettings } from '../../store/settingsStore';

export const PresetsManager: React.FC = () => {
  const {
    settings,
    saveNewPreset,
    updatePreset,
    renamePreset,
    duplicatePreset,
    deletePreset,
    applyPreset,
  } = useSettings();

  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    saveNewPreset(newName);
    setNewName('');
  };

  const startRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const commitRename = (id: string) => {
    if (editingName.trim()) {
      renamePreset(id, editingName.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-white">Saved Presets</h3>
        <p className="text-xs text-slate-400">
          Create unlimited eye styles, duplicate, rename, or update anytime
        </p>
      </div>

      {/* Create New Preset */}
      <form onSubmit={handleSaveNew} className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New preset name..."
          className="flex-1 px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Save
        </button>
      </form>

      {/* Preset List */}
      <div className="space-y-2">
        {settings.presets.map((preset) => {
          const isActive = settings.activePresetId === preset.id;
          const isEditing = editingId === preset.id;

          return (
            <div
              key={preset.id}
              className={`p-3 rounded-xl border transition-all ${
                isActive
                  ? 'bg-cyan-500/12 border-cyan-400/60'
                  : 'bg-white/[0.03] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {/* Color swatch */}
                  <div
                    className="w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center"
                    style={{
                      backgroundColor: preset.eye.eyeColor,
                      borderColor: preset.eye.eyeOutline,
                    }}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: preset.eye.irisColor }}
                    />
                  </div>

                  {isEditing ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(preset.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      autoFocus
                      className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-black/50 border border-cyan-400 text-xs text-white focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-xs font-semibold text-white truncate">
                        {preset.name}
                      </div>
                      <div className="text-[10px] text-slate-400 capitalize">
                        {preset.eye.shape}
                        {preset.emotion ? ` • ${preset.emotion}` : ''}
                      </div>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => commitRename(preset.id)}
                      className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                      title="Confirm rename"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          updatePreset(preset.id, {
                            eye: { ...settings.eye },
                            emotion: settings.emotion.currentEmotion,
                          })
                        }
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-cyan-300 transition-colors"
                        title="Overwrite with current eye"
                      >
                        <Save className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startRename(preset.id, preset.name)}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                        title="Rename preset"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicatePreset(preset.id)}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                        title="Duplicate preset"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePreset(preset.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete preset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
