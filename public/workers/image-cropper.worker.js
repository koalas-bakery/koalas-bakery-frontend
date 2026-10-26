/* Bundled module Web Worker for ImageCropper.jsx. */

const WEBP_MIME = "image/webp";

function makeError(message, code = "IMAGE_PROCESSING_FAILED") {
  const error = new Error(message);
  error.code = code;
  return error;
}

function validateCropArea(cropArea, sourceWidth, sourceHeight, rotation, minimumCropSize = 1800) {
  if (
    !cropArea ||
    ![cropArea.x, cropArea.y, cropArea.width, cropArea.height].every(Number.isFinite) ||
    cropArea.width <= 0 ||
    cropArea.height <= 0
  ) {
    throw makeError("The crop area is invalid. Adjust the crop and try again.", "INVALID_CROP");
  }
  if (cropArea.width < minimumCropSize || cropArea.height < minimumCropSize) {
    throw makeError(
      `The selected crop is smaller than ${minimumCropSize} × ${minimumCropSize} source pixels. Reduce zoom to avoid upscaling.`,
      "CROP_TOO_SMALL"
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
    Math.abs(cropArea.width - cropArea.height) > Math.max(cropArea.width, cropArea.height) * 0.02
  ) {
    throw makeError("The crop selection is out of bounds. Adjust it and try again.", "INVALID_CROP");
  }

  return {
    x: Math.max(0, Math.min(cropArea.x, rotatedWidth - cropArea.width)),
    y: Math.max(0, Math.min(cropArea.y, rotatedHeight - cropArea.height)),
    width: cropArea.width,
    height: cropArea.height,
  };
}

function drawCroppedCanvas(sourceBitmap, cropArea, rotation, outputSize) {
  const area = validateCropArea(cropArea, sourceBitmap.width, sourceBitmap.height, rotation, outputSize);
  const radians = (rotation * Math.PI) / 180;
  const rotatedWidth =
    Math.abs(Math.cos(radians) * sourceBitmap.width) +
    Math.abs(Math.sin(radians) * sourceBitmap.height);
  const rotatedHeight =
    Math.abs(Math.sin(radians) * sourceBitmap.width) +
    Math.abs(Math.cos(radians) * sourceBitmap.height);

  const canvas = new OffscreenCanvas(outputSize, outputSize);
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) {
    throw makeError("Offscreen canvas is unavailable in this browser.", "CANVAS_UNAVAILABLE");
  }

  context.clearRect(0, 0, outputSize, outputSize);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.scale(outputSize / area.width, outputSize / area.height);
  context.translate(-area.x, -area.y);
  context.translate(rotatedWidth / 2, rotatedHeight / 2);
  context.rotate(radians);
  context.drawImage(sourceBitmap, -sourceBitmap.width / 2, -sourceBitmap.height / 2);
  return canvas;
}

async function canvasToWebP(canvas, quality) {
  let blob;
  try {
    blob = await canvas.convertToBlob({ type: WEBP_MIME, quality });
  } catch {
    throw makeError("The browser failed to encode WebP in the image worker.", "ENCODING_UNAVAILABLE");
  }
  if (!blob || blob.type !== WEBP_MIME) {
    throw makeError("WebP encoding is unavailable in the image worker.", "WEBP_UNSUPPORTED");
  }
  return blob;
}

async function encodeCanvasWithPolicy(canvas, config) {
  const high = await canvasToWebP(canvas, config.initialQuality);
  if (high.size <= config.targetOutputBytes) {
    return { blob: high, quality: config.initialQuality, targetMet: true };
  }

  const low = await canvasToWebP(canvas, config.minQuality);
  const target = low.size <= config.targetOutputBytes
    ? config.targetOutputBytes
    : config.maxOutputBytes;

  if (high.size <= target) {
    return { blob: high, quality: config.initialQuality, targetMet: target === config.targetOutputBytes };
  }
  if (low.size > target) {
    throw makeError(
      "This image exceeds 1 MiB even at the minimum quality. Try a simpler image or change the crop.",
      "OUTPUT_TOO_LARGE"
    );
  }

  let lo = config.minQuality;
  let hi = config.initialQuality;
  let bestBlob = low;
  let bestQuality = lo;
  for (let i = 0; i < config.maxQualitySearchAttempts; i++) {
    const quality = (lo + hi) / 2;
    const blob = await canvasToWebP(canvas, quality);
    if (blob.size <= target) {
      bestBlob = blob;
      bestQuality = quality;
      lo = quality;
    } else {
      hi = quality;
    }
    if (hi - lo < 0.01) break;
  }
  return { blob: bestBlob, quality: bestQuality, targetMet: target === config.targetOutputBytes };
}

self.addEventListener("message", async (event) => {
  const data = event.data;
  if (!data || data.type !== "PROCESS") return;

  const { id, file, cropArea, rotation, config } = data;
  let bitmap;
  let canvas;

  try {
    if (typeof OffscreenCanvas === "undefined" || typeof createImageBitmap !== "function") {
      self.postMessage({ type: "FALLBACK", id });
      return;
    }

    if (!(file instanceof Blob) || file.size <= 0) {
      throw makeError("The selected image data is invalid.", "INVALID_FILE");
    }

    bitmap = await createImageBitmap(file);
    if (
      bitmap.width < config.minDimension ||
      bitmap.height < config.minDimension ||
      bitmap.width > config.maxDimension ||
      bitmap.height > config.maxDimension
    ) {
      throw makeError("The decoded image dimensions are outside the permitted range.", "INVALID_DIMENSIONS");
    }

    canvas = drawCroppedCanvas(bitmap, cropArea, rotation, config.outputSize);
    const result = await encodeCanvasWithPolicy(canvas, config);

    self.postMessage({
      type: "SUCCESS",
      id,
      blob: result.blob,
      quality: result.quality,
      targetMet: result.targetMet,
    });
  } catch (caught) {
    const code = caught?.code || "IMAGE_PROCESSING_FAILED";
    if (["CANVAS_UNAVAILABLE", "WEBP_UNSUPPORTED", "ENCODING_UNAVAILABLE"].includes(code)) {
      self.postMessage({ type: "FALLBACK", id });
    } else {
      self.postMessage({
        type: "ERROR",
        id,
        code,
        message: caught?.message || "Image processing failed.",
      });
    }
  } finally {
    bitmap?.close?.();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
});
