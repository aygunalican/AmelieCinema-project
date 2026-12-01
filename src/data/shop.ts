import type { EventItem } from '../components/EventCard'
import type { CostumeItem } from '../components/CostumeCard'

export const EVENTS: EventItem[] = [
  { id: 'ev-001', title: 'Harry Potter Night', subtitle: 'Art in Prague · Court of Rudolf II', dateFrom: '19 MARCH', dateTo: '30 JUNE', location: 'RICHELIEU WING', price: 22, ticketNo: '#EV001', tag: 'THEME NIGHT', image: 'https://i.pinimg.com/736x/ed/38/55/ed38553a1dfbfc50a32f7088838ea7f2.jpg' },
  { id: 'ev-002', title: "90's Night", subtitle: 'The Adolphe Thiers Collection', dateFrom: '14 MAY', dateTo: '25 AUGUST', location: 'MEZZANINE NAPOLÉON', price: 27, ticketNo: '#EV002', tag: 'DISCO', image: 'https://i.pinimg.com/1200x/e4/a3/36/e4a3362258e1751cf2be4f9f8ddee898.jpg' },
  { id: 'ev-003', title: '1950 Revolution', subtitle: 'Born in Guadeloupe', dateFrom: '13 NOVEMBER', dateTo: '17 FEBRUARY', location: 'SULLY WING · L1', price: 22, ticketNo: '#EV003', tag: 'EXHIBITION', image: 'https://i.pinimg.com/1200x/f1/47/f0/f147f01c054e793cd9c959bee0efd414.jpg' },
  { id: 'ev-004', title: 'JAZZ NIGHT', subtitle: 'Adolph Friedrich von Menzel · Selection', dateFrom: '05 OCT', dateTo: '10 OCT', location: 'THE BRITISH MUSEUM', price: 35, ticketNo: '#EV004', tag: 'LIVE MUSIC', image: 'https://i.pinimg.com/736x/5d/a7/58/5da758f43f06466ade18d398802e6548.jpg' },
]

export const COSTUMES: CostumeItem[] = [
  { id: 'co-001', title: 'Scream:Ghostface', era: '20th Century · Venice', includes: 'Mask · Tricorn Hat · Cape', price: 89, available: 3, ticketNo: '#CO001', tag: 'CARNIVALE', image: 'https://i.pinimg.com/1200x/83/e5/e9/83e5e9c6407421551f23188ae6121a89.jpg' },
  { id: 'co-002', title: 'Kill Bill', era: '20th Century · Florence', includes: 'Gown · Corset · Headdress', price: 125, available: 2, ticketNo: '#CO002', tag: 'MASQUERADE', image: 'https://i.pinimg.com/736x/10/26/7b/10267b24f1e2494600479ffe136bb01a.jpg' },
  { id: 'co-003', title: 'American Psycho', era: '20th Century · Versailles', includes: 'Coat · Breeches · Wig', price: 110, available: 5, ticketNo: '#CO003', tag: 'GALA', image: 'https://i.pinimg.com/736x/65/af/1a/65af1a73c2ef44c0431e8ac5ae0012c5.jpg' },
  { id: 'co-004', title: 'The Umbrella Academy', era: '21st Century · London', includes: 'Ball Gown · Gloves · Tiara', price: 145, available: 1, ticketNo: '#CO004', tag: 'EXCLUSIVE', image: 'https://i.pinimg.com/1200x/d4/84/64/d48464c139fa3f26135141106f762d3a.jpg' },
]