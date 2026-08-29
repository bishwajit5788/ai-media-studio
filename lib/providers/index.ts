import { ProviderConfig } from './types';
import {
  MockPhotoBgRemovalProvider,
  MockVideoBgRemovalProvider,
  MockPhotoEnhancementProvider,
  MockVideoEnhancementProvider,
} from './mock-providers';
import { RemoveBgProvider } from './removebg-provider';
import { PicsartTopazVideoProvider } from './picsart-video-provider';

export * from './types';
export * from './mock-providers';
export * from './removebg-provider';
export * from './picsart-video-provider';

let cachedConfig: ProviderConfig | null = null;

export function getProviders(): ProviderConfig {
  if (cachedConfig) return cachedConfig;

  // 1. Photo BG Removal
  const removeBgKey = process.env.REMOVEBG_API_KEY;
  const photoBgRemoval = removeBgKey
    ? new RemoveBgProvider(removeBgKey)
    : new MockPhotoBgRemovalProvider();

  // 2. Video BG Removal
  const videoBgRemoval = new MockVideoBgRemovalProvider();

  // 3. Photo Enhancement
  const photoEnhancement = new MockPhotoEnhancementProvider();

  // 4. Video Enhancement (Picsart Topaz or Mock)
  const picsartKey = process.env.PICSART_API_KEY;
  const videoEnhancement = picsartKey
    ? new PicsartTopazVideoProvider(picsartKey)
    : new MockVideoEnhancementProvider();

  console.log(`[PixelForge AI Providers Initialized]:
  • Photo BG: ${photoBgRemoval.name}
  • Video BG: ${videoBgRemoval.name}
  • Photo Enhance: ${photoEnhancement.name}
  • Video Enhance: ${videoEnhancement.name}`);

  cachedConfig = {
    photoBgRemoval,
    videoBgRemoval,
    photoEnhancement,
    videoEnhancement,
  };

  return cachedConfig;
}

export const getProvider = getProviders;
