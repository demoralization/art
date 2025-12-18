-- SQL скрипт для добавления колонки created_date в таблицу applications
-- Выполните этот скрипт в PostgreSQL, если колонка отсутствует

ALTER TABLE applications 
ADD COLUMN IF NOT EXISTS created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Обновляем существующие записи, если они есть
UPDATE applications 
SET created_date = CURRENT_TIMESTAMP 
WHERE created_date IS NULL;

