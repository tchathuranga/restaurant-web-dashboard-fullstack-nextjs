// Pages whose banner can be changed. Keys must match the `page` prop of ManagedBanner on the website.
// `subtitle` marks page banners, whose subtitle shows as a button when a link is set; the Function Booking
// section photos have no subtitle.
export const BANNER_PAGES = [
  { key: "home", label: "Home", hint: "Slider: add several images and they rotate every 5 seconds", subtitle: true },
  { key: "our-story", label: "Our Story", hint: "Single banner image", subtitle: true },
  { key: "food-menu", label: "Food Menu", hint: "Single banner image", subtitle: true },
  { key: "outdoor-catering", label: "Outdoor Catering", hint: "Single banner image", subtitle: true },
  { key: "news-feed", label: "News Feed", hint: "Single banner image", subtitle: true },
  { key: "join-the-team", label: "Join the Team", hint: "Also used on each job page, which shows the job title instead of this title", subtitle: true },
  { key: "contact-us", label: "Contact Us", hint: "Single banner image", subtitle: true },
  { key: "function-booking", label: "Function Booking", hint: "Single banner image", subtitle: true },
  { key: "function-booking-birthday", label: "Function Booking – Birthday section", hint: "Photo beside the Birthday Bookings text. Only the first image is shown.", subtitle: false },
  { key: "function-booking-party", label: "Function Booking – Party section", hint: "Photo beside the Party Bookings text. Only the first image is shown.", subtitle: false },
  { key: "function-booking-vip", label: "Function Booking – VIP section", hint: "Photo beside the VIP Bookings text. Only the first image is shown.", subtitle: false },
  { key: "feedback", label: "Feedback", hint: "Single banner image", subtitle: true },
];

export const BANNER_PAGE_KEYS = BANNER_PAGES.map((page) => page.key);
