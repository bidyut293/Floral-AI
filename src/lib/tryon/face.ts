/**
 * Optional face detection for auto-placing try-on items.
 *
 * MediaPipe's WASM runtime and model are ~3MB and served from a CDN, so this
 * module is imported dynamically and only when the user actually opens the
 * try-on studio. Every failure path — offline, CDN blocked, no face in the
 * photo, unsupported browser — resolves to `null`, and the studio falls back
 * to manual placement. Nothing here is allowed to throw at the call site.
 */

export interface FaceBox {
  /** Face bounding box in *image* pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Approximate centre of the head. */
  centerX: number;
  centerY: number;
  /** Roll angle in degrees, from the eye line. */
  rotation: number;
}

const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

type Landmarker = import("@mediapipe/tasks-vision").FaceLandmarker;

let landmarkerPromise: Promise<Landmarker | null> | null = null;

/** Loads (once) and caches the detector. Resolves to null if unavailable. */
function getLandmarker(): Promise<Landmarker | null> {
  if (landmarkerPromise) return landmarkerPromise;

  landmarkerPromise = (async () => {
    try {
      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(WASM_BASE);

      return await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "IMAGE",
        numFaces: 1,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      });
    } catch (error) {
      console.warn("[floral-ai:try-on] Face detection unavailable, using manual placement.", error);
      return null;
    }
  })();

  return landmarkerPromise;
}

/** True once the model has loaded successfully. */
export async function isFaceDetectionAvailable(): Promise<boolean> {
  return (await getLandmarker()) !== null;
}

// Landmark indices in MediaPipe's 468-point face mesh.
const LEFT_EYE = 33;
const RIGHT_EYE = 263;
const CHIN = 152;
const FOREHEAD = 10;

/**
 * Detects a single face and returns its box in image pixels.
 *
 * The box is deliberately grown beyond the landmark hull — the mesh covers the
 * face only, and hair accessories need to sit relative to the whole head.
 */
export async function detectFace(
  image: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  imageWidth: number,
  imageHeight: number,
): Promise<FaceBox | null> {
  const landmarker = await getLandmarker();
  if (!landmarker) return null;

  try {
    const result = landmarker.detect(image);
    const landmarks = result.faceLandmarks?.[0];
    if (!landmarks || landmarks.length < 400) return null;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const point of landmarks) {
      if (point.x < minX) minX = point.x;
      if (point.x > maxX) maxX = point.x;
      if (point.y < minY) minY = point.y;
      if (point.y > maxY) maxY = point.y;
    }

    const leftEye = landmarks[LEFT_EYE]!;
    const rightEye = landmarks[RIGHT_EYE]!;
    const chin = landmarks[CHIN]!;
    const forehead = landmarks[FOREHEAD]!;

    const rotation =
      (Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * 180) / Math.PI;

    // Normalised → pixels, then padded to approximate the whole head.
    const padX = (maxX - minX) * 0.16;
    const padTop = (chin.y - forehead.y) * 0.42;

    const x = (minX - padX) * imageWidth;
    const y = (minY - padTop) * imageHeight;
    const width = (maxX - minX + padX * 2) * imageWidth;
    const height = (maxY - minY + padTop) * imageHeight;

    return {
      x,
      y,
      width,
      height,
      centerX: x + width / 2,
      centerY: y + height / 2,
      rotation,
    };
  } catch (error) {
    console.warn("[floral-ai:try-on] Face detection failed on this image.", error);
    return null;
  }
}

/** Frees GPU resources — called when the studio unmounts. */
export async function disposeFaceDetection() {
  if (!landmarkerPromise) return;
  try {
    const landmarker = await landmarkerPromise;
    landmarker?.close();
  } catch {
    // Already closed or never created.
  } finally {
    landmarkerPromise = null;
  }
}
