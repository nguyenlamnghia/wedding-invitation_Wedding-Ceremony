/**
 * Sinh Google Drive image URL tu file ID, dung CDN lh3.googleusercontent.com.
 *
 * Khong dung drive.google.com/thumbnail vi endpoint do tuong tac (interactive):
 * tra ve 302 redirect, set cookie, va bi gioi han toc do (rate-limit) khi mot
 * trinh duyet tai nhieu anh lien tiep — gay loi "lan dau hien, vao lai thi hong".
 * lh3.googleusercontent.com/d/<id>=w<size> la CDN dich cuoi cung ma /thumbnail
 * redirect toi: cung anh da resize server-side, nhung khong redirect, khong
 * cookie, khong rate-limit — phu hop nhung tab <img>.
 *
 * @param {string} fileId - Google Drive file ID
 * @param {number} size - chieu rong mong muon (px)
 * @return {string} URL anh tu CDN
 */
export function driveUrl(fileId, size) {
  return `https://lh3.googleusercontent.com/d/${fileId}=w${size}`;
}
