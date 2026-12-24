// Limits match the site_banners columns
export const BANNER_TITLE_MAX_LENGTH = 150;
export const BANNER_SUBTITLE_MAX_LENGTH = 300;
export const SUBTITLE_LINK_MAX_LENGTH = 500;

// A banner subtitle link is empty (no subtitle shown), a path on the website, or a full http(s) URL
export const isValidSubtitleLink = (link: string) =>
  link === '' ||
  (link.length <= SUBTITLE_LINK_MAX_LENGTH && (/^\/(?!\/)\S*$/.test(link) || /^https?:\/\/[^\s/]+\S*$/.test(link)));
