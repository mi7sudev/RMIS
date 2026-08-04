import CryptoJS from 'crypto-js';

export function decryptNodeEncryptedAES(encryptedText, secretKey) {
  const [ivHex, encryptedHex] = encryptedText.split(':');

  const iv = CryptoJS.enc.Hex.parse(ivHex);
  const encrypted = CryptoJS.enc.Hex.parse(encryptedHex);

  // Node key derivation: sha256(secretKey), base64 encoded, then first 32 chars taken as key string
  const sha256Hash = CryptoJS.SHA256(secretKey).toString(CryptoJS.enc.Base64);
  const keyString = sha256Hash.substr(0, 32); // first 32 chars of base64 string

  // Convert key string to WordArray (UTF-8)
  const key = CryptoJS.enc.Utf8.parse(keyString);

  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: encrypted },
    key,
    {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  return decrypted.toString(CryptoJS.enc.Utf8);
}
