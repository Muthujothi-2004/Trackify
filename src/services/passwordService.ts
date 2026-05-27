import CryptoJS from 'crypto-js';

/**
 * Encrypts a password using AES encryption and the secret key from environment variables.
 * @param password The plain text password to encrypt
 * @returns The encrypted password (ciphertext) as a string
 */
export function encryptPassword(password: string): string {
  const secretKey = process.env.PASSWORD_SECRET_KEY;
  if (!secretKey) {
    throw new Error('PASSWORD_SECRET_KEY is not defined in process.env');
  }
  return CryptoJS.AES.encrypt(password, secretKey).toString();
}

/**
 * Decrypts an AES-encrypted password using the secret key from environment variables.
 * @param encryptedPassword The encrypted password (ciphertext) to decrypt
 * @returns The decrypted plain text password
 */
export function decryptPassword(encryptedPassword: string): string {
  const secretKey = process.env.PASSWORD_SECRET_KEY;
  if (!secretKey) {
    throw new Error('PASSWORD_SECRET_KEY is not defined in process.env');
  }
  const bytes = CryptoJS.AES.decrypt(encryptedPassword, secretKey);
  const originalText = bytes.toString(CryptoJS.enc.Utf8);
  if (!originalText) {
    throw new Error('Decryption failed. The secret key might be invalid or the ciphertext is corrupted.');
  }
  return originalText;
}
