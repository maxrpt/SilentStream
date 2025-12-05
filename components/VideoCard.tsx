import React from 'react';
import { VideoFile, ProcessingStatus } from '../types';
import { Loader2, CheckCircle, AlertCircle, VolumeX, Download, X, RefreshCw } from 'lucide-react';

interface VideoCardProps {
  video: VideoFile;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onRemove, onRetry }) => {
  return (
    <div className={`relative bg-zinc-900 border rounded-xl overflow-hidden transition-all duration-200 shadow-sm group ${video.status === ProcessingStatus.ERROR ? 'border-red-900/50' : 'border-zinc-800 hover:border-zinc-700'}`}>
      
      {/* Remove Button */}
      <button 
        onClick={() => onRemove(video.id)}
        className="absolute top-2 right-2 z-10 p-1.5 bg-black/50 hover:bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
      >
        <X size={14} />
      </button>

      <div className="flex flex-col md:flex-row h-full">
        {/* Thumbnail Preview Area */}
        <div className="relative w-full md:w-48 h-32 md:h-auto bg-zinc-950 flex-shrink-0">
          <video 
            src={video.previewUrl} 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            {video.status === ProcessingStatus.IDLE && (
              <span className="text-xs font-medium px-2 py-1 bg-zinc-800/80 rounded border border-zinc-700 text-zinc-300">
                Ready
              </span>
            )}
            {video.status === ProcessingStatus.PROCESSING && (
               <div className="flex flex-col items-center gap-2">
                 <Loader2 className="animate-spin text-indigo-500" size={24} />
                 <span className="text-xs font-bold text-white drop-shadow-md">{video.progress}%</span>
               </div>
            )}
            {video.status === ProcessingStatus.COMPLETED && (
              <CheckCircle className="text-emerald-500" size={32} />
            )}
            {video.status === ProcessingStatus.ERROR && (
              <AlertCircle className="text-red-500" size={32} />
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium text-zinc-200 truncate pr-4 text-sm" title={video.originalName}>
                {video.originalName}
              </h3>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-2 flex items-center justify-between">
             <div className="flex flex-col justify-center w-full">
                {video.status === ProcessingStatus.PROCESSING ? (
                    <span className="text-indigo-400 animate-pulse text-xs">Processing...</span>
                ) : video.status === ProcessingStatus.COMPLETED ? (
                    <span className="flex items-center text-emerald-500 text-xs">
                        <VolumeX size={12} className="mr-1" /> Muted
                    </span>
                ) : video.status === ProcessingStatus.ERROR ? (
                   <div className="flex items-center justify-between w-full">
                       <span className="text-xs text-red-400 flex items-center truncate max-w-[200px]" title={video.error}>
                           {video.error || "Processing failed"}
                       </span>
                       <button
                           onClick={() => onRetry(video.id)}
                           className="flex items-center px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 hover:text-white text-zinc-400 text-xs font-medium rounded-lg transition-colors border border-zinc-700 ml-2"
                       >
                           <RefreshCw size={12} className="mr-1.5" />
                           Retry
                       </button>
                   </div>
                ) : (
                    <span className="text-xs text-zinc-500">Waiting in queue</span>
                )}
             </div>

             {video.status === ProcessingStatus.COMPLETED && video.downloadUrl && (
               <a 
                 href={video.downloadUrl} 
                 download={`muted_${video.originalName.replace(/\.[^/.]+$/, "")}.webm`}
                 className="flex items-center px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-bold rounded-lg transition-colors shadow-lg shadow-white/5 ml-auto"
               >
                 <Download size={12} className="mr-1.5" />
                 Download
               </a>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;