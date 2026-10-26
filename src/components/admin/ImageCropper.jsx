"use client";

import Image from "next/image";
// Update this path to your existing toast module. It must expose toast.add({ title, type }).
import { toast } from "@/components/ui/toast";
import Cropper from "react-easy-crop";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Spinner } from "../ui/spinner";

const CONFIG = Object.freeze({
  maxInputBytes: 5 * 1024 * 1024,
  minDimension: 1800,
  maxDimension: 6000,
  outputSize: 1800,
  targetOutputBytes: 700 * 1024,
  maxOutputBytes: 1024 * 1024,
  initialQuality: 0.9,
  minQuality: 0.75,
  maxQualitySearchAttempts: 6,
  maxZoom: 3,
});

const PNG_MIME = "image/png";
const WEBP_MIME = "image/webp";
const ALLOWED_MIMES = new Set([PNG_MIME, WEBP_MIME]);

function imageTypeFromHeader(buffer) {
  const bytes = new Uint8Array(buffer);

  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;

  if (isPng) return PNG_MIME;

  const isWebP =
    bytes.length >= 12 &&
    String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === "RIFF" &&
    String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === "WEBP";

  return isWebP ? WEBP_MIME : null;
}

function loadImageDimensions(url) {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.decoding = "async";
    image.onload = () => {
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      image.src = "";

      if (!width || !height) {
        reject(
          new Error(
            "The image has invalid dimensions or could not be decoded.",
          ),
        );
        return;
      }

      resolve({ width, height });
    };
    image.onerror = () => {
      image.src = "";
      reject(
        new Error(
          "This image is corrupted or cannot be decoded by your browser.",
        ),
      );
    };
    image.src = url;
  });
}

class ImageProcessingError extends Error {
  constructor(code, message, cause) {
    super(message, { cause });
    this.name = "ImageProcessingError";
    this.code = code;
  }
}

function makeUserError(message, code = "IMAGE_PROCESSING_FAILED", cause) {
  return new ImageProcessingError(code, message, cause);
}

function validateCropArea(
  cropArea,
  sourceWidth,
  sourceHeight,
  rotation,
  minimumCropSize = CONFIG.outputSize,
) {
  if (
    !cropArea ||
    ![cropArea.x, cropArea.y, cropArea.width, cropArea.height].every(
      Number.isFinite,
    ) ||
    cropArea.width <= 0 ||
    cropArea.height <= 0
  ) {
    throw makeUserError(
      "The crop area is invalid. Adjust the crop and try again.",
      "INVALID_CROP",
    );
  }
  if (cropArea.width < minimumCropSize || cropArea.height < minimumCropSize) {
    throw makeUserError(
      `The selected crop is smaller than ${minimumCropSize} × ${minimumCropSize} source pixels. Reduce zoom to avoid upscaling.`,
      "CROP_TOO_SMALL",
    );
  }

  const radians = (rotation * Math.PI) / 180;
  const rotatedWidth =
    Math.abs(Math.cos(radians) * sourceWidth) +
    Math.abs(Math.sin(radians) * sourceHeight);
  const rotatedHeight =
    Math.abs(Math.sin(radians) * sourceWidth) +
    Math.abs(Math.cos(radians) * sourceHeight);
  const tolerance = 3;

  if (
    cropArea.width > rotatedWidth + tolerance ||
    cropArea.height > rotatedHeight + tolerance ||
    cropArea.x < -tolerance ||
    cropArea.y < -tolerance ||
    cropArea.x + cropArea.width > rotatedWidth + tolerance ||
    cropArea.y + cropArea.height > rotatedHeight + tolerance ||
    Math.abs(cropArea.width - cropArea.height) >
      Math.max(cropArea.width, cropArea.height) * 0.02
  ) {
    throw makeUserError(
      "The crop selection is out of bounds. Adjust it and try again.",
      "INVALID_CROP",
    );
  }

  return {
    x: Math.max(0, Math.min(cropArea.x, rotatedWidth - cropArea.width)),
    y: Math.max(0, Math.min(cropArea.y, rotatedHeight - cropArea.height)),
    width: cropArea.width,
    height: cropArea.height,
  };
}

