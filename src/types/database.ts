export interface Stage {
  id: string;
  name: string;
  name_ar: string;
  order_number: number;
  created_at: string;
}

export interface Year {
  id: string;
  stage_id: string;
  year_number: number;
  name: string;
  name_ar: string;
  created_at: string;
}

export interface Term {
  id: string;
  year_id: string;
  term_number: number;
  name: string;
  name_ar: string;
  price: number;
  created_at: string;
}

export interface Lecture {
  id: string;
  term_id: string;
  title: string;
  description: string;
  youtube_url: string;
  order_number: number;
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  term_id: string;
  amount: number;
  payment_date: string;
  status: 'completed' | 'pending' | 'failed';
  created_at: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  phone: string;
  created_at: string;
}
