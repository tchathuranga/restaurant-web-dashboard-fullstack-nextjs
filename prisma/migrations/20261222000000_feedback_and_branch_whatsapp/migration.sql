-- AlterTable
ALTER TABLE `branches` ADD COLUMN `whatsapp` VARCHAR(50) NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE `feedback` (
    `id` VARCHAR(36) NOT NULL,
    `type` VARCHAR(20) NOT NULL,
    `focusArea` VARCHAR(20) NOT NULL,
    `branch` VARCHAR(100) NOT NULL,
    `visitDate` DATE NULL,
    `rating` TINYINT NULL,
    `message` TEXT NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NOT NULL DEFAULT '',
    `wantsFollowUp` BOOLEAN NOT NULL DEFAULT false,
    `status` VARCHAR(20) NOT NULL DEFAULT 'new',
    `staffNote` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `feedback_createdAt_idx`(`createdAt`),
    INDEX `feedback_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
