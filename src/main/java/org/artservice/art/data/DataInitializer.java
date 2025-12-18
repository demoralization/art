package org.artservice.art.data;

import org.artservice.art.model.Application;
import org.artservice.art.model.Contest;
import org.artservice.art.model.User;
import org.artservice.art.repository.ApplicationRepository;
import org.artservice.art.repository.ContestRepository;
import org.artservice.art.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ContestRepository contestRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Проверяем, есть ли уже данные
        if (userRepository.count() > 0) {
            return; // Данные уже загружены
        }

        // Создаем тестовых пользователей
        User admin = new User();
        admin.setName("Администратор");
        admin.setEmail("admin@example.com");
        admin.setPasswordHash(passwordEncoder.encode("admin123"));
        admin.setRole("ADMIN");
        admin.setDateRegistered(LocalDateTime.now().minusMonths(12));
        admin = userRepository.save(admin);

        User organizer1 = new User();
        organizer1.setName("Иван Иванов");
        organizer1.setEmail("ivan@example.com");
        organizer1.setPasswordHash(passwordEncoder.encode("password123"));
        organizer1.setRole("ORGANIZER");
        organizer1.setDateRegistered(LocalDateTime.now().minusMonths(6));
        organizer1 = userRepository.save(organizer1);

        User organizer2 = new User();
        organizer2.setName("Мария Петрова");
        organizer2.setEmail("maria@example.com");
        organizer2.setPasswordHash(passwordEncoder.encode("password123"));
        organizer2.setRole("ORGANIZER");
        organizer2.setDateRegistered(LocalDateTime.now().minusMonths(4));
        organizer2 = userRepository.save(organizer2);

        User participant1 = new User();
        participant1.setName("Алексей Смирнов");
        participant1.setEmail("alex@example.com");
        participant1.setPasswordHash(passwordEncoder.encode("password123"));
        participant1.setRole("PARTICIPANT");
        participant1.setDateRegistered(LocalDateTime.now().minusMonths(2));
        participant1 = userRepository.save(participant1);

        User participant2 = new User();
        participant2.setName("Елена Козлова");
        participant2.setEmail("elena@example.com");
        participant2.setPasswordHash(passwordEncoder.encode("password123"));
        participant2.setRole("PARTICIPANT");
        participant2.setDateRegistered(LocalDateTime.now().minusMonths(1));
        participant2 = userRepository.save(participant2);

        User participant3 = new User();
        participant3.setName("Дмитрий Волков");
        participant3.setEmail("dmitry@example.com");
        participant3.setPasswordHash(passwordEncoder.encode("password123"));
        participant3.setRole("PARTICIPANT");
        participant3.setDateRegistered(LocalDateTime.now().minusWeeks(2));
        participant3 = userRepository.save(participant3);

        // Создаем тестовые конкурсы
        Contest contest1 = new Contest();
        contest1.setTitle("Весенний конкурс живописи");
        contest1.setDescription("Конкурс для художников всех уровней. Тема: весенние пейзажи.");
        contest1.setStartDate(LocalDateTime.now().minusMonths(1));
        contest1.setEndDate(LocalDateTime.now().plusMonths(1));
        contest1.setOrganizer(organizer1);
        contest1 = contestRepository.save(contest1);

        Contest contest2 = new Contest();
        contest2.setTitle("Конкурс цифрового искусства");
        contest2.setDescription("Современное цифровое искусство и дизайн. Призы для победителей!");
        contest2.setStartDate(LocalDateTime.now().minusWeeks(2));
        contest2.setEndDate(LocalDateTime.now().plusWeeks(4));
        contest2.setOrganizer(organizer2);
        contest2 = contestRepository.save(contest2);

        Contest contest3 = new Contest();
        contest3.setTitle("Фотоконкурс 'Городские пейзажи'");
        contest3.setDescription("Лучшие фотографии городских пейзажей со всего мира.");
        contest3.setStartDate(LocalDateTime.now().minusDays(5));
        contest3.setEndDate(LocalDateTime.now().plusMonths(2));
        contest3.setOrganizer(organizer1);
        contest3 = contestRepository.save(contest3);

        // Создаем тестовые заявки
        Application app1 = new Application();
        app1.setContest(contest1);
        app1.setUser(participant1);
        app1.setArtworkLink("https://example.com/artwork1.jpg");
        app1.setStatus("PENDING");
        app1.setCreatedDate(LocalDateTime.now().minusDays(5));
        applicationRepository.save(app1);

        Application app2 = new Application();
        app2.setContest(contest1);
        app2.setUser(participant2);
        app2.setArtworkLink("https://example.com/artwork2.jpg");
        app2.setStatus("APPROVED");
        app2.setCreatedDate(LocalDateTime.now().minusDays(10));
        applicationRepository.save(app2);

        Application app3 = new Application();
        app3.setContest(contest2);
        app3.setUser(participant1);
        app3.setArtworkLink("https://example.com/artwork3.jpg");
        app3.setStatus("PENDING");
        app3.setCreatedDate(LocalDateTime.now().minusDays(3));
        applicationRepository.save(app3);

        Application app4 = new Application();
        app4.setContest(contest2);
        app4.setUser(participant3);
        app4.setArtworkLink("https://example.com/artwork4.jpg");
        app4.setStatus("REJECTED");
        app4.setCreatedDate(LocalDateTime.now().minusDays(7));
        applicationRepository.save(app4);

        Application app5 = new Application();
        app5.setContest(contest3);
        app5.setUser(participant2);
        app5.setArtworkLink("https://example.com/artwork5.jpg");
        app5.setStatus("PENDING");
        app5.setCreatedDate(LocalDateTime.now().minusDays(2));
        applicationRepository.save(app5);

        Application app6 = new Application();
        app6.setContest(contest3);
        app6.setUser(participant3);
        app6.setArtworkLink("https://example.com/artwork6.jpg");
        app6.setStatus("APPROVED");
        app6.setCreatedDate(LocalDateTime.now().minusDays(8));
        applicationRepository.save(app6);

        System.out.println("Тестовые данные успешно загружены в базу данных!");
    }
}

