-- AlterTable
ALTER TABLE `site_banners`
    ADD COLUMN `title` VARCHAR(150) NOT NULL DEFAULT '',
    ADD COLUMN `subtitle` VARCHAR(300) NOT NULL DEFAULT '';

-- Copy the texts currently built into the website pages, so the dashboard starts from what visitors see.
-- Pages with no saved row get one with no images, so they keep the website's built-in banner image.
INSERT INTO `site_banners` (`id`, `page`, `images`, `title`, `subtitle`, `createdAt`, `updatedAt`) VALUES
    (UUID(), 'home', JSON_ARRAY(), 'Authentic Indian Cuisine!', 'Experience the rich flavors of traditional Indian dishes', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'our-story', JSON_ARRAY(), 'Our Story...', 'Welcome to Sri Vihar Indian Restaurant', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'food-menu', JSON_ARRAY(), 'Our Menu', 'Authentic flavors, traditional recipes', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'outdoor-catering', JSON_ARRAY(), 'Catering Services', 'Bringing Traditional Flavors to Your Special Occasions', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'news-feed', JSON_ARRAY(), 'News & Updates', 'Stay updated with the latest news, offers, and events straight from your favorite Indian kitchen', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'join-the-team', JSON_ARRAY(), 'Join Our Team', 'Be part of our culinary journey', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'contact-us', JSON_ARRAY(), 'Contact Us', 'We would love to hear from you!', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'function-booking', JSON_ARRAY(), 'Function Booking', 'Make every celebration memorable with us', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'feedback', JSON_ARRAY(), 'Share Your Feedback', 'Every visit matters to us', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `subtitle` = VALUES(`subtitle`);