function drawCroppedCanvas(sourceBitmap, cropArea, rotation, outputSize) {
  const area = validateCropArea(
    cropArea,
    sourceBitmap.width,
    sourceBitmap.height,
    rotation,
  );

  const radians = (rotation * Math.PI) / 180;
  const rotatedWidth =
    Math.abs(Math.cos(radians) * sourceBitmap.width) +
    Math.abs(Math.sin(radians) * sourceBitmap.height);
  const rotatedHeight =
    Math.abs(Math.sin(radians) * sourceBitmap.width) +
    Math.abs(Math.cos(radians) * sourceBitmap.height);

  const canvas = document.createElement("canvas");
  canvas.width = outputSize;
  canvas.height = outputSize;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) {
    throw makeUserError(
      "Your browser could not initialize the image editor.",
      "CANVAS_UNAVAILABLE",
    );
  }

  context.clearRect(0, 0, outputSize, outputSize);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  // Map the source into the same rotated bounding-box coordinate system used by
  // react-easy-crop. This avoids allocating a huge intermediate rotated canvas.
  const scaleX = outputSize / area.width;
  const scaleY = outputSize / area.height;
  context.scale(scaleX, scaleY);
  context.translate(-area.x, -area.y);
  context.translate(rotatedWidth / 2, rotatedHeight / 2);
  context.rotate(radians);
  context.drawImage(
    sourceBitmap,
    -sourceBitmap.width / 2,
    -sourceBitmap.height / 2,
  );

  return canvas;
}

function canvasToWebP(canvas, quality) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(
              makeUserError(
                "Your browser failed to encode the image. Try another image or browser.",
                "ENCODING_FAILED",
              ),
            );
            return;
          }
          if (blob.type !== WEBP_MIME) {
            reject(
              makeUserError(
                "This browser could not encode WebP images. Please use an updated browser.",
                "WEBP_UNSUPPORTED",
              ),
            );
            return;
          }
          resolve(blob);
        },
        WEBP_MIME,
        quality,
      );
    } catch {
      reject(
        makeUserError(
          "Your browser failed to encode the image. Try another image or browser.",
          "ENCODING_FAILED",
        ),
      );
    }
  });
}

// Encode every candidate FROM THE SAME canvas; never lossy-encode a previous Blob.
// Prioritize the 700 KiB target, but allow up to 1 MiB without going below q=.75.
async function encodeCanvasWithPolicy(canvas) {
  const encode = (quality) => canvasToWebP(canvas, quality);
  return searchWebPQuality(encode, CONFIG);
}

async function searchWebPQuality(encode, config) {
  const high = await encode(config.initialQuality);
  if (high.size <= config.targetOutputBytes) {
    return { blob: high, quality: config.initialQuality, targetMet: true };
  }

  const low = await encode(config.minQuality);
  const target =
    low.size <= config.targetOutputBytes
      ? config.targetOutputBytes
      : config.maxOutputBytes;

  // When the preferred target is unattainable, seek the highest quality that
  // fits the hard ceiling instead of accepting q=.75 unnecessarily.
  if (high.size <= target) {
    return {
      blob: high,
      quality: config.initialQuality,
      targetMet: target === config.targetOutputBytes,
    };
  }
  if (low.size > target) {
    throw makeUserError(
      "This image exceeds 1 MiB even at the minimum quality. Try a simpler image or change the crop.",
      "OUTPUT_TOO_LARGE",
    );
  }

  let lo = config.minQuality;
  let hi = config.initialQuality;
  let bestBlob = low;
  let bestQuality = lo;

  for (let i = 0; i < config.maxQualitySearchAttempts; i++) {
    const quality = (lo + hi) / 2;
    const blob = await encode(quality);
    if (blob.size <= target) {
      bestBlob = blob;
      bestQuality = quality;
      lo = quality;
    } else {
      hi = quality;
    }
    if (hi - lo < 0.01) break;
  }
  return {
    blob: bestBlob,
    quality: bestQuality,
    targetMet: target === config.targetOutputBytes,
  };
}

