-- AlterTable
ALTER TABLE `site_banners` ADD COLUMN `subtitleLink` VARCHAR(500) NOT NULL DEFAULT '';

-- Starter links for the banner subtitle buttons; change or clear them in the dashboard (Website Settings → Banner images).
-- Pages with no saved row get one with no images, so they keep the website's built-in banner image.
INSERT INTO `site_banners` (`id`, `page`, `images`, `subtitleLink`, `createdAt`, `updatedAt`) VALUES
    (UUID(), 'home', JSON_ARRAY(), '/food-menu', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'our-story', JSON_ARRAY(), '/food-menu', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'food-menu', JSON_ARRAY(), '/our-story', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'outdoor-catering', JSON_ARRAY(), '/contact-us', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'news-feed', JSON_ARRAY(), '/food-menu', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'join-the-team', JSON_ARRAY(), '/our-story', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'contact-us', JSON_ARRAY(), '/feedback', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'function-booking', JSON_ARRAY(), '/outdoor-catering', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
    (UUID(), 'feedback', JSON_ARRAY(), '/contact-us', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE `subtitleLink` = VALUES(`subtitleLink`);
