import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../../api";
import { defaultPortrait } from "../../components/HeroSection";
import { ImageField } from "../../components/ImageField";

export const ManageHomepage = () => {
  const navigate = useNavigate();
  const [heroImage, setHeroImage] = useState(null);
  const [savedImage, setSavedImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) return navigate("/admin/login", { replace: true });
      setMessage({ text: err.message, error: true });
    },
    [navigate],
  );

  useEffect(() => {
    const controller = new AbortController();
    api("/api/site", { signal: controller.signal })
      .then((site) => {
        setHeroImage(site.heroImage);
        setSavedImage(site.heroImage);
      })
      .catch((err) => {
        if (err.name !== "AbortError") handleError(err);
      });
    return () => controller.abort();
  }, [handleError]);

  const save = async (event) => {
    event.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const site = await api("/api/site", { method: "PATCH", body: { heroImage } });
      setHeroImage(site.heroImage);
      setSavedImage(site.heroImage);
      setMessage({ text: site.heroImage ? "Hero portrait updated." : "Hero portrait reset to the built-in photo." });
    } catch (err) {
      handleError(err);
    }
    setSaving(false);
  };

  const changed = heroImage !== savedImage;

  return (
    <section className="admin-homepage">
      <div className="admin-head">
        <h1>Homepage</h1>
      </div>

      {message && (
        <p className={message.error ? "admin-error" : "admin-success"} role={message.error ? "alert" : "status"}>
          {message.text}
        </p>
      )}
      {heroImage === null && !message && <p className="status">Loading…</p>}

      {heroImage !== null && (
        <form className="admin-form" onSubmit={save}>
          <h2>Hero portrait</h2>
          <p className="admin-hint">
            Shown beside the name at the top of the homepage. Portrait-shaped photos work best; the top of the image
            stays in view.
          </p>
          <div className="admin-hero">
            <div className="visual-frame admin-hero-preview">
              <img className="portrait" src={heroImage || defaultPortrait} alt="Hero portrait preview" />
            </div>
            <div className="admin-hero-fields">
              <ImageField
                label="Portrait image"
                value={heroImage}
                onChange={setHeroImage}
                onError={handleError}
                uploading={uploading}
                setUploading={setUploading}
              />
              {!heroImage && <p className="admin-hint">No portrait set, so the homepage shows the built-in photo.</p>}
              {changed && <p className="admin-hint">Unsaved change: save to update the homepage.</p>}
            </div>
          </div>
          <div className="admin-actions">
            <button className="primary" disabled={!changed || uploading || saving}>
              {saving ? "Saving…" : "Save"}
            </button>
            {changed && (
              <button type="button" onClick={() => setHeroImage(savedImage)} disabled={uploading || saving}>
                Discard change
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
};
