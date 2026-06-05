/**
 * Sinh Google Drive thumbnail URL tu file ID.
 * @param {string} fileId - Google Drive file ID
 * @param {number} size - chieu rong mong muon (px)
 * @return {string} URL thumbnail
 */
export function driveUrl(fileId, size) {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`;
}
