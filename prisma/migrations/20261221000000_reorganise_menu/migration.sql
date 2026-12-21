-- Data only: reorganises the menu into South Indian, North Indian, Snacks, Breakfast and Cafe.
-- Dishes are matched by category and subcategory name, so none are deleted. Categories added by
-- hand in the dashboard are kept and listed after the new ones, as are subcategories added to
-- North Indian or South Indian. The other old categories are removed with all their subcategories.
START TRANSACTION;

-- 1. The new categories and subcategories, in display order
UPDATE `menu_categories` SET `order` = `order` + 100;
UPDATE `menu_subcategories` SET `order` = `order` + 100;

INSERT INTO `menu_categories` (`id`, `name`, `order`, `updatedAt`) VALUES
  (UUID(), 'South Indian', 0, CURRENT_TIMESTAMP(3)),
  (UUID(), 'North Indian', 1, CURRENT_TIMESTAMP(3)),
  (UUID(), 'Snacks', 2, CURRENT_TIMESTAMP(3)),
  (UUID(), 'Breakfast', 3, CURRENT_TIMESTAMP(3)),
  (UUID(), 'Cafe', 4, CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE `order` = VALUES(`order`);

INSERT INTO `menu_subcategories` (`id`, `categoryId`, `name`, `order`, `updatedAt`)
SELECT UUID(), `id`, 'Dosa varieties', 0, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'South Indian'
UNION ALL SELECT UUID(), `id`, 'Oothapam', 1, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'South Indian'
UNION ALL SELECT UUID(), `id`, 'Meals / thali', 2, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'South Indian'
UNION ALL SELECT UUID(), `id`, 'Variety rice', 3, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'South Indian'
UNION ALL SELECT UUID(), `id`, 'Kid''s menu', 4, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'South Indian'
UNION ALL SELECT UUID(), `id`, 'Naan and breads', 0, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'North Indian'
UNION ALL SELECT UUID(), `id`, 'Side dishes', 1, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'North Indian'
UNION ALL SELECT UUID(), `id`, 'Soup', 2, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'North Indian'
UNION ALL SELECT UUID(), `id`, 'Starters', 3, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'North Indian'
UNION ALL SELECT UUID(), `id`, 'Salad', 4, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'North Indian'
UNION ALL SELECT UUID(), `id`, 'Variety noodles', 5, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'North Indian'
UNION ALL SELECT UUID(), `id`, 'Vadai', 0, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Snacks'
UNION ALL SELECT UUID(), `id`, 'Samosa, bonda', 1, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Snacks'
UNION ALL SELECT UUID(), `id`, 'Bajji', 2, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Snacks'
UNION ALL SELECT UUID(), `id`, 'Sri Vihar spl', 3, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Snacks'
UNION ALL SELECT UUID(), `id`, 'Chaat', 4, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Snacks'
UNION ALL SELECT UUID(), `id`, 'Idli, hoppers', 0, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Breakfast'
UNION ALL SELECT UUID(), `id`, 'Kal dosa', 1, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Breakfast'
UNION ALL SELECT UUID(), `id`, 'Pongal, kichadi', 2, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Breakfast'
UNION ALL SELECT UUID(), `id`, 'Poori, parata', 3, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Breakfast'
UNION ALL SELECT UUID(), `id`, 'Vihar tiffin', 4, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Breakfast'
UNION ALL SELECT UUID(), `id`, 'Juice, shakes', 0, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Cafe'
UNION ALL SELECT UUID(), `id`, 'Ice cream', 1, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Cafe'
UNION ALL SELECT UUID(), `id`, 'Cold beverages', 2, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Cafe'
UNION ALL SELECT UUID(), `id`, 'Hot beverages', 3, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Cafe'
UNION ALL SELECT UUID(), `id`, 'Sweets', 4, CURRENT_TIMESTAMP(3) FROM `menu_categories` WHERE `name` = 'Cafe'
ON DUPLICATE KEY UPDATE `order` = VALUES(`order`);

-- 2. Move the dishes (subcategory is set before category, which it depends on)
UPDATE `items` SET `subcategory` = 'Naan and breads'
WHERE `category` = 'North Indian' AND `subcategory` IN ('Naan', 'Paratha', 'Chole Bhature');

UPDATE `items` SET `subcategory` = 'Naan and breads', `category` = 'North Indian'
WHERE `category` = 'South Indian' AND `subcategory` = 'Roti';
UPDATE `items` SET `subcategory` = 'Dosa varieties' WHERE `category` = 'South Indian' AND `subcategory` = 'Dosa';
UPDATE `items` SET `subcategory` = 'Oothapam' WHERE `category` = 'South Indian' AND `subcategory` = 'Uttapam';

UPDATE `items` SET `subcategory` = 'Chaat', `category` = 'Snacks' WHERE `category` = 'Chaat Items';

UPDATE `items` SET `subcategory` = IF(`subcategory` = 'Frappe', 'Cold beverages', 'Hot beverages'), `category` = 'Cafe'
WHERE `category` = 'Cafe Items';
UPDATE `items` SET `subcategory` = IF(`subcategory` IN ('Sharbat', 'Sodas'), 'Cold beverages', 'Juice, shakes'), `category` = 'Cafe'
WHERE `category` = 'Juices';
UPDATE `items` SET `subcategory` = 'Ice cream', `category` = 'Cafe' WHERE `category` = 'Ice Cream';
UPDATE `items` SET `subcategory` = 'Sweets', `category` = 'Cafe' WHERE `category` IN ('Sweets', 'Cakes');

-- 3. Remove the old names, which no longer have dishes (deleting a category removes its subcategories)
DELETE FROM `menu_categories` WHERE `name` IN ('Cafe Items', 'Cakes', 'Ice Cream', 'Chaat Items', 'Juices', 'Sweets');
DELETE FROM `menu_subcategories`
WHERE `name` IN ('Naan', 'Paratha', 'Chole Bhature', 'Dosa', 'Uttapam', 'Roti')
  AND `categoryId` IN (SELECT `id` FROM `menu_categories` WHERE `name` IN ('North Indian', 'South Indian'));

COMMIT;
