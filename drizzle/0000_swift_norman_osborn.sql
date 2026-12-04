CREATE TABLE `study_weeks` (
	`user_id` text NOT NULL,
	`week` integer NOT NULL,
	`record` text NOT NULL,
	PRIMARY KEY(`user_id`, `week`)
);
