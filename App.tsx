import React, { useState } from 'react';
import { ParticleCanvas } from './components/ParticleCanvas';
import { VisualMode } from './types';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [activeText, setActiveText] = useState('REACT');
  const [mode, setMode] = useState<VisualMode>('sphere');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) {
      setError("Please enter some text");
      return;
    }
    setError('');
    setActiveText(inputText.toUpperCase());
    setMode('text');
  };

  const handleReset = () => {
    setMode('sphere');
    setInputText('');
    setError('');
  };

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden font-sans selection:bg-cyan-500 selection:text-white">
      {/* Background Particle Canvas */}
      <ParticleCanvas text={activeText} mode={mode} />

      {/* UI Overlay */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-full max-w-md px-4 z-10">

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 bg-slate-800/80 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-2xl transition-all duration-500 hover:border-cyan-500/50"
        >
          <div className="flex justify-between items-center mb-1">
            <div>
              <h1 className="text-cyan-400 text-xs font-bold uppercase tracking-widest">
                Particle Controller
              </h1>
              <p className="text-slate-500 text-xs">
                Hover over the particles to interact.
              </p>
            </div>
            <span className="text-slate-500 text-[10px] uppercase tracking-wider">
              Status: {mode}
            </span>
          </div>

          <div className="relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text..."
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              maxLength={20}
            />
            {error && (
              <p className="absolute -bottom-5 left-0 text-red-400 text-xs">{error}</p>
            )}
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="submit"
              className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors shadow-lg shadow-cyan-900/50"
            >
              Morph to Text
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium rounded-lg transition-colors border border-slate-600"
            >
              Reset Sphere
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-500 text-xs">
            Made by <span><a href="https://ivanthedev.pro" target="_blank">Ivan the Dev</a></span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;