// The organisation's name as it appears beside the logo, in both the navbar and
// the home page hero. Edited from Admin → Hero & Logo Name (`brand` section).

import { useCMSSection } from './useCMSSection'

export interface Brand {
  name: string
  descriptor: string
  location: string
}

const DEFAULT_BRAND: Brand = {
  name: 'Ascension Group',
  descriptor: 'Social Welfare Society',
  location: 'Kolkata',
}

export function useBrand(): Brand {
  const { data } = useCMSSection<Brand>('brand', DEFAULT_BRAND)
  return {
    // The name carries the hero and the navbar, so it can never be blank.
    name: (data?.name || '').trim() || DEFAULT_BRAND.name,
    descriptor: (data?.descriptor ?? '').trim(),
    location: (data?.location ?? '').trim(),
  }
}
