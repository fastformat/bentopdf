export type PromoSlot = 'top' | 'middle' | 'bottom' | 'after_download';

export interface PromoCreative {
  /** Sent to GA4 as creative_name and in utm_term. Keep it stable. */
  id: string;
  title: string;
  body: string;
  /** Landing page, when the text promises something the product home lacks. */
  url?: string;
}

export interface Promo {
  id:
    | 'fastformat'
    | 'fastconcursos'
    | 'quantovouganhar'
    | 'capitulos'
    | 'lexquest';
  /** Keeps the ad in the code but out of the rotation. */
  disabled?: boolean;
  name: string;
  creatives: readonly PromoCreative[];
  cta: string;
  url: string;
  campaign: string;
}
