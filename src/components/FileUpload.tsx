import { useState } from 'react';
import { Upload, X, CheckCircle } from 'lucide-react';
import Papa from 'papaparse';

interface FileUploadProps {
  onFileSelect: (data: any[], headers: string[]) => void;
  accept?: string;
  maxSize?: number; // in MB
}

export default function FileUpload({ onFileSelect, accept = '.csv', maxSize = 10 }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (file: File): boolean => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Only CSV files are supported');
      return false;
    }
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size exceeds ${maxSize}MB limit`);
      return false;
    }
    return true;
  };

  const processFile = (file: File) => {
    setProcessing(true);
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError(`CSV parsing error: ${results.errors[0].message}`);
          setProcessing(false);
          return;
        }

        const headers = results.meta.fields || [];
        const data = results.data as any[];

        if (data.length === 0) {
          setError('CSV file is empty or contains no valid data');
          setProcessing(false);
          return;
        }

        onFileSelect(data, headers);
        setProcessing(false);
      },
      error: (err: Error) => {
        setError(`Failed to parse CSV: ${err.message}`);
        setProcessing(false);
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        processFile(file);
      }
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        processFile(file);
      }
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setError(null);
  };

  const handleContainerClick = () => {
    if (!selectedFile) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = accept;
      input.onchange = (e) => {
        const target = e.target as HTMLInputElement;
        if (target.files && target.files.length > 0) {
          const file = target.files[0];
          if (validateFile(file)) {
            setSelectedFile(file);
            processFile(file);
          }
        }
      };
      input.click();
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleContainerClick}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
          dragActive
            ? 'border-accent-blue bg-accent-blue/5'
            : selectedFile
            ? 'border-accent-green bg-accent-green/5'
            : 'border-navy-600 hover:border-accent-blue hover:bg-navy-700/30'
        }`}
      >
        {selectedFile ? (
          <div className="flex items-center justify-center gap-3">
            <CheckCircle className="w-8 h-8 text-accent-green" />
            <div className="text-left">
              <p className="text-sm font-medium text-white">{selectedFile.name}</p>
              <p className="text-xs text-gray-400">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              className="ml-4 p-1 rounded hover:bg-navy-600 transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        ) : processing ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-accent-blue border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-gray-300">Processing CSV...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-accent-blue/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-accent-blue" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">
                Drop your CSV file here or <span className="text-accent-blue">browse</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Supports CSV files up to {maxSize}MB
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-accent-red/5 border border-accent-red/20">
          <p className="text-xs text-accent-red">{error}</p>
        </div>
      )}

      <div className="p-3 rounded-lg bg-navy-700/30 border border-navy-600">
        <p className="text-xs text-gray-400 font-medium mb-2">Supported Data Formats:</p>
        <div className="flex flex-wrap gap-2">
          <span className="px-2 py-1 text-[10px] rounded bg-accent-blue/10 text-accent-blue">Sensor Readings</span>
          <span className="px-2 py-1 text-[10px] rounded bg-accent-green/10 text-accent-green">Maintenance Logs</span>
          <span className="px-2 py-1 text-[10px] rounded bg-accent-amber/10 text-accent-amber">Threat Reports</span>
          <span className="px-2 py-1 text-[10px] rounded bg-accent-purple/10 text-accent-purple">Inspection Data</span>
        </div>
      </div>
    </div>
  );
}
