import CryptoJS from "crypto-js";

const SECRET_KEY = "mysecretkey123";

export const encryptData = (text: string) => {
    return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
};

export const decryptData = (ciphertext: string) => {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};
