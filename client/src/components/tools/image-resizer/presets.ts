export interface ResizePreset {
  id: string;
  category: string;
  label: string;
  w: number;
  h: number;
  note?: string;
}

export const RESIZE_PRESETS: ResizePreset[] = [
  // Instagram
  { id: 'ig-square', category: 'Instagram', label: 'Square Post', w: 1080, h: 1080 },
  { id: 'ig-portrait', category: 'Instagram', label: 'Portrait Post', w: 1080, h: 1350 },
  { id: 'ig-story', category: 'Instagram', label: 'Story / Reel Cover', w: 1080, h: 1920 },
  // YouTube
  { id: 'yt-thumb', category: 'YouTube', label: 'Thumbnail', w: 1280, h: 720 },
  { id: 'yt-banner', category: 'YouTube', label: 'Channel Banner', w: 2560, h: 1440 },
  { id: 'yt-profile', category: 'YouTube', label: 'Profile Image', w: 800, h: 800 },
  // Facebook
  { id: 'fb-post', category: 'Facebook', label: 'Post', w: 1200, h: 630 },
  { id: 'fb-cover', category: 'Facebook', label: 'Cover Photo', w: 820, h: 312 },
  // Other Platforms
  { id: 'li-post', category: 'Other Platforms', label: 'LinkedIn Post', w: 1200, h: 627 },
  { id: 'x-post', category: 'Other Platforms', label: 'X / Twitter Post', w: 1200, h: 675 },
  { id: 'pin-pin', category: 'Other Platforms', label: 'Pinterest Pin', w: 1000, h: 1500 },
  { id: 'tt-video', category: 'Other Platforms', label: 'TikTok Cover', w: 1080, h: 1920 },
  // General
  { id: 'gen-hd', category: 'General', label: 'HD (720p)', w: 1280, h: 720 },
  { id: 'gen-fhd', category: 'General', label: 'Full HD (1080p)', w: 1920, h: 1080 },
  { id: 'gen-4k', category: 'General', label: '4K UHD', w: 3840, h: 2160 },
  // Document & ID
  { id: 'doc-passport', category: 'Document & ID', label: 'Passport (2×2 in @300DPI)', w: 600, h: 600, note: '300 DPI' },
  { id: 'doc-a4', category: 'Document & ID', label: 'A4 (@300DPI)', w: 2480, h: 3508, note: '300 DPI' },
  { id: 'doc-sig', category: 'Document & ID', label: 'Signature', w: 300, h: 100 },
];

export const CROP_ASPECT_RATIOS: { label: string; value: number | null }[] = [
  { label: 'Free', value: null },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:2', value: 3 / 2 },
  { label: '16:9', value: 16 / 9 },
  { label: '9:16', value: 9 / 16 },
  { label: '4:5', value: 4 / 5 },
  { label: '5:4', value: 5 / 4 },
];
