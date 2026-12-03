import React, { useRef, useState } from 'react';
import { FileText, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import type { AttachmentItem } from '../types/packora';
import { trackEvent } from '../lib/analytics';

const ACCEPTED_EXTENSIONS = '.pdf,.ai,.cdr,.png,.jpg,.jpeg,.svg';
const MAX_FILES = 5;
const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20 MB per file

async function buildCompressedPreview(file: File): Promise<string> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return '';
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        resolve(dataUrl.length <= 135000 ? dataUrl : '');
      };
      img.onerror = () => resolve('');
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface FileUploadFieldProps {
  files: AttachmentItem[];
  onChange: (files: AttachmentItem[]) => void;
  label?: string;
  helperText?: string;
}

export function FileUploadField({
  files,
  onChange,
  label = 'Upload Artwork or Reference Images',
  helperText = 'Accepted formats: PDF, AI, CDR, PNG, JPG, JPEG, SVG (up to 5 files, max 20 MB each).',
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    setError('');
    if (files.length + selected.length > MAX_FILES) {
      setError(`You can attach up to ${MAX_FILES} files per enquiry.`);
      return;
    }

    setProcessing(true);
    try {
      const nextItems: AttachmentItem[] = [];
      for (const file of selected) {
        if (file.size > MAX_FILE_BYTES) {
          setError(`"${file.name}" exceeds the 20 MB file limit.`);
          continue;
        }
        const previewDataUrl = await buildCompressedPreview(file);
        nextItems.push({
          name: file.name,
          size: file.size,
          mimeType: file.type || 'application/octet-stream',
          previewDataUrl,
        });
      }

      if (nextItems.length > 0) {
        onChange([...files, ...nextItems]);
        trackEvent('artwork_uploaded', { file_count: nextItems.length });
      }
    } finally {
      setProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleRemove = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-[#202522]">{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        className="border border-dashed border-[#C7C1B5] hover:border-[#202522] bg-[#FAF8F4] rounded-xl p-6 text-center transition-colors cursor-pointer"
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS}
          multiple
          onChange={handleFileSelect}
          className="hidden"
          aria-label={label}
        />
        <div className="w-10 h-10 rounded-lg bg-white border border-[#E5E1D8] flex items-center justify-center mx-auto mb-3 text-[#202522]">
          <Upload className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-[#202522]">
          {processing ? 'Processing files...' : 'Click to choose artwork or reference photos'}
        </p>
        <p className="text-xs text-[#5C615A] mt-1">{helperText}</p>
      </div>

      {error && (
        <p className="text-xs text-red-700 font-medium" role="alert">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-3 p-3 bg-white border border-[#E5E1D8] rounded-lg"
            >
              <div className="flex items-center gap-3 min-w-0">
                {file.previewDataUrl ? (
                  <img
                    src={file.previewDataUrl}
                    alt={file.name}
                    className="w-11 h-11 rounded object-cover border border-[#E5E1D8] shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded bg-[#F7F5EF] border border-[#E5E1D8] flex items-center justify-center text-[#5C615A] shrink-0">
                    {file.mimeType.startsWith('image/') ? (
                      <ImageIcon className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#202522] truncate">{file.name}</p>
                  <p className="text-xs text-[#5C615A] font-mono tabular-nums">
                    {formatBytes(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-2 text-[#5C615A] hover:text-red-700 transition-colors cursor-pointer shrink-0"
                aria-label={`Remove ${file.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
