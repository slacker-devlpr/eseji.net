import { useEffect, useRef, useState } from 'react';
import { formatFileSize } from '../lib/format';

const ACCEPT = 'image/*';

export default function ImageUpload({ images, onChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrls, setPreviewUrls] = useState([]);

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    const newFiles = Array.from(files).filter(
      (f) => f && f.type && f.type.startsWith('image/'),
    );
    if (newFiles.length > 0) {
      onChange([...images, ...newFiles]);
    }
  };

  const removeImage = (index) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {images.length > 0 && (
        <div className="image-grid">
          {images.map((file, i) => (
            <div className="image-card" key={`${file.name}-${i}`} role="status">
              <img
                src={previewUrls[i]}
                alt={`Izbrana fotografija ${i + 1}: ${file.name}`}
                className="image-preview"
              />
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{formatFileSize(file.size)}</span>
              </div>
              <div className="file-actions">
                <button
                  type="button"
                  className="link-btn link-danger"
                  onClick={() => removeImage(i)}
                >
                  Odstrani
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        className={`dropzone${dragging ? ' is-dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <span className="dropzone-title">
          {images.length > 0
            ? 'Dodaj še fotografijo'
            : 'Izberi fotografije ali jih povleci sem'}
        </span>
        <span className="dropzone-hint">
          Fotografiraj ali izberi slike ročno napisanega eseja
        </span>
      </button>
    </div>
  );
}
