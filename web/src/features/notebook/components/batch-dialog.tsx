import * as React from 'react';
import { AutomataEngine, type BatchLineResultDto } from 'mk-automata-lib';
import { Button } from '@/components/ui/button';
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { UploadCloud } from 'lucide-react';

interface BatchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportLines: (regexes: string[]) => void;
}

// dialogo para carga masiva de expresiones regulares por lote
export function BatchDialog({ open, onOpenChange, onImportLines }: BatchDialogProps) {
  const [content, setContent] = React.useState('(a|b)*abb\na*\na|b\n(0|1)*00');
  const [results, setResults] = React.useState<BatchLineResultDto[]>([]);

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>Procesamiento por Lotes</DialogTitle>
        <DialogDescription>
          Ingresa o carga un archivo de texto con una expresión regular por línea para procesamiento masivo.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3 my-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Contenido del archivo:</label>
          <label className="text-xs font-medium text-primary hover:underline cursor-pointer flex items-center gap-1">
            <UploadCloud className="w-3.5 h-3.5" /> Subir archivo .txt
            <input type="file" accept=".txt" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          className="w-full rounded-md border border-input bg-transparent p-2 text-xs font-mono shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="(a|b)*abb&#10;a*&#10;a|b"
        />

        <div className="flex justify-between items-center">
          <Button variant="secondary" size="sm" onClick={handleProcess}>
            Analizar Lote
          </Button>

          {results.length > 0 && (
            <span className="text-xs text-muted-foreground">
              {results.filter((r) => r.isValidRegex).length} válidas de {results.length} líneas
            </span>
          )}
        </div>

        {results.length > 0 && (
          <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-md border p-2 bg-muted/20">
            {results.map((r) => (
              <div key={r.lineNumber} className="flex items-center justify-between text-xs py-0.5">
                <span className="font-mono text-muted-foreground">Línea {r.lineNumber}:</span>
                <span className="font-mono font-medium truncate max-w-[200px]">{r.regex}</span>
                <Badge variant={r.isValidRegex ? 'success' : 'destructive'} className="text-[10px]">
                  {r.isValidRegex ? 'Válida' : 'Inválida'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button size="sm" onClick={handleImport} disabled={!results.some((r) => r.isValidRegex)}>
          Agregar celdas al cuaderno
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
