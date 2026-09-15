import * as React from 'react';
import { AutomataEngine, type BatchLineResultDto } from 'mk-automata-lib';
import { UploadCloud, X } from 'lucide-react';

interface BatchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportLines: (regexes: string[]) => void;
}

// dialogo modal oscuro para carga masiva de expresiones regulares por lote
export function BatchDialog({ open, onOpenChange, onImportLines }: BatchDialogProps) {
  const [content, setContent] = React.useState('(a|b)*abb\na*\na|b\n(0|1)*00');
  const [results, setResults] = React.useState<BatchLineResultDto[]>([]);

  if (!open) return null;

  const handleProcess = () => {
    const res = AutomataEngine.processBatch(content);
    setResults(res);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setContent(text);
      setResults(AutomataEngine.processBatch(text));
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    const validLines = results.filter((r) => r.isValidRegex).map((r) => r.regex);
    if (validLines.length > 0) {
      onImportLines(validLines);
      onOpenChange(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg rounded-2xl border border-[#232731] bg-[#0c0d12] p-6 shadow-2xl font-mono text-slate-100">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1 pb-2">
          <h2 className="text-base font-bold text-white">Procesamiento por Lotes</h2>
          <p className="text-xs text-slate-400">
            Ingresa o carga un archivo de texto con una expresión regular por línea.
          </p>
        </div>

        <div className="space-y-3 my-3">
          <div className="flex items-center justify-between">
            <label className="text-xs text-slate-400">Contenido del archivo:</label>
            <label className="text-xs text-amber-400 hover:underline cursor-pointer flex items-center gap-1">
              <UploadCloud className="w-3.5 h-3.5" /> Subir archivo .txt
              <input type="file" accept=".txt" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-[#1f222b] bg-[#07080a] p-3 text-xs text-slate-100 placeholder:text-slate-600 focus:border-slate-500 focus:outline-none"
            placeholder="(a|b)*abb&#10;a*&#10;a|b"
          />

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={handleProcess}
              className="rounded-lg border border-[#232731] bg-[#141620] hover:bg-[#1c202c] px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer"
            >
              Analizar Lote
            </button>

            {results.length > 0 && (
              <span className="text-xs text-slate-400">
                {results.filter((r) => r.isValidRegex).length} válidas de {results.length} líneas
              </span>
            )}
          </div>

          {results.length > 0 && (
            <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-lg border border-[#1e222b] p-2 bg-[#07080a]">
              {results.map((r) => (
                <div key={r.lineNumber} className="flex items-center justify-between text-xs py-1 px-1 border-b border-[#161820] last:border-0">
                  <span className="text-slate-500">Línea {r.lineNumber}:</span>
                  <span className="font-medium truncate max-w-[200px] text-slate-200">{r.regex}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] ${
                      r.isValidRegex
                        ? 'border border-emerald-800 bg-emerald-950/40 text-emerald-400'
                        : 'border border-red-800 bg-red-950/40 text-red-400'
                    }`}
                  >
                    {r.isValidRegex ? 'Válida' : 'Inválida'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-4 pt-2 border-t border-[#181a22]">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-lg border border-[#232731] bg-[#141620] hover:bg-[#1c202c] px-3.5 py-1.5 text-xs text-slate-300 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={!results.some((r) => r.isValidRegex)}
            className="rounded-lg bg-white hover:bg-slate-200 text-black font-semibold px-4 py-1.5 text-xs transition-colors cursor-pointer disabled:opacity-40"
          >
            Agregar celdas al notebook
          </button>
        </div>
      </div>
    </div>
  );
}
