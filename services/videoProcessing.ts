/**
 * Processes a single video: Removes Audio (by recording only video track).
 */
export const processVideo = async (
  videoFile: File,
  onProgress: (progress: number) => void
): Promise<{ blob: Blob }> => {
  return new Promise(async (resolve, reject) => {
    const video = document.createElement("video");
    video.src = URL.createObjectURL(videoFile);
    video.muted = true; // Crucial: we don't want to hear it while processing
    video.playsInline = true;
    video.crossOrigin = "anonymous";
    
    // Hidden video element, but must be in DOM for some browsers to play correctly at speed
    video.style.position = 'fixed';
    video.style.top = '-9999px';
    video.style.left = '-9999px';
    document.body.appendChild(video);

    video.onerror = () => {
      document.body.removeChild(video);
      URL.revokeObjectURL(video.src);
      reject(new Error(`Could not load video. The format might be unsupported or the file corrupted.`));
    };

    // Wait for metadata to load to know duration
    try {
      await new Promise<void>((r, rej) => {
        video.onloadedmetadata = () => r();
        video.onerror = () => rej(new Error("Failed to load video metadata."));
      });
    } catch (e) {
      document.body.removeChild(video);
      reject(e);
      return;
    }

    // Capture stream from video element
    // @ts-ignore - captureStream is experimental in some types but widely supported
    const stream = video.captureStream ? video.captureStream() : (video as any).mozCaptureStream();
    
    if (!stream) {
        document.body.removeChild(video);
        reject(new Error("Browser does not support captureStream API needed for processing."));
        return;
    }

    // Filter to only video tracks (effectively muting it)
    const videoTracks = stream.getVideoTracks();
    if (videoTracks.length === 0) {
      document.body.removeChild(video);
      reject(new Error("No video track found in the file."));
      return;
    }
    const silentStream = new MediaStream(videoTracks);

    // Use MediaRecorder to record the silent stream
    const mimeType = MediaRecorder.isTypeSupported("video/webm; codecs=vp9")
      ? "video/webm; codecs=vp9"
      : "video/webm";
      
    const mediaRecorder = new MediaRecorder(silentStream, { mimeType });
    const chunks: BlobPart[] = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      document.body.removeChild(video);
      URL.revokeObjectURL(video.src);
      resolve({ blob });
    };

    mediaRecorder.onerror = (e: any) => {
        document.body.removeChild(video);
        const errorMsg = e.error?.message || "Unknown MediaRecorder error";
        reject(new Error(`Recording failed: ${errorMsg}`));
    }

    // Start recording
    mediaRecorder.start();

    // Play the video
    // Note: Increasing playbackRate significantly might cause dropped frames in recording
    // depending on client hardware. 2.0 is usually a safe bet for faster processing.
    video.playbackRate = 2.0; 
    
    video.ontimeupdate = async () => {
        const progress = Math.round((video.currentTime / video.duration) * 100);
        onProgress(progress);
    };

    video.onended = () => {
      mediaRecorder.stop();
    };

    try {
        await video.play();
    } catch (e) {
        document.body.removeChild(video);
        reject(new Error("Autoplay failed. Please interact with the document first."));
    }
  });
};