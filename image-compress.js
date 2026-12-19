/* ==========================================================================
   BROWSER-SIDE PHOTO COMPRESSION (features/image-compress.js)
   Resizes uploaded phone photos to <=1080px JPEG (~150 KB) via <canvas>
   ========================================================================== */

window.ImageCompress = {
  compress(file, maxWidth = 1080, quality = 0.75) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid image file."));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          const sizeKB = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
          resolve({ dataUrl, sizeKB, width, height });
        };
        img.onerror = () => reject(new Error("Could not decode image."));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }
};
