import { useRef } from "react";
import { uploadImage } from "../api";

export const ImageField = ({ label, value, onChange, onError, uploading, setUploading }) => {
  const fileInput = useRef(null);

  const upload = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      onError(err);
    }
    setUploading(false);
  };

  return (
    <div className="admin-upload">
      <label>
        {label} <small>Upload a JPEG, PNG or WebP (max 10 MB, resized automatically) or paste a URL.</small>
        <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="https://… or /uploads/…" />
      </label>
      <div className="admin-upload-actions">
        {value && <img className="admin-thumb" src={value} alt="" />}
        <button type="button" onClick={() => fileInput.current.click()} disabled={uploading}>
          {uploading ? "Uploading…" : "Upload image"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")}>
            Remove
          </button>
        )}
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} hidden />
      </div>
    </div>
  );
};
