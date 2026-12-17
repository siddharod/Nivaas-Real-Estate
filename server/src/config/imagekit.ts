import ImageKit from 'imagekit';
import { env } from './env.js';

let client: ImageKit | null = null;

export function getImageKitClient(): ImageKit | null {
  if (!env.hasImageKitConfig) {
    return null;
  }
  if (!client) {
    client = new ImageKit({
      publicKey: env.IMAGEKIT_PUBLIC_KEY,
      privateKey: env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
    });
  }
  return client;
}
