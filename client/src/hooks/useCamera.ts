import { useCallback } from 'react';

export function useCamera() {
  const capturePhoto = useCallback(async (): Promise<File | null> => {
    try {
      // Check if device has camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment' // Use back camera if available
        } 
      });
      
      // Create video element
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();
      
      return new Promise((resolve) => {
        video.onloadedmetadata = () => {
          // Create canvas to capture frame
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(video, 0, 0);
          
          // Stop the stream
          stream.getTracks().forEach(track => track.stop());
          
          // Convert to blob and then to file
          canvas.toBlob((blob) => {
            if (blob) {
              const file = new File([blob], `photo-${Date.now()}.jpg`, { 
                type: 'image/jpeg' 
              });
              resolve(file);
            } else {
              resolve(null);
            }
          }, 'image/jpeg', 0.8);
        };
      });
    } catch (error) {
      console.error('Camera access error:', error);
      
      // Fallback to file input if camera access fails
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.capture = 'environment';
        
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          resolve(file || null);
        };
        
        input.click();
      });
    }
  }, []);

  return { capturePhoto };
}
