ALTER TABLE `admin` ADD `status` text DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE `admin` ADD `phone` text;--> statement-breakpoint
ALTER TABLE `admin` ADD `theme` text DEFAULT 'light' NOT NULL;--> statement-breakpoint
ALTER TABLE `admin` ADD `accent` text DEFAULT 'Neutral' NOT NULL;