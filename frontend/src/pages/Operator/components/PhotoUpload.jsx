import { useEffect, useState } from 'react';
import { Camera, X } from 'lucide-react';

export default function PhotoUpload({ onChange, multiple = true }) {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  function updateFiles(nextFiles) {
    setFiles(nextFiles);
    onChange?.(nextFiles);
  }

  function handleSelect(event) {
    const selected = Array.from(event.target.files || []);
    updateFiles(multiple ? [...files, ...selected] : selected.slice(0, 1));
    event.target.value = '';
  }

  function removePhoto(index) {
    updateFiles(files.filter((_, fileIndex) => fileIndex !== index));
  }

  return (
    <div className="photo-upload">
      <label className="photo-picker">
        <Camera />
        <b>Take photo or choose files</b>
        <small>Clear photos help verify completed work</small>
        <input type="file" accept="image/*" capture="environment" multiple={multiple} onChange={handleSelect} />
      </label>
      {previews.length > 0 && <div className="photo-previews">
        {previews.map((preview, index) => <div key={`${preview}-${index}`}>
          <img src={preview} alt={`Uploaded work ${index + 1}`} />
          <button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => removePhoto(index)}><X size={15} /></button>
        </div>)}
      </div>}
    </div>
  );
}
