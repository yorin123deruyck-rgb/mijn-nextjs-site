
import data from '@/app/lib/placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

// Ensure we always have an array even if the JSON import is tricky
export const PlaceHolderImages: ImagePlaceholder[] = data?.placeholderImages || [];
