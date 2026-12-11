import { useEffect, useRef, useState } from 'react';
import { BRAND, BRIEF_OPTIONS } from '../data/studioData';
import { ArrowRightGlyph, CheckGlyph, CopyGlyph, ExternalGlyph, MessageGlyph } from './Icons';

export function BriefBuilder({ selectedReference, presetService, onClearCustomReference }) {
  const [service, setService] = useState(BRIEF_OPTIONS.services[0]);
  const [referenceLabel, setReferenceLabel] = useState(BRIEF_OPTIONS.references[0].label);
  const [brandName, setBrandName] = useState('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);

  const brandInputRef = useRef(null);
  const notesInputRef = useRef(null);

  useEffect(() => {
    if (selectedReference) {
      setReferenceLabel(selectedReference.title);
    }
  }, [selectedReference]);

  useEffect(() => {
    if (presetService && BRIEF_OPTIONS.services.includes(presetService)) {
      setService(presetService);
    }
  }, [presetService]);

  const buildBriefText = () => {
    const cleanBrand = brandName.trim().slice(0, 120) || '[Nama Brand / Instansi]';
    const cleanNotes = notes.trim().slice(0, 1000) || '[Catatan singkat kebutuhan musik]';
    return [
      'Halo tim Bikin Jingle,',
      '',
      `Nama Brand / Instansi: ${cleanBrand}`,
      `Layanan: ${service}`,
      `Referensi karya: ${referenceLabel}`,
      `Catatan brief: ${cleanNotes}`,
      '',
      'Mohon informasi proses dan estimasi pengerjaannya. Terima kasih.'
    ].join('\n');
  };

  const validateFields = () => {
    const nextErrors = {};
    if (!brandName.trim()) {
      nextErrors.brandName = 'Isi nama brand, sekolah, atau instansi Anda.';
    }
    if (notes.trim().length < 8) {
      nextErrors.notes = 'Tuliskan ringkasan kebutuhan singkat (minimal 8 karakter).';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFeedback('');
      if (nextErrors.brandName) {
        brandInputRef.current?.focus();
      } else if (nextErrors.notes) {
        notesInputRef.current?.focus();
      }
      return false;
    }
    return true;
  };

  const handleOpenWhatsApp = (admin) => {
    if (!validateFields()) return;
    const url = `${admin.waBase}?text=${encodeURIComponent(buildBriefText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setFeedback(`Brief siap dikirim ke WhatsApp ${admin.label} (${admin.phoneDisplay}).`);
  };

  const handleOpenEmail = () => {
    if (!validateFields()) return;
    const subject = `Brief ${service} - ${brandName.trim()}`;
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBriefText())}`;
    setFeedback(`Membuka email menuju ${BRAND.email}.`);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2500);
    } catch {
      setEmailCopied(false);
    }
  };

  return (
    <section id="brief" className="block-band block-sunset contact-band" aria-labelledby="brief-heading">
      <div className="container" data-reveal>
        <div className="brief-bento-layout">
          {/* Deep Navy Contact Info Bento Card */}
          <div className="contact-navy-card">
            <div className="contact-navy-head">
              <span className="section-kicker is-amber-soft">Mulai Proyek Anda</span>
              <h2 id="brief-heading" className="display-h2 is-on-dark">
                Kontak Kami.
              </h2>
              <p className="section-lead is-on-dark">
                {BRAND.contactSubcopy} {BRAND.heroDescription}
              </p>
            </div>

            <div id="kontak" className="contact-channels-stack">
              <div className="contact-channel-tile">
                <span className="channel-label">Email Resmi</span>
                <div className="email-row">
                  <a href={`mailto:${BRAND.email}`} className="email-link">
                    {BRAND.email}
                  </a>
                  <button
                    type="button"
                    className="btn btn-navy-glass btn-sm"
                    onClick={handleCopyEmail}
                  >
                    {emailCopied ? <CheckGlyph size={14} /> : <CopyGlyph size={14} />}
                    <span>{emailCopied ? 'Disalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

              <div className="contact-channel-tile">
                <span className="channel-label">WhatsApp Langsung</span>
                <div className="admin-wa-stack">
                  {BRAND.admins.map((admin) => (
                    <a
                      key={admin.id}
                      href={admin.waBase}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wa-direct-tile"
                    >
                      <span className="wa-tile-left">
                        <MessageGlyph size={16} />
                        <span>
                          <strong>{admin.label}</strong> · {admin.phoneDisplay}
                        </span>
                      </span>
                      <ExternalGlyph size={14} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Elevated Brief Composer Bento Card */}
          <form
            className="brief-form-card"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              handleOpenWhatsApp(BRAND.admins[0]);
            }}
          >
            <div className="brief-form-head">
              <h3 className="brief-form-title">Kirim Brief Singkat</h3>
              <p className="brief-form-sub">
                Otomatis menyusun format brief rapi untuk langsung dikirim ke WhatsApp atau Email tim kami.
              </p>
            </div>

            <div className="field-group">
              <span className="field-label" id="service-group-label">
                Layanan yang dibutuhkan
              </span>
              <div className="option-grid" role="group" aria-labelledby="service-group-label">
                {BRIEF_OPTIONS.services.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="choice-btn"
                    aria-pressed={service === item}
                    onClick={() => setService(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="brief-reference" className="field-label">
                Referensi nuansa (opsional)
              </label>
              <select
                id="brief-reference"
                className="select-input"
                value={referenceLabel}
                onChange={(event) => {
                  setReferenceLabel(event.target.value);
                  if (onClearCustomReference) onClearCustomReference();
                }}
              >
                {selectedReference &&
                  !BRIEF_OPTIONS.references.some((r) => r.label === selectedReference.title) && (
                    <option value={selectedReference.title}>
                      Pilihan Anda: {selectedReference.title}
                    </option>
                  )}
                {BRIEF_OPTIONS.references.map((ref) => (
                  <option key={ref.trackId} value={ref.label}>
                    {ref.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="brief-brand" className="field-label">
                Nama brand, sekolah, atau instansi
              </label>
              <input
                ref={brandInputRef}
                id="brief-brand"
                name="brandName"
                type="text"
                className="text-input"
                value={brandName}
                onChange={(event) => {
                  setBrandName(event.target.value);
                  if (errors.brandName) {
                    setErrors((prev) => ({ ...prev, brandName: undefined }));
                  }
                }}
                placeholder="Contoh: PT Maju Bersama / SMA Nusantara"
                maxLength={120}
                aria-invalid={errors.brandName ? 'true' : undefined}
                required
              />
              {errors.brandName && (
                <p className="field-error" role="alert">
                  {errors.brandName}
                </p>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="brief-notes" className="field-label">
                Ringkasan kebutuhan
              </label>
              <textarea
                ref={notesInputRef}
                id="brief-notes"
                name="notes"
                className="text-area"
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  if (errors.notes) {
                    setErrors((prev) => ({ ...prev, notes: undefined }));
                  }
                }}
                placeholder="Ceritakan singkat pesan utama, target pendengar, atau rencana penayangan..."
                maxLength={1000}
                aria-invalid={errors.notes ? 'true' : undefined}
                required
              />
              {errors.notes && (
                <p className="field-error" role="alert">
                  {errors.notes}
                </p>
              )}
            </div>

            <div className="brief-submit-grid">
              <button type="submit" className="btn btn-vibrant-cta btn-lg">
                <span>Kirim ke WhatsApp Admin 1</span>
                <ArrowRightGlyph size={15} />
              </button>
              <button
                type="button"
                className="btn btn-navy-solid"
                onClick={() => handleOpenWhatsApp(BRAND.admins[1])}
              >
                WhatsApp Admin 2
              </button>
              <button type="button" className="btn btn-outline-ink" onClick={handleOpenEmail}>
                Kirim via Email
              </button>
            </div>

            {feedback && (
              <div className="feedback-banner" role="status" aria-live="polite">
                <CheckGlyph size={15} />
                <span>{feedback}</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