async function processOnMainThread(file, cropArea, rotation) {
  let bitmap;
  let canvas;
  try {
    bitmap = await createImageBitmap(file);
    if (
      bitmap.width < CONFIG.minDimension ||
      bitmap.height < CONFIG.minDimension ||
      bitmap.width > CONFIG.maxDimension ||
      bitmap.height > CONFIG.maxDimension
    ) {
      throw makeUserError(
        "The decoded image dimensions are outside the permitted range.",
        "INVALID_DIMENSIONS",
      );
    }

    canvas = drawCroppedCanvas(bitmap, cropArea, rotation, CONFIG.outputSize);
    return await encodeCanvasWithPolicy(canvas);
  } finally {
    bitmap?.close?.();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

function processInWorker(file, cropArea, rotation, workerRef, workerUrl) {
  return new Promise((resolve, reject) => {
    let worker;
    let settled = false;
    let timeoutId;

    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      if (timeoutId) clearTimeout(timeoutId);
      if (worker) {
        worker.onmessage = null;
        worker.onerror = null;
        worker.onmessageerror = null;
        worker.terminate();
      }
      if (workerRef.current?.worker === worker) workerRef.current = null;
      callback(value);
    };

    try {
      if (typeof Worker === "undefined") {
        resolve(null);
        return;
      }
      // Load the self-contained classic worker from /public. This avoids
      // bundler-specific Worker URL rewriting in production deployments.
      worker = new Worker(workerUrl, { name: "product-image-cropper" });
    } catch {
      resolve(null);
      return;
    }

    workerRef.current = {
      worker,
      cancel: () => {
        finish(
          reject,
          makeUserError("Image processing was cancelled.", "ABORTED"),
        );
      },
    };

    worker.onmessage = (event) => {
      const data = event.data;
      if (!data || data.id !== 1) return;

      if (data.type === "SUCCESS") {
        finish(resolve, {
          blob: data.blob,
          quality: data.quality,
          targetMet: data.targetMet,
        });
        return;
      }

      if (data.type === "FALLBACK") {
        finish(resolve, null);
        return;
      }

      if (data.type === "ERROR") {
        const error = makeUserError(
          data.message || "Image processing failed.",
          data.code,
        );
        if (
          [
            "CANVAS_UNAVAILABLE",
            "WEBP_UNSUPPORTED",
            "ENCODING_UNAVAILABLE",
          ].includes(data.code)
        ) {
          finish(resolve, null);
        } else {
          finish(reject, error);
        }
      }
    };

    worker.onerror = () =>
      finish(
        reject,
        makeUserError(
          "Image processing worker crashed. Please retry.",
          "WORKER_ERROR",
        ),
      );
    worker.onmessageerror = () =>
      finish(
        reject,
        makeUserError(
          "Image worker returned an unreadable response.",
          "WORKER_MESSAGE_ERROR",
        ),
      );
    // Avoid leaving the UI stuck indefinitely if a worker script fails silently.
    timeoutId = setTimeout(
      () =>
        finish(
          reject,
          makeUserError(
            "Image processing timed out. Try again with a different image.",
            "PROCESSING_TIMEOUT",
          ),
        ),
      60_000,
    );

    try {
      worker.postMessage({
        type: "PROCESS",
        id: 1,
        file,
        cropArea,
        rotation,
        config: {
          minDimension: CONFIG.minDimension,
          maxDimension: CONFIG.maxDimension,
          outputSize: CONFIG.outputSize,
          targetOutputBytes: CONFIG.targetOutputBytes,
          maxOutputBytes: CONFIG.maxOutputBytes,
          initialQuality: CONFIG.initialQuality,
          minQuality: CONFIG.minQuality,
          maxQualitySearchAttempts: CONFIG.maxQualitySearchAttempts,
        },
      });
    } catch {
      finish(resolve, null);
    }
  });
}

function formatKB(bytes) {
  return (bytes / 1024).toFixed(1);
}

function safelyRevoke(urlRef) {
  if (urlRef.current) {
    URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  }
}

export default function ImageCropper({
  onImageReady,
  onError,
  existingImageUrl = null,
  className = "",
  disabled = false,
  workerUrl = "/workers/image-cropper.worker.js",
}) {
  const inputRef = useRef(null);
  const validationRef = useRef(0);
  const operationRef = useRef(0);
  const workerRef = useRef(null);
  const committedSourceUrlRef = useRef(null);
  const pendingSourceUrlRef = useRef(null);
  const resultUrlRef = useRef(null);
  const cropAreaRef = useRef(null);

  const [mode, setMode] = useState("select");
  const [source, setSource] = useState(null);
  const [pendingSource, setPendingSource] = useState(null);
  const [result, setResult] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [cropArea, setCropArea] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  const isCropping = mode === "crop" || mode === "processing";
  const isProcessing = mode === "processing";
  const isValidating = mode === "validating";
  const currentSource = pendingSource || source;

  const notifyError = useCallback(
    (message) => {
      setError(message);
      try {
        toast.add({ title: message, type: "error" });
      } catch (toastError) {
        console.error("ImageCropper toast error:", toastError);
      }
      setWarning("");
      try {
        onError?.(message);
      } catch (callbackError) {
        console.error("ImageCropper onError callback failed:", callbackError);
      }
    },
    [onError],
  );

  const notifySuccess = useCallback((message) => {
    try {
      toast.add({ title: message, type: "success" });
    } catch (toastError) {
      console.error("ImageCropper toast error:", toastError);
    }
  }, []);

  useEffect(() => {
    return () => {
      validationRef.current += 1;
      operationRef.current += 1;
      workerRef.current?.cancel?.();
      safelyRevoke(committedSourceUrlRef);
      safelyRevoke(pendingSourceUrlRef);
      safelyRevoke(resultUrlRef);
    };
  }, []);

  const handleFile = useCallback(
    async (file) => {
      if (!file || disabled || isProcessing || isValidating) return;

      const validationId = ++validationRef.current;
      setError("");
      setWarning("");
      setMode("validating");

      let candidateUrl = null;

      try {
        if (file.size <= 0) {
          throw new Error("The selected file is empty.");
        }
        if (file.size > CONFIG.maxInputBytes) {
          throw new Error("Choose an image smaller than or equal to 5 MB.");
        }

        const header = await file.slice(0, 12).arrayBuffer();
        if (validationId !== validationRef.current) return;

        const detectedMime = imageTypeFromHeader(header);
        if (!detectedMime || !ALLOWED_MIMES.has(detectedMime)) {
          throw new Error("Only valid PNG and WebP images are supported.");
        }

        const declaredMime = (file.type || "").toLowerCase();
        if (
          declaredMime &&
          declaredMime !== "application/octet-stream" &&
          declaredMime !== detectedMime
        ) {
          throw new Error("The file type does not match the image contents.");
        }

        candidateUrl = URL.createObjectURL(file);
        const dimensions = await loadImageDimensions(candidateUrl);
        if (validationId !== validationRef.current) {
          URL.revokeObjectURL(candidateUrl);
          return;
        }

        if (
          dimensions.width < CONFIG.minDimension ||
          dimensions.height < CONFIG.minDimension
        ) {
          throw new Error(
            "The image must be at least 1800 × 1800 pixels before cropping.",
          );
        }
        if (
          dimensions.width > CONFIG.maxDimension ||
          dimensions.height > CONFIG.maxDimension
        ) {
          throw new Error("Neither image dimension may exceed 6000 pixels.");
        }

        // Crops must separately meet 1800 pixels; high zoom can violate that.
        safelyRevoke(pendingSourceUrlRef);
        pendingSourceUrlRef.current = candidateUrl;
        setPendingSource({ file, url: candidateUrl, ...dimensions });
        candidateUrl = null;
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
        setCropArea(null);
        cropAreaRef.current = null;
        setMode("crop");
      } catch (caught) {
        if (candidateUrl) URL.revokeObjectURL(candidateUrl);
        if (validationId !== validationRef.current) return;
        setMode("select");
        notifyError(
          caught?.message || "Unable to load this image. Choose another file.",
        );
      }
    },
    [disabled, isProcessing, isValidating, notifyError],
  );

  const handleInputChange = useCallback(
    (event) => {
      const file = event.target.files?.[0] || null;
      // Allow selecting the same file again.
      event.target.value = "";
      if (file) void handleFile(file);
    },
    [handleFile],
  );

  const onCropComplete = useCallback((_, pixels) => {
    cropAreaRef.current = pixels;
    setCropArea(pixels);
  }, []);

  const cancelCrop = useCallback(() => {
    if (isProcessing) return;
    validationRef.current += 1;

    if (pendingSource) {
      safelyRevoke(pendingSourceUrlRef);
      setPendingSource(null);
    }

    setCropArea(null);
    cropAreaRef.current = null;
    setError("");
    setMode("select");
  }, [isProcessing, pendingSource]);

  const processImage = useCallback(async () => {
    const selectedSource = pendingSource || source;
    const selectedCropArea = cropAreaRef.current || cropArea;

    if (!selectedSource || !selectedCropArea || isProcessing || disabled)
      return;

    const operationId = ++operationRef.current;
    setError("");
    setWarning("");
    setMode("processing");

    let encoded;
    try {
      validateCropArea(
        selectedCropArea,
        selectedSource.width,
        selectedSource.height,
        rotation,
      );

      encoded = await processInWorker(
        selectedSource.file,
        selectedCropArea,
        rotation,
        workerRef,
        workerUrl,
      );

      if (!encoded) {
        encoded = await processOnMainThread(
          selectedSource.file,
          selectedCropArea,
          rotation,
        );
      }

      if (operationId !== operationRef.current) return;

      const blob = encoded.blob;
      if (!(blob instanceof Blob) || blob.type !== WEBP_MIME) {
        throw makeUserError(
          "Image processing did not produce a valid WebP file.",
          "INVALID_OUTPUT",
        );
      }
      if (blob.size > CONFIG.maxOutputBytes) {
        throw makeUserError(
          "The processed image exceeds the 1 MB output limit.",
          "OUTPUT_TOO_LARGE",
        );
      }

      const safeBaseName = selectedSource.file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 70);
      const outputFile = new File(
        [blob],
        `${safeBaseName || "product-image"}.webp`,
        {
          type: WEBP_MIME,
          lastModified: Date.now(),
        },
      );
      const outputUrl = URL.createObjectURL(outputFile);

      if (pendingSource) {
        safelyRevoke(committedSourceUrlRef);
        committedSourceUrlRef.current = pendingSource.url;
        pendingSourceUrlRef.current = null; // transfer URL ownership to committed source
        setSource(pendingSource);
        setPendingSource(null);
      }

      safelyRevoke(resultUrlRef);
      resultUrlRef.current = outputUrl;

      const stats = {
        originalSizeKB: formatKB(selectedSource.file.size),
        finalSizeKB: formatKB(outputFile.size),
        originalWidth: selectedSource.width,
        originalHeight: selectedSource.height,
        width: CONFIG.outputSize,
        height: CONFIG.outputSize,
        type: WEBP_MIME,
        quality: encoded.quality,
        targetMet: encoded.targetMet,
      };

      setResult({ file: outputFile, url: outputUrl, stats });
      setMode("select");

      try {
        const callbackResult = onImageReady?.(outputFile, stats);
        if (callbackResult && typeof callbackResult.catch === "function") {
          callbackResult.catch((callbackError) => {
            console.error(
              "ImageCropper onImageReady callback failed:",
              callbackError,
            );
          });
        }
      } catch (callbackError) {
        // A consumer callback failure is an application integration error,
        // not a failure to produce the image.
        console.error(
          "ImageCropper onImageReady callback failed:",
          callbackError,
        );
      }

      if (encoded.targetMet) {
        notifySuccess(
          `Image ready — ${stats.finalSizeKB} KB, 1800 × 1800 WebP.`,
        );
      } else {
        setWarning(
          `Image is ${stats.finalSizeKB} KB. The 700 KB target could not be met without stronger compression, so image quality was prioritized.`,
        );
        notifySuccess("Image processed successfully.");
      }
    } catch (caught) {
      if (operationId !== operationRef.current) return;
      setMode("crop");
      notifyError(
        caught?.message ||
          "Image processing failed. Adjust the crop or choose another image.",
      );
    }
  }, [
    pendingSource,
    source,
    cropArea,
    rotation,
    isProcessing,
    disabled,
    onImageReady,
    notifyError,
    notifySuccess,
    workerUrl,
  ]);

  const handleDrop = useCallback(
    (event) => {
      event.preventDefault();
      setIsDragging(false);
      if (disabled || isProcessing || isValidating || isCropping) return;
      const files = event.dataTransfer?.files;
      if (files?.length > 1) {
        notifyError("Please drop only one image at a time.");
        return;
      }
      if (files?.length === 1) void handleFile(files[0]);
    },
    [disabled, isProcessing, isValidating, isCropping, handleFile, notifyError],
  );

  const displayUrl = result?.url || existingImageUrl;
  const cropHasNativeResolution = Boolean(
    cropArea &&
    cropArea.width >= CONFIG.outputSize &&
    cropArea.height >= CONFIG.outputSize,
  );
  const showStats = Boolean(result?.stats) && mode === "select";

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {!isCropping ? (
        <>
          <label
            onDragOver={(event) => {
              event.preventDefault();
              if (!disabled && mode === "select") setIsDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            aria-disabled={disabled || isValidating}
            className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 border-dashed text-sm font-medium transition-colors ${
              isDragging
                ? "border-[#552C1E]/60 bg-[#F8F3EE]"
                : "border-[#c7c6c6]/60"
            } ${disabled || isValidating ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
          >
            {displayUrl ? (
              <>
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundColor: "#ffffff",
                    backgroundImage:
                      "linear-gradient(45deg,#e8e8e8 25%,transparent 25%),linear-gradient(-45deg,#e8e8e8 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e8e8e8 75%),linear-gradient(-45deg,transparent 75%,#e8e8e8 75%)",
                    backgroundSize: "20px 20px",
                    backgroundPosition: "0 0,0 10px,10px -10px,-10px 0",
                  }}
                >
                  <Image
                    src={displayUrl}
                    alt="Product image preview"
                    fill
                    sizes="1px"
                    className="object-contain"
                    draggable={false}
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/65 to-transparent px-4 pb-4 pt-10 text-center text-white">
                  {isValidating
                    ? "Checking image…"
                    : "Choose a different image or drop it here"}
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#F8F3EE] px-4 text-center text-[#7C5B5E]/80 text-sm xs:text-base">
                {isValidating ? (
                  <Spinner className="size-5 sm:size-6 text-bakery-darkest" />
                ) : (
                  <ImagePlus className="size-6 sm:size-8" strokeWidth={1.7} />
                )}

                {isValidating ? (
                  ""
                ) : (
                  <>
                    <span>Choose an image or drop it here</span>
                    <span className="text-xs xs:text-sm font-medium">
                      PNG or WebP · Up to 5 MB
                    </span>
                  </>
                )}
              </div>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/webp"
              onChange={handleInputChange}
              disabled={disabled || isValidating || isProcessing}
              className="sr-only"
              aria-label="Choose product image"
            />
          </label>

          {showStats && (
            <div className="rounded-lg bg-[#F8F3EE] p-3 text-sm font-medium text-[#552C1E]">
              <p className="font-semibold text-emerald-700">Image Ready</p>
              <p>
                Original: {result.stats.originalSizeKB} KB (
                {result.stats.originalWidth} × {result.stats.originalHeight})
              </p>
              <p>
                Final: {result.stats.finalSizeKB} KB ({result.stats.width} ×{" "}
                {result.stats.height})
              </p>
              <p>Format: WebP · Quality: {result.stats.quality.toFixed(2)}</p>
              {!result.stats.targetMet && (
                <p className="mt-1 text-amber-800">
                  The 700 KB target could not be met without more aggressive
                  compression. Quality was prioritized; the 1 MB maximum was
                  respected.
                </p>
              )}
              {source && (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("crop");
                  }}
                  disabled={disabled}
                  className="mt-3 w-full cursor-pointer rounded-xl border border-[#552C1E]/20 px-4 py-3 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Adjust crop
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
            {currentSource && (
              <Cropper
                key={currentSource.url}
                image={currentSource.url}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                cropShape="rect"
                showGrid
                minZoom={1}
                maxZoom={CONFIG.maxZoom}
                zoomSpeed={0.5}
                restrictPosition
                roundCropAreaPixels
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={onCropComplete}
              />
            )}
            {isProcessing && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/55">
                <Spinner className="size-5 sm:size-6 text-white z-30" />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 sm:gap-6 text-xs font-medium text-[#552C1E]">
              <label htmlFor="image-cropper-zoom" className="w-12 shrink-0">
                Zoom
              </label>
              <input
                id="image-cropper-zoom"
                type="range"
                min="1"
                max={CONFIG.maxZoom}
                step="0.01"
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                disabled={isProcessing || disabled}
                className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-bakery-darker [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-bakery-darker [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-stone-400 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-stone-400 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:scale-110 disabled:cursor-not-allowed"
              />
              <span className="w-10 shrink-0 text-right">
                {zoom.toFixed(1)}×
              </span>
            </div>

            <div className="flex items-center gap-4 sm:gap-6 text-xs font-medium text-[#552C1E]">
              <label htmlFor="image-cropper-rotation" className="w-12 shrink-0">
                Rotation
              </label>
              <input
                id="image-cropper-rotation"
                type="range"
                min="-180"
                max="180"
                step="1"
                value={rotation}
                onChange={(event) => setRotation(Number(event.target.value))}
                disabled={isProcessing || disabled}
                className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-bakery-darker [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-bakery-darker [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-stone-400 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-stone-400 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:scale-110 disabled:cursor-not-allowed"
              />
              <span className="w-10 shrink-0 text-right">{rotation}°</span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={cancelCrop}
                disabled={isProcessing || disabled}
                className="w-full cursor-pointer rounded-xl border border-[#552C1E]/20 px-4 py-3 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={processImage}
                disabled={
                  isProcessing ||
                  disabled ||
                  !cropArea ||
                  !cropHasNativeResolution
                }
                className="w-full cursor-pointer rounded-xl bg-[#FFCB59] px-4 py-3 text-sm font-semibold text-[#2b1711] transition-all duration-300 hover:-rotate-1 hover:shadow-[0_0_15px_rgba(255,203,89,0.5)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none"
              >
                {isProcessing ? (
                  <Spinner className="size-5 sm:size-6 text-bakery-darkest mx-auto" />
                ) : (
                  "Process image"
                )}
              </button>
            </div>
            {cropArea && !cropHasNativeResolution && (
              <p
                role="status"
                className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900"
              >
                This crop is below 1800 × 1800 source pixels. Reduce zoom before
                processing; the image will not be upscaled.
              </p>
            )}
          </div>
        </>
      )}

      {error && (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}
      {warning && !error && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900"
        >
          {warning}
        </p>
      )}
    </div>
  );
}
