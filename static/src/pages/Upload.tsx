import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosProgressEvent } from 'axios';
import { useUploadStatement } from '../hooks/uploadStatement';
import { useAuth } from '../hooks/useAuth';

const ACCEPT = '.pdf,.csv,.png,application/pdf,text/csv,image/png';

export default function Upload() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const upload = useUploadStatement();

  function pickFile() {
    inputRef.current?.click();
  }

  function reset() {
    setProgress(0);
    setError(null);
  }

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];

    // Basic client-side guard; server must still validate types.
    const ok =
      file.type === 'application/pdf' ||
      file.type === 'text/csv' ||
      file.type === 'image/png' ||
      file.name.toLowerCase().endsWith('.pdf') ||
      file.name.toLowerCase().endsWith('.csv') ||
      file.name.toLowerCase().endsWith('.png');
    if (!ok) {
      setError('Only PDF, CSV, or PNG files are allowed.');
      return;
    }

    reset();
    upload.mutate(
      {
        file,
        onUploadProgress: (evt: AxiosProgressEvent) => {
          if (!evt.total) return; // some browsers may not provide total
          const pct = Math.round((evt.loaded / evt.total) * 100);
          setProgress(pct);
        },
      },
      {
        onSuccess: (data) => {
          // Navigate to reports page and open the new report
          navigate('/reports');
          // Set a timeout to allow the reports page to load, then trigger opening the new report
          setTimeout(() => {
            // Dispatch a custom event with the new statement ID
            window.dispatchEvent(new CustomEvent('openNewReport', { 
              detail: { statementId: data.id || data.statementId } 
            }));
          }, 100);
        },
        onError: (e: any) => {
          setError(e?.message ?? 'Upload failed. Please try again.');
        },
      }
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col h-screen sticky top-0">
        {/* Logo/Title */}
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <h1 className="text-xl font-bold text-gray-900">Expense Assistant</h1>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto min-h-0">
          <ul className="space-y-2">
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                onClick={() => navigate('/dashboard')}
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v1H8V5z" />
                </svg>
                Dashboard
              </button>
            </li>
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 font-medium"
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Upload Statement
              </button>
            </li>
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                onClick={() => navigate('/reports')}
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Reports
              </button>
            </li>
            <li>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <svg className="inline-block w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Settings
              </button>
            </li>
          </ul>
        </nav>

        {/* User Info & Logout at Bottom */}
        <div className="p-4 border-t border-gray-200 flex-shrink-0">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.email || 'user@example.com'}
              </p>
            </div>
          </div>
          <button
            className="w-full flex items-center justify-center px-4 py-2 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            onClick={logout}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Log out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <div className="mx-auto max-w-3xl flex flex-col gap-6">
          <header>
            <h1 className="text-2xl font-semibold">Upload a Statement</h1>
            <p className="mt-1 text-sm text-gray-600">
              Drag & drop your credit-card statement (PDF, CSV, or PNG), or choose a file.
            </p>
          </header>

          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              // Prefer DataTransferItemList when present, else .files
              const items = e.dataTransfer.items;
              if (items && items.length > 0) {
                const file = items[0].getAsFile();
                handleFiles(file ? ({ 0: file, length: 1 } as any) : null);
              } else {
                handleFiles(e.dataTransfer.files);
              }
            }}
            className={[
              'flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition min-h-96',
              isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300',
            ].join(' ')}
            onClick={pickFile}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && pickFile()}
            aria-label="Upload a PDF or CSV file"
          >
            <div className="text-center">
              <div className="text-lg font-medium">Drop file here</div>
              <div className="mt-1 text-sm text-gray-600">or click to choose</div>
              <div className="mt-3 text-xs text-gray-500">
                Accepted: PDF, CSV, PNG
              </div>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>

          {/* Progress & errors */}
          {upload.isPending && (
            <div className="w-full">
              <div className="mb-1 text-sm text-gray-700">Uploading… {progress}%</div>
              <div className="h-2 w-full overflow-hidden rounded bg-gray-200">
                <div
                  className="h-2 rounded bg-indigo-600 transition-[width]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {upload.isSuccess && !upload.isPending && (
            <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              Upload complete. Processing…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
