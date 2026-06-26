export const BLOB_MAX_UPLOAD_SIZE_BYTES = 1024 * 1024 * 1024;
export const BLOB_MULTIPART_UPLOAD_MIN_BYTES = 100 * 1024 * 1024;

export const BLOB_ALLOWED_CONTENT_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
] as const;

export function blobUploadTokenOptions() {
  return {
    allowedContentTypes: [...BLOB_ALLOWED_CONTENT_TYPES],
    maximumSizeInBytes: BLOB_MAX_UPLOAD_SIZE_BYTES,
    addRandomSuffix: true,
  };
}
