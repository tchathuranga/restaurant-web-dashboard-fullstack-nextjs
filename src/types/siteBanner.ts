export interface ISiteBanner {
  _id?: string;
  page: string;
  images: string[];
  subtitleLink: string;
  title: string;
  subtitle: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// What GET /api/banners returns, each map keyed by page. An empty title or subtitle means the website page
// shows its built-in text; an empty link hides the subtitle.
export interface BannerSettings {
  images: Record<string, string[]>;
  links: Record<string, string>;
  titles: Record<string, string>;
  subtitles: Record<string, string>;
}
