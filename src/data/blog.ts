export interface BlogPost {
  id: number
  month: string
  headline: string      // kartda yeke-yeke yazılan başlıq
  title: string         // detail səhifəsinin tam başlığı
  category: string
  date: string
  color: string         // vintage rəng (kart + kağız tonu)
  ink: string           // rəngli kartdakı yazı rəngi
  image: string
  caption: string
  excerpt: string
  paragraphs: string[]
  ctaLabel: string
  ctaTo: string
}

export const BLOGS: BlogPost[] = [
  {
    id: 1,
    month: 'December',
    headline: 'Scorsese',
    title: 'Martin Scorsese: A Retrospective Month',
    category: 'Director',
    date: 'December 2026',
    color: '#c98f1a', // vintage sarı
    ink: '#fbeccb',
    image: 'https://i.pinimg.com/1200x/53/64/83/5364831dfb973d305347034b45a8dc1c.jpg',
    caption: 'Martin Scorsese, the poet of the American street.',
    excerpt: 'A whole month of the master’s films on our big screen.',
    paragraphs: [
      'Few directors have shaped modern cinema the way Martin Scorsese has. His restless camera, his street-level characters and his love of music turned crime stories into something close to opera.',
      'This December, Amélie Cinema dedicates its main hall to his work, one film per evening, projected the way they were meant to be seen: big, loud and in the dark.',
      'We open the month with Taxi Driver and close it with a night of his later, more reflective films. In between you will find Raging Bull, Goodfellas and other landmarks.',
      'Every ticket includes a small printed card with a still from that night’s film. Collect all of them and get a free popcorn on the last evening.',
    ],
    ctaLabel: 'Get tickets',
    ctaTo: '/products',
  },
  {
    id: 2,
    month: '2027',
    headline: '44 Films',
    title: '44 Films Coming Soon to Amélie Cinema',
    category: 'Upcoming',
    date: 'January 2027',
    color: '#a3261c', // vintage qırmızı
    ink: '#fbeccb',
    image: 'https://i.pinimg.com/736x/d1/4a/92/d14a924adf6f932c3fd63f4344abff81.jpg',
    caption: 'The next year on our screen starts here.',
    excerpt: 'Blockbusters, indie gems and long-awaited sequels.',
    paragraphs: [
      'Forty-four films are on our list for the coming year. Some are big studio events, some are small festival favourites that rarely reach the big screen in our city.',
      'We grouped them into three families: the spectacles, the stories that stay with you, and the surprises.',
      'The spectacles are large-scale science fiction, adventure and long-awaited sequels. They get our biggest hall and the loudest sound system.',
      'A few titles stay secret until the week of release. Follow our blog and our Wishlist to be the first to know.',
    ],
    ctaLabel: 'See what’s showing',
    ctaTo: '/products',
  },
  {
    id: 3,
    month: 'December',
    headline: 'Hip-Hop Night',
    title: 'Hip-Hop Night in Our Activity Hall',
    category: 'Event',
    date: 'December 12, 2026',
    color: '#5d6b34', // vintage yaşıl
    ink: '#fbeccb',
    image: 'https://i.pinimg.com/736x/64/cb/c8/64cbc8a26912619967558e9f36d330bc.jpg',
    caption: 'Music, film and a live DJ under one roof.',
    excerpt: 'A new kind of night: beats, visuals and a hip-hop film screening.',
    paragraphs: [
      'Our activity hall is usually quiet. On December 12 it turns into a hip-hop night: a live DJ set, a short film screening and an open floor for anyone who wants to move.',
      'Doors open at 19:00. At 20:00 we start with a screening of a hip-hop documentary, followed by the DJ set, with a short break at the bar in between.',
      'Places are limited, so tickets are sold in advance only. Come in your best street style: the best outfit gets a free ticket to the next event.',
    ],
    ctaLabel: 'Reserve a place',
    ctaTo: '/products',
  },
  {
    id: 4,
    month: 'November',
    headline: 'Costumes',
    title: 'Hunger Games Costumes Have Arrived',
    category: 'News',
    date: 'November 2026',
    color: '#6e3b1f', // vintage şabalıdı
    ink: '#fbeccb',
    image: 'https://i.pinimg.com/736x/2f/b3/94/2fb394dca9c9248695cf771814ef4999.jpg',
    caption: 'New costume collection, inspired by the latest Hunger Games film.',
    excerpt: 'Our costume shop opens with a collection made for the new film.',
    paragraphs: [
      'With the new Hunger Games film on our screens, we are opening the costume corner of Amélie Cinema. Everything in the first collection is inspired by the film’s world.',
      'Capitol-style jackets, arena outfits, accessories and small props. Sizes run from kids to adults, and every piece is available in the shop and online.',
      'This is only the beginning. Each time a big film arrives, a matching costume line will follow. Add your favourites to your Wishlist and we will tell you when new items land.',
    ],
    ctaLabel: 'Browse costumes',
    ctaTo: '/products',
  },
]