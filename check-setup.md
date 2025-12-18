# Проверка перед запуском

## 1. Проверка PostgreSQL

Убедитесь, что PostgreSQL запущен и доступен:

```sql
-- Подключитесь к PostgreSQL и выполните:
CREATE DATABASE art_db;
```

Или через командную строку:
```bash
psql -U postgres -c "CREATE DATABASE art_db;"
```

## 2. Проверка настроек подключения

В файле `src/main/resources/application.properties` проверьте:
- URL базы данных: `jdbc:postgresql://localhost:5432/art_db`
- Имя пользователя: `postgres`
- Пароль: `postgres` (измените на ваш пароль)

## 3. Запуск приложения

```bash
.\mvnw.cmd spring-boot:run
```

Или через IDE (IntelliJ IDEA, Eclipse):
- Найдите класс `ArtApplication.java`
- Запустите метод `main()`

## 4. Проверка работы

После запуска откройте в браузере:
- http://localhost:8080 - должно перенаправить на страницу входа
- http://localhost:8080/login - страница входа

## 5. Тестовые учетные записи

- **Администратор**: admin@example.com / admin123
- **Организатор**: ivan@example.com / password123
- **Участник**: alex@example.com / password123

## Возможные проблемы

### Ошибка подключения к базе данных
- Убедитесь, что PostgreSQL запущен
- Проверьте, что база данных `art_db` существует
- Проверьте правильность пароля в `application.properties`

### Порт 8080 занят
- Измените порт в `application.properties`: `server.port=8081`
- Или остановите другое приложение на порту 8080

### Ошибки компиляции
- Убедитесь, что установлен Java 17 или выше
- Выполните: `.\mvnw.cmd clean install`

