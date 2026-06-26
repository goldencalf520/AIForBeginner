export const BLOB_MAX_UPLOAD_SIZE_BYTES = 1024 * 1024 * 1024;
export const BLOB_MULTIPART_UPLOAD_MIN_BYTES = 100 * 1024 * 1024;

export function blobUploadTokenOptions() {
  return {
    maximumSizeInBytes: BLOB_MAX_UPLOAD_SIZE_BYTES,
    addRandomSuffix: true,
  };
}
