import CryptoJS from 'crypto-js';

export const encryptData = (data: string, masterKey: string) => {
  return CryptoJS.AES.encrypt(data, masterKey).toString();
};

export const decryptData = (ciphertext: string, masterKey: string) => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, masterKey);
  return bytes.toString(CryptoJS.enc.Utf8);
};

export const hashMasterPassword = (password: string) => {
  return CryptoJS.SHA256(password).toString();
};
