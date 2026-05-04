import CryptoJS from 'crypto-js';

const SECRET_KEY = import.meta.env.VITE_ENCRYPT_KEY || ' envVITE_ENCRYPT_KEY=my-super-secret-key-32-chars-1234'; 

// ⚠️ غير الـ fallback ده في الإنتاج وحطه في .env

export const encrypt = (data: any): string => {
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY);
  return encrypted.toString();
};

export const decrypt = (encryptedData: string): any => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch (e) {
    console.error('Decryption failed');
    return null;
  }
};