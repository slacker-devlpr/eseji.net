const MAX_DIMENSION = 2000;
const JPEG_QUALITY = 0.82;

// Prebere in stisne sliko v JPEG (base64), da ostane pod omejitvijo velikosti
// zahtevka na Vercelu (~4,5 MB). Fotografije sodobnih telefonov bi sicer to
// omejitev zlahka presegle.
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Branje slike ni uspelo.'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Obdelava slike ni uspela.'));
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        resolve({
          data: dataUrl.split(',')[1] || '',
          mimeType: 'image/jpeg',
        });
      };
      img.onerror = () => reject(new Error('Branje slike ni uspelo.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Branje slike ni uspelo.'));
    reader.readAsDataURL(file);
  });
}

export async function analyzeEssay(payload) {
  let response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    throw new Error('Strežnik ni dosegljiv. Preveri internetno povezavo in poskusi znova.');
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch (err) {
      data = null;
    }
  }

  if (!response.ok) {
    if (data && data.error) {
      throw new Error(data.error);
    }
    throw new Error('Prišlo je do napake pri analizi spisa.');
  }

  if (!data) {
    throw new Error('Strežnik ni vrnil veljavnega odgovora.');
  }

  return data;
}
