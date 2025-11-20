// import { isValueExist } from "src/app/utility/Helper";
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
export function encrypt(data:any) {
  let secret = (environment.SecretKey || "");
  return CryptoJS.AES.encrypt(JSON.stringify(data), secret,
    {
      keySize: 128 / 8,
      // iv: secret,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }).toString();
}

export function decrypt(data:any) {
  let secret = (environment.SecretKey || "");
  return JSON.parse(CryptoJS.enc.Utf8.stringify(CryptoJS.AES.decrypt(data, secret,
    {
      keySize: 128 / 8,
      // iv: secret,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    })));
}
