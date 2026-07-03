import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, RotateCcw, X } from 'lucide-react';
import './ImageCropper.css';

// Editor de encuadre: al elegir una imagen, el usuario arrastra y hace zoom para
// clavar el recorte. Devuelve un File recortado (mismo tipo permitido) a `onCropped`.
export default function ImageCropper({ file, aspect = 1, title = 'Ajusta la imagen', onCancel, onCropped }) {
  const [url, setUrl] = useState(null);
  const [nat, setNat] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const drag = useRef(null);

  const FRAME = 300;
  const frameW = aspect >= 1 ? FRAME : FRAME * aspect;
  const frameH = aspect >= 1 ? FRAME / aspect : FRAME;

  useEffect(() => {
    if (!file) { setUrl(null); setNat(null); return; }
    const u = URL.createObjectURL(file);
    setUrl(u);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    const img = new Image();
    img.onload = () => setNat({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = u;
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const baseScale = nat ? Math.max(frameW / nat.w, frameH / nat.h) : 1;
  const dispScale = baseScale * zoom;
  const imgW = nat ? nat.w * dispScale : 0;
  const imgH = nat ? nat.h * dispScale : 0;

  const clamp = useCallback((o, iw = imgW, ih = imgH) => {
    const mx = Math.max(0, (iw - frameW) / 2);
    const my = Math.max(0, (ih - frameH) / 2);
    return { x: Math.min(mx, Math.max(-mx, o.x)), y: Math.min(my, Math.max(-my, o.y)) };
  }, [imgW, imgH, frameW, frameH]);

  useEffect(() => { setOffset((o) => clamp(o)); }, [zoom, nat, clamp]);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    setOffset(clamp({ x: drag.current.ox + dx, y: drag.current.oy + dy }));
  };
  const onPointerUp = () => { drag.current = null; };

  const onWheel = (e) => {
    e.preventDefault();
    setZoom((z) => Math.min(3, Math.max(1, z - e.deltaY * 0.0015)));
  };

  const reset = () => { setZoom(1); setOffset({ x: 0, y: 0 }); };

  const confirm = async () => {
    if (!nat || busy) return;
    setBusy(true);
    try {
      const srcW = frameW / dispScale;
      const srcH = frameH / dispScale;
      const srcX = nat.w / 2 + (-frameW / 2 - offset.x) / dispScale;
      const srcY = nat.h / 2 + (-frameH / 2 - offset.y) / dispScale;

      const outH = 512;
      const outW = Math.round(outH * (frameW / frameH));
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = url;
      await img.decode().catch(() => {});
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

      const type = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
      const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
      const blob = await new Promise((res) => canvas.toBlob(res, type, 0.92));
      const out = new File([blob], `crop-${Date.now()}.${ext}`, { type });
      onCropped?.(out);
    } catch (e) {
      console.error('crop', e);
      onCropped?.(file);
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {file && (
        <motion.div
          className="cropper-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="cropper-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="cropper-head">
              <span className="cropper-title">{title}</span>
              <button type="button" className="cropper-x" onClick={onCancel} aria-label="Cancelar"><X size={20} /></button>
            </div>

            <div
              className="cropper-stage"
              style={{ width: frameW, height: frameH }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={onWheel}
            >
              {url && nat && (
                <img
                  src={url}
                  alt=""
                  className="cropper-img"
                  draggable={false}
                  style={{ width: imgW, height: imgH, transform: `translate(${offset.x}px, ${offset.y}px)` }}
                />
              )}
              <div className={`cropper-mask ${aspect === 1 ? 'is-circle' : ''}`} />
            </div>

            <div className="cropper-controls">
              <ZoomIn size={16} />
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="cropper-zoom"
              />
              <button type="button" className="cropper-reset" onClick={reset} aria-label="Reiniciar"><RotateCcw size={16} /></button>
            </div>

            <div className="cropper-actions">
              <button type="button" className="cropper-btn ghost" onClick={onCancel} disabled={busy}>Cancelar</button>
              <button type="button" className="cropper-btn primary" onClick={confirm} disabled={busy || !nat}>
                {busy ? 'Aplicando…' : 'Aplicar'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
