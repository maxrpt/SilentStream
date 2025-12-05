import React, { useState, useCallback, useRef } from 'react';
import { VideoFile, ProcessingStatus } from './types';
import { processVideo } from './services/videoProcessing';
import Dropzone from './components/Dropzone';
import VideoCard from './components/VideoCard';
import { Zap, Github, Trash2, Download, Layers, Pause, Play } from 'lucide-react';
import JSZip from 'jszip';

const App: React.FC = () => {
  const [files, setFiles] = useState<VideoFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  
  // Ref to signal the loop to stop
  const shouldStopRef = useRef(false);

  const handleFilesAdded = useCallback((newFiles: File[]) => {
    const videoFiles: VideoFile[] = newFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      file,
      previewUrl: URL.createObjectURL(file),
      status: ProcessingStatus.IDLE,
      progress: 0,
      originalName: file.name
    }));
    setFiles(prev => [...prev, ...videoFiles]);
    // If we add files while paused, we stay paused until user clicks Resume
  }, []);

  const removeFile = (id: string) => {
    setFiles(prev => {
        const fileToRemove = prev.find(f => f.id === id);
        if (fileToRemove) {
            URL.revokeObjectURL(fileToRemove.previewUrl);
            if (fileToRemove.downloadUrl) URL.revokeObjectURL(fileToRemove.downloadUrl);
        }
        return prev.filter(f => f.id !== id);
    });
  };

  const clearAll = () => {
    files.forEach(f => {
        URL.revokeObjectURL(f.previewUrl);
        if (f.downloadUrl) URL.revokeObjectURL(f.downloadUrl);
    });
    setFiles([]);
    setIsPaused(false);
    shouldStopRef.current = false;
  };

  const retryVideo = async (id: string) => {
    const fileToRetry = files.find(f => f.id === id);
    if (!fileToRetry) return;

    // Reset status to processing
    setFiles(prev => prev.map(f => f.id === id ? { ...f, status: ProcessingStatus.PROCESSING, error: undefined, progress: 0 } : f));

    try {
        const { blob } = await processVideo(fileToRetry.file, (progress) => {
            setFiles(prev => prev.map(f => f.id === id ? { ...f, progress } : f));
        });

        const downloadUrl = URL.createObjectURL(blob);
        
        setFiles(prev => prev.map(f => f.id === id ? { 
            ...f, 
            status: ProcessingStatus.COMPLETED, 
            progress: 100,
            downloadUrl
        } : f));

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Retry failed";
        setFiles(prev => prev.map(f => f.id === id ? { 
            ...f, 
            status: ProcessingStatus.ERROR, 
            error: errorMessage
        } : f));
    }
  };

  const startBatchProcessing = async () => {
    setIsProcessing(true);
    setIsPaused(false);
    shouldStopRef.current = false;
    
    // Process sequentially
    // We use a for-loop over the current state of files at the start of this function invocation
    // Note: If files are added *during* processing, they won't be in this 'files' snapshot.
    // However, the "Resume" or "Process Batch" button will pick them up next time.
    for (let i = 0; i < files.length; i++) {
      // Check pause signal before starting a new video
      if (shouldStopRef.current) {
        setIsPaused(true);
        setIsProcessing(false);
        return; 
      }

      const fileObj = files[i];
      // Skip completed or error files
      if (fileObj.status === ProcessingStatus.COMPLETED) continue;

      // Update status to processing
      setFiles(prev => prev.map(f => f.id === fileObj.id ? { ...f, status: ProcessingStatus.PROCESSING, error: undefined } : f));

      try {
        const { blob } = await processVideo(fileObj.file, (progress) => {
           setFiles(prev => prev.map(f => f.id === fileObj.id ? { ...f, progress } : f));
        });

        const downloadUrl = URL.createObjectURL(blob);
        
        setFiles(prev => prev.map(f => f.id === fileObj.id ? { 
            ...f, 
            status: ProcessingStatus.COMPLETED, 
            progress: 100,
            downloadUrl
        } : f));

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Failed to process video";
        console.error("Processing failed", error);
        setFiles(prev => prev.map(f => f.id === fileObj.id ? { 
            ...f, 
            status: ProcessingStatus.ERROR, 
            error: errorMessage 
        } : f));
      }
    }
    
    setIsProcessing(false);
  };

  const handlePause = () => {
    shouldStopRef.current = true;
    // The loop will detect this flag after the current video finishes and switch state to paused.
  };

  const handleDownloadAll = async () => {
    const completedFiles = files.filter(f => f.status === ProcessingStatus.COMPLETED && f.downloadUrl);
    if (completedFiles.length === 0) return;

    setIsZipping(true);
    const zip = new JSZip();

    try {
      // Add files to zip
      for (const file of completedFiles) {
          if (!file.downloadUrl) continue;
          const response = await fetch(file.downloadUrl);
          const blob = await response.blob();
          
          const nameParts = file.originalName.split('.');
          const baseName = nameParts.length > 1 ? nameParts.slice(0, -1).join('.') : file.originalName;
          const fileName = `${baseName}_muted.webm`;
          
          zip.file(fileName, blob);
      }

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = "processed_videos.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Error creating zip:", e);
    } finally {
      setIsZipping(false);
    }
  };

  const completedCount = files.filter(f => f.status === ProcessingStatus.COMPLETED).length;
  const isAllCompleted = files.length > 0 && completedCount === files.length;
  
  // Calculate overall progress
  const overallProgress = files.length > 0 
    ? Math.round((files.reduce((acc, curr) => acc + curr.progress, 0) / (files.length * 100)) * 100)
    : 0;

  return (
    <div className="min-h-screen p-6 md:p-12 flex flex-col max-w-5xl mx-auto">
      {/* Header */}
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-2">
            Silent<span className="text-indigo-500">Stream</span>
          </h1>
          <p className="text-zinc-400 max-w-md text-lg">
            Batch remove audio from videos easily and securely.
          </p>
        </div>
        
        {files.length > 0 && (
          <div className="flex gap-3">
             <button 
                onClick={clearAll}
                disabled={isProcessing || isZipping}
                className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors flex items-center text-sm font-medium disabled:opacity-50"
             >
                <Trash2 size={16} className="mr-2" />
                Clear All
             </button>

             {isAllCompleted ? (
                <button
                  onClick={handleDownloadAll}
                  disabled={isZipping}
                  className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-500/20 flex items-center transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isZipping ? (
                    <>
                      <Zap size={18} className="mr-2 animate-spin" /> Zipping...
                    </>
                  ) : (
                    <>
                      <Download size={18} className="mr-2" /> Download All
                    </>
                  )}
                </button>
             ) : (
               <>
                 {isProcessing ? (
                   <button
                    onClick={handlePause}
                    className="px-6 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-lg shadow-amber-500/20 flex items-center transition-all transform active:scale-95"
                   >
                     {shouldStopRef.current ? (
                        <>
                          <Loader2 size={18} className="mr-2 animate-spin" /> Pausing...
                        </>
                     ) : (
                        <>
                          <Pause size={18} className="mr-2 fill-current" /> Pause
                        </>
                     )}
                   </button>
                 ) : isPaused ? (
                   <button
                    onClick={startBatchProcessing}
                    className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/20 flex items-center transition-all transform active:scale-95"
                   >
                     <Play size={18} className="mr-2 fill-current" /> Resume
                   </button>
                 ) : (
                   <button
                      onClick={startBatchProcessing}
                      className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/20 flex items-center transition-all transform active:scale-95"
                   >
                      <Zap size={18} className="mr-2" /> Process Batch
                   </button>
                 )}
               </>
             )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 space-y-8">
        
        {/* Overall Progress Bar - Only visible when we have files and processing has started (or finished/paused) */}
        {files.length > 0 && (isProcessing || isPaused || completedCount > 0) && (
            <div className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl backdrop-blur-sm shadow-xl">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${isPaused ? 'bg-amber-500/20 text-amber-500' : 'bg-indigo-500/20 text-indigo-400'}`}>
                        {isPaused ? <Pause size={16} /> : <Layers size={16} />}
                    </div>
                    <span className="text-sm font-medium text-zinc-300">
                        {isPaused ? 'Batch Paused' : 'Total Batch Progress'}
                    </span>
                </div>
                <span className="text-sm font-bold text-indigo-400">{overallProgress}%</span>
              </div>
              
              <div className="relative w-full bg-zinc-800 rounded-full h-3 overflow-hidden">
                {/* Background Track Pattern */}
                <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.05)_50%,transparent_75%,transparent_100%)] bg-[length:10px_10px]" />
                
                {/* Progress Fill */}
                <div 
                  className={`${isPaused ? 'bg-amber-500' : 'bg-indigo-600'} h-full rounded-full transition-all duration-500 ease-out relative overflow-hidden`}
                  style={{ width: `${overallProgress}%` }}
                >
                   {/* Shimmer Effect */}
                   {isProcessing && overallProgress < 100 && (
                     <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
                   )}
                </div>
              </div>
              <div className="flex justify-between mt-2 text-xs text-zinc-500">
                  <span>{completedCount} of {files.length} videos processed</span>
                  {isProcessing && <span>Processing queue...</span>}
                  {isPaused && <span className="text-amber-500">Paused</span>}
              </div>
            </div>
        )}

        <Dropzone onFilesAdded={handleFilesAdded} disabled={isProcessing} />

        {files.length > 0 && (
          <div className="space-y-4">
             <div className="flex items-center justify-between text-sm text-zinc-500 px-1">
                <span>Queue ({files.length})</span>
                {completedCount > 0 && <span>{completedCount} completed</span>}
             </div>
             
             <div className="grid grid-cols-1 gap-4">
               {files.map(video => (
                 <VideoCard 
                    key={video.id} 
                    video={video} 
                    onRemove={isProcessing ? () => {} : removeFile}
                    onRetry={retryVideo}
                 />
               ))}
             </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-zinc-800 pt-8 flex items-center justify-between text-zinc-600 text-sm">
        <p>© {new Date().getFullYear()} SilentStream AI. Client-side processing.</p>
        <a href="https://github.com/maxrpt/SilentStream" className="hover:text-zinc-400 transition-colors flex items-center gap-1">
          <Github size={14} />
          <span>Source</span>
        </a>
      </footer>
    </div>
  );
};

// Import helper for the loading spinner in the pause button
function Loader2({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export default App;
