import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

/** Resize a data URL to a small square JPEG so it fits comfortably inside a Firestore document. */
export function resizeDataUrl(dataUrl: string, size = 320, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('canvas'));
      const s = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/** Opens the phone camera (or a file picker / webcam on desktop) and returns a small JPEG data URL. */
export async function takeProfilePhoto(): Promise<string | null> {
  try {
    const photo = await Camera.getPhoto({
      quality: 85,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
      width: 800,
      promptLabelHeader: 'Photo',
    });
    if (!photo.dataUrl) return null;
    return await resizeDataUrl(photo.dataUrl);
  } catch {
    return null; // user cancelled
  }
}
