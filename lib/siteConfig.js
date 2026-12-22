/**
 * Shared site-wide branding and sample business configuration.
 * Note: Address, phone, and hours below are sample data for demonstration.
 */
export const CAFE_NAME = 'Brew & Bite Café';

/**
 * Visual theme switch: 'christmas' (festive menu board) or 'default' (classic caramel/espresso).
 */
export const SITE_THEME = 'christmas';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export const SITE_CONFIG = {
  name: CAFE_NAME,
  description:
    'Freshly brewed coffee, warm snacks, and house-made desserts in Kalamassery, Kochi.',
  // Sample business address (Kalamassery, Kochi, Kerala)
  address: {
    streetAddress: '24 University Road, South Kalamassery',
    addressLocality: 'Kalamassery, Kochi',
    addressRegion: 'Kerala',
    postalCode: '683104',
    addressCountry: 'IN',
  },
  formattedAddress:
    '24 University Road, South Kalamassery, Kochi, Kerala 683104',
  // Sample phone number
  telephone: '+91-484-555-0142',
  openingHours: 'Mo-Su 08:00-22:00',
  openingHoursDisplay: 'Daily, 8:00 AM – 10:00 PM',
  cuisine: 'Coffee, Snacks, Desserts',
};
