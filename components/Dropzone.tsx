import React, { useRef, useState } from 'react';
import { Upload, FileVideo } from 'lucide-react';

interface DropzoneProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFilesAdded, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const validFiles = (Array.from(e.dataTransfer.files) as File[]).filter(file => 
        file.type.startsWith('video/')
      );
      if (validFiles.length > 0) onFilesAdded(validFiles);
    }
  };

  const handleClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const validFiles = (Array.from(e.target.files) as File[]).filter(file => 
        file.type.startsWith('video/')
      );
      onFilesAdded(validFiles);
    }
  };

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative overflow-hidden group cursor-pointer
        border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${isDragging 
          ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]' 
          : 'border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/50 bg-zinc-900'}
      `}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleInputChange}
        className="hidden"
        multiple
        accept="video/*"
        disabled={disabled}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={`
          p-4 rounded-full transition-colors duration-300
          ${isDragging ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-400 group-hover:bg-zinc-700 group-hover:text-zinc-200'}
        `}>
          {isDragging ? <FileVideo size={32} /> : <Upload size={32} />}
        </div>
        
        <div className="space-y-1">
          <p className="text-lg font-medium text-zinc-200">
            {isDragging ? 'Drop videos here' : 'Click or drag videos to upload'}
          </p>
          <p className="text-sm text-zinc-500">
            Supports MP4, MOV, WebM (Batch processing available)
          </p>
        </div>
      </div>
      
      {/* Decorative gradient blob */}
      <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />
    </div>
  );
};

export default Dropzone;