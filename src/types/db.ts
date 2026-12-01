export interface Movie {
  id: number;
  title: string;
  title_az: string | null;
  poster: string | null;
  description: string | null;
  description_az: string | null;
  genre: string | null;
  genre_az: string | null;
  duration_min: number | null;
  rating: number | null;
  year: number | null;
  release_date: string | null;
  status: 'now' | 'soon';
  director: string | null;
  cast_members: string[];
}

export interface Session {
  id: number;
  movie_id: number;
  starts_at: string;
  hall: string;
  hall_az: string | null;
  price: number;
}

export interface EventRow {
  id: number;
  title: string;
  title_az: string | null;
  subtitle: string | null;
  subtitle_az: string | null;
  poster: string | null;
  description: string | null;
  description_az: string | null;
  room: string | null;
  room_az: string | null;
  tag: string | null;
  tag_az: string | null;
  dress_code: string | null;
  dress_code_az: string | null;
  price: number;
  capacity: number;
  starts_at: string;
  ends_at: string | null;
}

export interface Costume {
  id: number;
  title: string;
  title_az: string | null;
  image: string | null;
  price: number;
  discount_price: number | null;
  category: string | null;
  category_az: string | null;
  era: string | null;
  era_az: string | null;
  includes: string | null;
  includes_az: string | null;
  available: number;
}
export type MovieWithSession = Movie & {
  sessions: Pick<Session, 'id' | 'starts_at' | 'hall' | 'hall_az' | 'price'>[]
}