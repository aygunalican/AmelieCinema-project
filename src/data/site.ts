export const SITE = {
  name: 'Amélie Cinema',
  email: 'ameliecinema@gmail.com',
  phone: '+994 50 123 45 67',
  address: '28 May Street, Baku, Azerbaijan',
  hours: 'Daily · 10:00 – 02:00',
  socials: [
    { label: 'Instagram', short: 'IG', href: 'https://instagram.com/' },
    { label: 'Facebook', short: 'FB', href: 'https://facebook.com/' },
    { label: 'TikTok', short: 'TT', href: 'https://tiktok.com/' },
    { label: 'YouTube', short: 'YT', href: 'https://youtube.com/' },
  ],
}

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, '')}`