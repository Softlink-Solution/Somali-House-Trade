'use client';

import * as React from 'react';
import { UploadSimple, File, X, CircleNotch } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

export interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  value?: File[];
  onChange?: (files: File[]) => void;
  disabled?: boolean;
  label?: string;
  hint?: string;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileUpload({ accept, multiple, maxSizeMB = 500, value = [], onChange, disabled, label = 'Drop files here or click to browse', hint }: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list).filter((f) => f.size <= maxSizeMB * 1024 * 1024);
    onChange?.(multiple ? [...value, ...incoming] : incoming.slice(0, 1));
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        className={cn(
          'flex w-full flex-col items-center justify-center gap-2 rounded-(--radius-card) border-2 border-dashed px-6 py-10 text-center transition-all',
          dragging ? 'border-blue bg-tint-blue' : 'border-border bg-card hover:border-blue/50 hover:bg-shell/50',
          disabled && 'pointer-events-none opacity-50',
        )}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-tint-blue text-blue">
          <UploadSimple className="h-6 w-6" weight="duotone" />
        </span>
        <span className="text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }}
      />
      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5">
              <File className="h-5 w-5 shrink-0 text-blue" weight="duotone" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{f.name}</p>
                <p className="text-xs text-muted">{formatSize(f.size)}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                onClick={() => onChange?.(value.filter((_, j) => j !== i))}
                className="rounded-md p-1.5 text-muted transition-colors hover:bg-shell hover:text-red"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {disabled && <CircleNotch className="h-4 w-4 animate-spin text-muted" />}
    </div>
  );
}

export { FileUpload };
