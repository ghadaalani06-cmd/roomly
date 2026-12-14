"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";

type DesignResponse = { design?: string; error?: string };

const styles = [
  "Warm minimalism",
  "Modern Mediterranean",
  "Earthy luxury",
  "Soft organic living",
  "Contemporary",
  "Scandinavian"
];

export default function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [roomType, setRoomType] = useState("Living room");
  const [style, setStyle] = useState(styles[0]);
  const [budget, setBudget] = useState("5000");
  const [dimensions, setDimensions] = useState("");
  const [notes, setNotes] = useState("");
  const [design, setDesign] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Your image must be smaller than 8 MB.");
      event.target.value = "";
      return;
    }
    setError("");
    setImage(file);
  }

  async function createDesign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!image) {
      setError("Upload a photo of your room to get started.");
      return;
    }
    setLoading(true);
    setError("");
    setDesign("");
    const form = new FormData();
    form.append("roomImage", image);
    form.append("roomType", roomType);
    form.append("style", style);
    form.append("budget", budget);
    form.append("dimensions", dimensions);
    form.append("notes", notes);

    try {
      const response = await fetch("/api/design", { method: "POST", body: form });
      const data = (await response.json()) as DesignResponse;
      if (!response.ok) throw new Error(data.error || "We couldn't create your design.");
      setDesign(data.design || "No design text was returned. Please try again.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <nav className="nav shell">
        <a className="wordmark" href="#" aria-label="ROOMLY home">roomly<span>•</span></a>
        <div className="nav-right"><span>AI INTERIOR STUDIO</span><a href="#studio">Start designing <b>↗</b></a></div>
      </nav>

      <section className="hero shell">
        <div className="hero-copy">
          <p className="eyebrow"><i /> YOUR PERSONAL AI INTERIOR DESIGNER</p>
          <h1>Your home,<br />designed around <em>you.</em></h1>
          <p className="hero-sub">A room that feels like you. Thoughtfully designed around your space, your taste, and your budget.</p>
          <a className="primary-link" href="#studio">Design my room <span>↗</span></a>
          <div className="hero-foot"><span>01 / YOUR SPACE</span><span>02 / YOUR STYLE</span><span>03 / YOUR DESIGN</span></div>
        </div>
        <div className="hero-art" role="img" aria-label="Warm neutral contemporary living room inspiration">
          <div className="art-label">A LITTLE MORE YOU, IN EVERY CORNER.</div>
          <div className="art-stamp">THE<br />ROOMLY<br />EDIT</div>
        </div>
      </section>

      <section className="intro shell">
        <p className="eyebrow">A BETTER WAY TO BEGIN</p>
        <h2>Good design starts with<br /><em>your real life.</em></h2>
        <p>Not a showroom. Not a one-size-fits-all moodboard. A starting point for a home that works beautifully for the way you live.</p>
      </section>

      <section className="studio-section" id="studio">
        <div className="shell studio-grid">
          <div className="studio-heading">
            <p className="eyebrow">THE ROOMLY DESIGN STUDIO</p>
            <h2>Let's make room<br />for <em>something lovely.</em></h2>
            <p>Share a photo and a few details. Your AI design brief is just a moment away.</p>
            <div className="steps"><span>01 <b>Upload</b></span><span>02 <b>Personalise</b></span><span>03 <b>Discover</b></span></div>
          </div>

          <form className="design-form" onSubmit={createDesign}>
            <div className="form-top"><span>YOUR DESIGN BRIEF</span><span>01 — 03</span></div>
            <label className="field-label">A photo of your space <small>REQUIRED</small></label>
            <label className="upload-box">
              {preview ? <img src={preview} alt="Your uploaded room" /> : <span className="upload-inner"><b>＋</b><strong>Drop your room photo here</strong><small>or browse files · JPG, PNG, WebP · up to 8 MB</small></span>}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} />
            </label>
            {preview && <button className="remove-image" type="button" onClick={() => setImage(null)}>Remove photo</button>}

            <div className="field-row">
              <label><span className="field-label">Room type</span><select value={roomType} onChange={e => setRoomType(e.target.value)}><option>Living room</option><option>Bedroom</option><option>Dining room</option><option>Kitchen</option><option>Home office</option><option>Studio apartment</option></select></label>
              <label><span className="field-label">Preferred style</span><select value={style} onChange={e => setStyle(e.target.value)}>{styles.map(item => <option key={item}>{item}</option>)}</select></label>
            </div>

            <div className="field-row">
              <label><span className="field-label">Budget <small>AED</small></span><input value={budget} onChange={e => setBudget(e.target.value)} inputMode="numeric" placeholder="e.g. 5000" /></label>
              <label><span className="field-label">Room dimensions <small>OPTIONAL</small></span><input value={dimensions} onChange={e => setDimensions(e.target.value)} placeholder="e.g. 4m × 5m" /></label>
            </div>

            <label><span className="field-label">What should we know? <small>OPTIONAL</small></span><textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="I love natural textures, need more storage, and want the room to feel calm..." rows={3} /></label>

            {error && <p className="error-message" role="alert">{error}</p>}
            <button className="submit-button" disabled={loading} type="submit">{loading ? "Dreaming up your space…" : "Create my design brief"} <span>↗</span></button>
            <p className="privacy-note">Your photo is sent securely to generate this design brief. Please avoid uploading images containing sensitive personal information.</p>
          </form>
        </div>
      </section>

      {design && <section className="result-section shell" aria-live="polite">
        <p className="eyebrow">YOUR ROOMLY DESIGN DIRECTION</p>
        <h2>A fresh perspective<br /><em>for your space.</em></h2>
        <div className="result-copy">{design.split("\n").map((line, index) => line.trim() ? <p key={index}>{line}</p> : null)}</div>
        <p className="disclaimer">AI-generated design guidance is an early concept, not a measurement or product-fit guarantee.</p>
      </section>}

      <footer className="footer shell"><a className="wordmark" href="#">roomly<span>•</span></a><span>YOUR HOME. YOUR WAY. © {new Date().getFullYear()} ROOMLY AI</span><a href="#studio">BACK TO THE STUDIO ↑</a></footer>
    </main>
  );
}
