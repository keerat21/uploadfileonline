'use client';

import { useState, FormEvent, ChangeEvent } from 'react';

interface UploadResponse {
  success: boolean;
  message: string;
  file?: {
    filename: string;
    url: string;
    size: number;
    type: string;
  };
  error?: string;
}

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<UploadResponse | null>(null);
  const [userId, setUserId] = useState('');
  const [project, setProject] = useState('');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResult(null);
      setProgress(0);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedFile) {
      alert('Please select a file');
      return;
    }

    setUploading(true);
    setProgress(0);
    setResult(null);

    try {
      console.log("Hello");
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (userId) formData.append('userId', userId);
      if (project) formData.append('project', project);

      // Simulate progress (in real app, you'd use XMLHttpRequest or fetch with progress tracking)
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      console.log("response", response);

      clearInterval(progressInterval);
      setProgress(100);

      const data: UploadResponse = await response.json();
      console.log("data", data);
      if (response.ok && data.success) {
        setResult(data);
        setSelectedFile(null);
        console.log("data", data);
        // Reset file input
        const fileInput = document.getElementById('file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setResult({ success: false, message: 'Upload failed', error: data.error || 'Upload failed' });
        console.log("data", data);
      }
    } catch (error) {
      console.log("error", error);
      setResult({
        success: false,
        message: 'Upload failed',
        error: error instanceof Error ? error.message : 'Network error',
      });
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 2000);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="w-full max-w-2xl px-6 py-12">
        <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-zinc-900">
          <h1 className="mb-6 text-3xl font-bold text-black dark:text-zinc-50">
            File Upload
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Input */}
            <div>
              <label
                htmlFor="file-input"
                className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Select File
              </label>
              <input
                id="file-input"
                type="file"
                onChange={handleFileChange}
                className="block w-full text-sm text-zinc-500 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-zinc-700 hover:file:bg-zinc-200 dark:file:bg-zinc-800 dark:file:text-zinc-300"
                disabled={uploading}
              />
              {selectedFile && (
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            {/* Optional: User ID */}
            <div>
              <label
                htmlFor="userId"
                className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                User ID (Optional)
              </label>
              <input
                id="userId"
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50"
                placeholder="Enter user ID"
                disabled={uploading}
              />
            </div>

            {/* Optional: Project */}
            <div>
              <label
                htmlFor="project"
                className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Project (Optional)
              </label>
              <input
                id="project"
                type="text"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50"
                placeholder="Enter project name"
                disabled={uploading}
              />
            </div>

            {/* Upload Button */}
            <button
              type="submit"
              disabled={!selectedFile || uploading}
              className="w-full rounded-md bg-black px-6 py-3 text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </form>

          {/* Progress Bar */}
          {uploading && (
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm text-zinc-600 dark:text-zinc-400">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                <div
                  className="h-full bg-black transition-all duration-300 dark:bg-zinc-50"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Success Message */}
          {result?.success && result.file && (
            <div className="mt-6 rounded-md bg-green-50 p-4 dark:bg-green-900/20">
              <h3 className="mb-2 font-semibold text-green-800 dark:text-green-200">
                ✓ Upload Successful!
              </h3>
              <p className="text-sm text-green-700 dark:text-green-300">
                File: {result.file.filename}
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">
                Size: {formatFileSize(result.file.size)}
              </p>
              <p className="mt-2 text-sm text-green-700 dark:text-green-300">
                URL: <span className="font-mono">{result.file.url}</span>
              </p>
            </div>
          )}

          {/* Error Message */}
          {result?.error && (
            <div className="mt-6 rounded-md bg-red-50 p-4 dark:bg-red-900/20">
              <h3 className="mb-2 font-semibold text-red-800 dark:text-red-200">
                ✗ Upload Failed
              </h3>
              <p className="text-sm text-red-700 dark:text-red-300">
                {result.error}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
