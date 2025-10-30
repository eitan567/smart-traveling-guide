import React, { useCallback, useRef } from 'react';
import { Spinner } from './Spinner';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
    event.target.value = '';
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isLoading) return;
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    }
  }, [isLoading, onImageUpload]);

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleTakePhotoClick = () => {
    cameraInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        disabled={isLoading}
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleFileChange}
        accept="image/*"
        capture="environment"
        className="hidden"
        disabled={isLoading}
      />
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`w-full min-h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-center p-6 transition-colors duration-300 ${
          isLoading ? 'border-slate-700 bg-slate-800/50 cursor-not-allowed' : 'border-slate-600 hover:border-cyan-500'
        }`}
      >
        {isLoading ? (
            <>
                <Spinner />
                <p className="mt-4 text-lg text-slate-300 font-medium">מנתח תמונה...</p>
            </>
        ) : (
            <>
                <p className="text-lg font-semibold text-slate-300 mb-4">
                    גררו תמונה לכאן או בחרו אפשרות
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={handleUploadClick}
                        disabled={isLoading}
                        className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        העלאה מהמכשיר
                    </button>
                    <button
                        onClick={handleTakePhotoClick}
                        disabled={isLoading}
                        className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        צלם/י תמונה
                    </button>
                </div>
            </>
        )}
      </div>
    </div>
  );
};