"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Camera,
  Check,
  Download,
  FlipHorizontal,
  ImageUp,
  Loader2,
  RotateCcw,
  RotateCw,
  ScanFace,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import { products } from "@/lib/data/products";
import { categories } from "@/lib/data/categories";
import { anchorLabel, placementFor, isTryOnable } from "@/lib/tryon/placement";
import { detectFace, disposeFaceDetection, type FaceBox } from "@/lib/tryon/face";
import { useCartStore } from "@/lib/store/cart";
import { cn, formatPrice } from "@/lib/utils";
import { CrochetArt } from "@/components/art/CrochetArt";
import { Button } from "@/components/ui/Button";
import { useSvgDataUrl } from "./useProductCutout";
import type { Product } from "@/types/catalog";

interface Transform {
  /** Centre position as a fraction of the stage (0–1). */
  x: number;
  y: number;
  /** Overlay width as a fraction of stage width. */
  scale: number;
  rotation: number;
  flipped: boolean;
}

const DEFAULT_TRANSFORM: Transform = { x: 0.5, y: 0.5, scale: 0.4, rotation: 0, flipped: false };

type Stage = "choose-photo" | "studio";

export function TryOnStudio({ initialSlug }: { initialSlug?: string }) {
  const tryOnable = products.filter(isTryOnable);

  const [stage, setStage] = useState<Stage>("choose-photo");
  const [photo, setPhoto] = useState<{ src: string; width: number; height: number } | null>(null);
  const [slug, setSlug] = useState<string>(initialSlug ?? tryOnable[0]?.slug ?? "");
  const [variantId, setVariantId] = useState<string | null>(null);
  const [transform, setTransform] = useState<Transform>(DEFAULT_TRANSFORM);
  const [category, setCategory] = useState<string | null>(null);
  const [face, setFace] = useState<FaceBox | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [autoFitTried, setAutoFitTried] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [busy, setBusy] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const dragState = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);

  const product = products.find((item) => item.slug === slug) ?? tryOnable[0]!;
  const variant = product.variants.find((option) => option.id === variantId) ?? product.variants[0] ?? null;
  const placement = placementFor(product);

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  // Recolour the artwork to match the chosen variant, so trying on "Blush"
  // actually shows blush.
  const art = variant
    ? {
        ...product.art,
        palette: [variant.swatch, product.art.palette[1], product.art.palette[2], product.art.palette[3]] as typeof product.art.palette,
      }
    : product.art;

  const { hostRef, dataUrl } = useSvgDataUrl(true, `${product.slug}-${variant?.id ?? "default"}`);

  // Release blob URLs and the camera on unmount.
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      void disposeFaceDetection();
    };
  }, []);

  // ---------------------------------------------------------------------
  // Photo input
  // ---------------------------------------------------------------------

  const loadPhoto = useCallback(async (src: string) => {
    const image = new Image();
    image.src = src;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("We couldn't open that image."));
    });

    setPhoto({ src, width: image.naturalWidth, height: image.naturalHeight });
    setStage("studio");
    setAutoFitTried(false);
    setDetecting(true);

    // Face detection is best-effort; manual placement always works.
    try {
      const detected = await detectFace(image, image.naturalWidth, image.naturalHeight);
      setFace(detected);
      if (!detected) {
        toast("No face detected — position the piece yourself", {
          description: "Drag, scale and rotate it into place.",
        });
      }
    } finally {
      setDetecting(false);
      setAutoFitTried(true);
    }
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Please choose a JPG, PNG or WebP image.");
        return;
      }
      if (file.size > 12 * 1024 * 1024) {
        toast.error("That image is over 12MB. Please try a smaller one.");
        return;
      }

      setBusy(true);
      try {
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        const url = URL.createObjectURL(file);
        objectUrlRef.current = url;
        await loadPhoto(url);
      } catch {
        toast.error("We couldn't open that image. It may be corrupted.");
      } finally {
        setBusy(false);
      }
    },
    [loadPhoto],
  );

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);

      // The <video> mounts with the camera view, so wait a tick for the ref.
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch (error) {
      const denied = error instanceof DOMException && error.name === "NotAllowedError";
      toast.error(
        denied
          ? "Camera access was blocked. You can still upload a photo instead."
          : "We couldn't reach your camera. Try uploading a photo instead.",
      );
    }
  }, []);

  const capturePhoto = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Selfie cameras are mirrored on screen; un-mirror so text isn't backwards.
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    const src = canvas.toDataURL("image/jpeg", 0.92);

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);

    setBusy(true);
    try {
      await loadPhoto(src);
    } finally {
      setBusy(false);
    }
  }, [loadPhoto]);

  // ---------------------------------------------------------------------
  // Auto-fit from the detected face
  // ---------------------------------------------------------------------

  const autoFit = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl || !photo) return;

    if (!face) {
      setTransform(DEFAULT_TRANSFORM);
      return;
    }

    // The photo is object-contain inside the stage, so map image pixels to
    // stage fractions through the rendered (letterboxed) box.
    const stageRect = stageEl.getBoundingClientRect();
    const imageAspect = photo.width / photo.height;
    const stageAspect = stageRect.width / stageRect.height;

    const renderedWidth = imageAspect > stageAspect ? stageRect.width : stageRect.height * imageAspect;
    const renderedHeight = imageAspect > stageAspect ? stageRect.width / imageAspect : stageRect.height;
    const offsetX = (stageRect.width - renderedWidth) / 2;
    const offsetY = (stageRect.height - renderedHeight) / 2;

    const pxPerImageX = renderedWidth / photo.width;
    const pxPerImageY = renderedHeight / photo.height;

    const faceW = face.width * pxPerImageX;
    const faceCx = offsetX + face.centerX * pxPerImageX;
    const faceCy = offsetY + face.centerY * pxPerImageY;

    const overlayWidth = faceW * placement.widthOfFace;
    const targetX = faceCx + placement.offsetX * faceW;
    const targetY = faceCy + placement.offsetY * faceW;

    setTransform({
      x: targetX / stageRect.width,
      y: targetY / stageRect.height,
      scale: overlayWidth / stageRect.width,
      rotation: placement.rotation + face.rotation,
      flipped: false,
    });
  }, [face, photo, placement]);

  // Re-fit whenever the photo, product or detection result changes.
  useEffect(() => {
    if (stage !== "studio" || !autoFitTried) return;
    autoFit();
  }, [stage, autoFitTried, autoFit]);

  // ---------------------------------------------------------------------
  // Dragging
  // ---------------------------------------------------------------------

  const onPointerDown = (event: React.PointerEvent) => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    (event.target as Element).setPointerCapture(event.pointerId);
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.x,
      originY: transform.y,
    };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const drag = dragState.current;
    const stageEl = stageRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !stageEl) return;

    const rect = stageEl.getBoundingClientRect();
    setTransform((current) => ({
      ...current,
      x: Math.min(1.2, Math.max(-0.2, drag.originX + (event.clientX - drag.startX) / rect.width)),
      y: Math.min(1.2, Math.max(-0.2, drag.originY + (event.clientY - drag.startY) / rect.height)),
    }));
  };

  const onPointerUp = (event: React.PointerEvent) => {
    if (dragState.current?.pointerId === event.pointerId) dragState.current = null;
  };

  // ---------------------------------------------------------------------
  // Export
  // ---------------------------------------------------------------------

  const download = useCallback(async () => {
    const stageEl = stageRef.current;
    if (!photo || !dataUrl || !stageEl) return;

    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = photo.width;
      canvas.height = photo.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("canvas unavailable");

      const base = new Image();
      base.src = photo.src;
      await new Promise((resolve, reject) => {
        base.onload = resolve;
        base.onerror = reject;
      });
      ctx.drawImage(base, 0, 0, photo.width, photo.height);

      const overlay = new Image();
      overlay.src = dataUrl;
      await new Promise((resolve, reject) => {
        overlay.onload = resolve;
        overlay.onerror = reject;
      });

      // The stage shows the photo object-contain, so convert the overlay's
      // stage-relative transform back into image pixels.
      const stageRect = stageEl.getBoundingClientRect();
      const imageAspect = photo.width / photo.height;
      const stageAspect = stageRect.width / stageRect.height;
      const renderedWidth = imageAspect > stageAspect ? stageRect.width : stageRect.height * imageAspect;
      const renderedHeight = imageAspect > stageAspect ? stageRect.width / imageAspect : stageRect.height;
      const offsetX = (stageRect.width - renderedWidth) / 2;
      const offsetY = (stageRect.height - renderedHeight) / 2;

      const scaleToImage = photo.width / renderedWidth;
      const cx = (transform.x * stageRect.width - offsetX) * scaleToImage;
      const cy = (transform.y * stageRect.height - offsetY) * (photo.height / renderedHeight);
      const drawWidth = transform.scale * stageRect.width * scaleToImage;
      const drawHeight = drawWidth * (overlay.naturalHeight / overlay.naturalWidth || 1.25);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((transform.rotation * Math.PI) / 180);
      if (transform.flipped) ctx.scale(-1, 1);
      ctx.drawImage(overlay, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      ctx.restore();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92),
      );
      if (!blob) throw new Error("export failed");

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `floral-ai-${product.slug}.jpg`;
      link.click();
      URL.revokeObjectURL(url);

      toast.success("Saved to your downloads");
    } catch {
      toast.error("We couldn't save that image. Try taking a screenshot instead.");
    } finally {
      setBusy(false);
    }
  }, [photo, dataUrl, transform, product.slug]);

  const addToBag = () => {
    addItem({
      slug: product.slug,
      name: product.name,
      variantId: variant?.id ?? null,
      variantLabel: variant?.label ?? null,
      price: product.price + (variant?.priceDelta ?? 0),
      image: product.images[0] ?? null,
    });
    toast.success(`${product.name} added to your bag`, {
      description: variant?.label,
      action: { label: "View bag", onClick: openCart },
    });
  };

  const resetPhoto = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPhoto(null);
    setFace(null);
    setStage("choose-photo");
    setTransform(DEFAULT_TRANSFORM);
  };

  const visibleProducts = category
    ? tryOnable.filter((item) => item.categorySlug === category)
    : tryOnable;

  return (
    <div>
      {/* Hidden host: React renders the cutout here so it can be serialised. */}
      <div ref={hostRef} aria-hidden="true" className="pointer-events-none fixed -left-[9999px] top-0 h-[500px] w-[400px]">
        <CrochetArt art={art} seed={`${product.slug}-cutout`} cutout className="h-full w-full" />
      </div>

      <AnimatePresence mode="wait">
        {stage === "choose-photo" ? (
          <motion.div
            key="choose"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-2xl"
          >
            {cameraOn ? (
              <div className="overflow-hidden rounded-[var(--radius-card)] bg-ink-900">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="aspect-4/3 w-full -scale-x-100 object-cover"
                />
                <div className="flex items-center justify-center gap-3 bg-ink-800 p-4">
                  <Button onClick={capturePhoto} size="lg" loading={busy}>
                    <Camera className="size-4" aria-hidden="true" />
                    Take the photo
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    className="text-cream-100 hover:bg-cream-200/10"
                    onClick={() => {
                      streamRef.current?.getTracks().forEach((track) => track.stop());
                      streamRef.current = null;
                      setCameraOn(false);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <label
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const file = event.dataTransfer.files?.[0];
                    if (file) void handleFile(file);
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-card)] border-2 border-dashed border-border-soft bg-cream-100 px-8 py-16 text-center transition-all duration-400 hover:border-clay-300 hover:bg-cream-200/60"
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void handleFile(file);
                      event.target.value = "";
                    }}
                  />
                  <span className="grid size-16 place-items-center rounded-full bg-rose-50 text-rose-500">
                    {busy ? (
                      <Loader2 className="size-7 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImageUp className="size-7" aria-hidden="true" />
                    )}
                  </span>
                  <p className="mt-5 font-display text-2xl text-ink-800">Upload a photo of yourself</p>
                  <p className="mt-1.5 max-w-sm text-sm text-ink-500">
                    A clear, front-facing photo works best — we&rsquo;ll find your face and place
                    the piece automatically.
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink-800 px-5 py-2.5 text-sm font-medium text-cream-50">
                    Choose a photo
                  </span>
                </label>

                <div className="mt-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-border-soft" />
                  <span className="text-[11px] uppercase tracking-[0.16em] text-ink-400">or</span>
                  <span className="h-px flex-1 bg-border-soft" />
                </div>

                <Button variant="outline" size="lg" onClick={startCamera} className="mt-4 w-full">
                  <Camera className="size-4" aria-hidden="true" />
                  Use my camera
                </Button>
              </>
            )}

            <p className="mt-6 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-ink-400">
              <ShieldCheck className="mt-px size-3.5 shrink-0 text-leaf-400" aria-hidden="true" />
              Your photo stays on your device. Nothing is uploaded to us, stored, or sent anywhere.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="studio"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-6 lg:grid-cols-[1fr_340px]"
          >
            {/* Stage */}
            <div>
              <div
                ref={stageRef}
                className="relative aspect-4/5 select-none overflow-hidden rounded-[var(--radius-card)] bg-ink-900 shadow-[var(--shadow-lift)] sm:aspect-square"
              >
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element -- local blob/data URL, never a remote asset
                  <img
                    src={photo.src}
                    alt="Your photo"
                    className="absolute inset-0 h-full w-full object-contain"
                    draggable={false}
                  />
                )}

                {dataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- serialised inline SVG
                  <img
                    src={dataUrl}
                    alt={`${product.name} shown on your photo`}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    draggable={false}
                    className="absolute cursor-grab touch-none drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)] active:cursor-grabbing"
                    style={{
                      left: `${transform.x * 100}%`,
                      top: `${transform.y * 100}%`,
                      width: `${transform.scale * 100}%`,
                      transform: `translate(-50%, -50%) rotate(${transform.rotation}deg) scaleX(${transform.flipped ? -1 : 1})`,
                    }}
                  />
                )}

                {detecting && (
                  <div className="absolute inset-0 grid place-items-center bg-ink-900/55 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-3 text-cream-100">
                      <ScanFace className="size-8 animate-pulse" aria-hidden="true" />
                      <p className="text-sm">Finding your face…</p>
                    </div>
                  </div>
                )}

                {/* Detection status */}
                {!detecting && autoFitTried && (
                  <span
                    className={cn(
                      "absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm",
                      face ? "bg-leaf-500/90 text-cream-50" : "bg-ink-800/80 text-cream-100",
                    )}
                  >
                    {face ? (
                      <>
                        <Check className="size-3" aria-hidden="true" />
                        Auto-placed
                      </>
                    ) : (
                      <>
                        <Sparkles className="size-3" aria-hidden="true" />
                        Manual placement
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* Controls */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-full border border-border-soft p-1">
                  <button
                    type="button"
                    onClick={() => setTransform((t) => ({ ...t, scale: Math.max(0.08, t.scale - 0.04) }))}
                    aria-label="Make smaller"
                    className="grid size-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-cream-200"
                  >
                    <ZoomOut className="size-4" aria-hidden="true" />
                  </button>
                  <span className="w-12 text-center text-xs tabular-nums text-ink-500">
                    {Math.round(transform.scale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setTransform((t) => ({ ...t, scale: Math.min(1.6, t.scale + 0.04) }))}
                    aria-label="Make larger"
                    className="grid size-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-cream-200"
                  >
                    <ZoomIn className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-1 rounded-full border border-border-soft p-1">
                  <button
                    type="button"
                    onClick={() => setTransform((t) => ({ ...t, rotation: t.rotation - 5 }))}
                    aria-label="Rotate left"
                    className="grid size-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-cream-200"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransform((t) => ({ ...t, rotation: t.rotation + 5 }))}
                    aria-label="Rotate right"
                    className="grid size-9 place-items-center rounded-full text-ink-600 transition-colors hover:bg-cream-200"
                  >
                    <RotateCw className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransform((t) => ({ ...t, flipped: !t.flipped }))}
                    aria-label="Flip horizontally"
                    aria-pressed={transform.flipped}
                    className={cn(
                      "grid size-9 place-items-center rounded-full transition-colors",
                      transform.flipped ? "bg-ink-800 text-cream-50" : "text-ink-600 hover:bg-cream-200",
                    )}
                  >
                    <FlipHorizontal className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <Button variant="ghost" size="sm" onClick={autoFit} disabled={!face}>
                  <ScanFace className="size-3.5" aria-hidden="true" />
                  Re-fit
                </Button>

                <Button variant="ghost" size="sm" onClick={resetPhoto}>
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  New photo
                </Button>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-ink-400">
                {placement.hint} Drag the piece to move it.
              </p>
            </div>

            {/* Product picker */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[var(--radius-card)] bg-cream-100 p-5">
                <h2 className="font-display text-lg text-ink-800">Try something on</h2>
                <p className="mt-1 text-xs text-ink-400">{anchorLabel(placement.anchor)}</p>

                <div className="mask-fade-x mt-4 flex gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setCategory(null)}
                    aria-pressed={category === null}
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-1.5 text-[11px] transition-all duration-300",
                      category === null
                        ? "border-rose-500 bg-rose-500 text-cream-50"
                        : "border-border-soft text-ink-600",
                    )}
                  >
                    All
                  </button>
                  {categories.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => setCategory(item.slug)}
                      aria-pressed={category === item.slug}
                      className={cn(
                        "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] transition-all duration-300",
                        category === item.slug
                          ? "border-rose-500 bg-rose-500 text-cream-50"
                          : "border-border-soft text-ink-600",
                      )}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>

                <ul className="mt-4 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1">
                  {visibleProducts.map((item) => (
                    <li key={item.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          setSlug(item.slug);
                          setVariantId(null);
                        }}
                        aria-pressed={item.slug === product.slug}
                        className={cn(
                          "block w-full overflow-hidden rounded-xl bg-cream-200 transition-all duration-300",
                          item.slug === product.slug
                            ? "ring-2 ring-rose-500 ring-offset-2 ring-offset-cream-100"
                            : "opacity-75 hover:opacity-100",
                        )}
                      >
                        <span className="block aspect-square">
                          <CrochetArt art={item.art} seed={item.slug} className="h-full w-full" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                {/* Selected product */}
                <div className="mt-5 border-t border-border-soft pt-4">
                  <p className="font-display text-base leading-snug text-ink-900">{product.name}</p>
                  <p className="mt-0.5 text-sm text-ink-600">
                    {formatPrice(product.price + (variant?.priceDelta ?? 0))}
                  </p>

                  {product.variants.length > 1 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {product.variants.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setVariantId(option.id)}
                          aria-label={option.label}
                          aria-pressed={option.id === (variant?.id ?? null)}
                          title={option.label}
                          className={cn(
                            "size-7 rounded-full transition-all duration-300",
                            option.id === variant?.id
                              ? "ring-2 ring-ink-800 ring-offset-2 ring-offset-cream-100"
                              : "ring-1 ring-border-soft hover:ring-ink-800/40",
                          )}
                          style={{ backgroundColor: option.swatch }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="mt-4 grid gap-2">
                    <Button onClick={addToBag} className="w-full">
                      <ShoppingBag className="size-4" aria-hidden="true" />
                      Add to bag
                    </Button>
                    <Button variant="outline" onClick={download} loading={busy} className="w-full">
                      <Download className="size-4" aria-hidden="true" />
                      Save this look
                    </Button>
                  </div>
                </div>
              </div>

              <p className="mt-4 flex items-start gap-2 px-1 text-[11px] leading-relaxed text-ink-400">
                <ShieldCheck className="mt-px size-3 shrink-0 text-leaf-400" aria-hidden="true" />
                This is a visual guide, not an exact preview — colours and scale vary a little on
                the finished piece.
              </p>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
