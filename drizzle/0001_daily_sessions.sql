CREATE TABLE `study_days` (
	`user_id` text NOT NULL,
	`day` integer NOT NULL,
	`activity` text NOT NULL,
	`record` text NOT NULL,
	PRIMARY KEY(`user_id`, `day`, `activity`)
);
