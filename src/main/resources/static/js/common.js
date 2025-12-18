let currentUser = null;

// Загрузка информации о текущем пользователе
async function loadCurrentUser() {
    try {
        const response = await fetch('/api/auth/current');
        if (response.ok) {
            currentUser = await response.json();
            if (currentUser) {
                updateUI();
            }
        }
    } catch (error) {
        console.error('Ошибка загрузки пользователя:', error);
    }
}

// Обновление UI в зависимости от роли пользователя
function updateUI() {
    if (currentUser) {
        const userInfoElement = document.getElementById('userInfo');
        if (userInfoElement) {
            userInfoElement.textContent = currentUser.name; // Показываем только имя без роли
        }

        // Показываем пункт меню "Пользователи" только для ADMIN
        const usersNavItem = document.getElementById('usersNavItem');
        if (usersNavItem) {
            if (currentUser.role === 'ADMIN') {
                usersNavItem.style.display = 'block';
            } else {
                usersNavItem.style.display = 'none';
            }
        }
        
        // Управление навигацией для PARTICIPANT vs ORGANIZER/ADMIN
        const applicationsNavItems = document.querySelectorAll('#applicationsNavItem');
        const profileNavItems = document.querySelectorAll('#profileNavItem');
        
        if (currentUser.role === 'PARTICIPANT') {
            // PARTICIPANT видит "Личный кабинет" вместо "Заявки"
            applicationsNavItems.forEach(item => item.style.display = 'none');
            profileNavItems.forEach(item => item.style.display = 'block');
        } else {
            // ORGANIZER и ADMIN видят "Заявки"
            applicationsNavItems.forEach(item => item.style.display = 'block');
            profileNavItems.forEach(item => item.style.display = 'none');
        }
        
        // Скрываем пункт меню "Статистика" для PARTICIPANT
        const statsNavItem = document.getElementById('statsNavItem');
        if (statsNavItem) {
            if (currentUser.role === 'PARTICIPANT') {
                statsNavItem.style.display = 'none';
            } else {
                statsNavItem.style.display = 'block';
            }
        }
        
        // Управление карточками на главной странице
        const applicationsCard = document.getElementById('applicationsCard');
        const profileCard = document.getElementById('profileCard');
        const statsCard = document.getElementById('statsCard');
        
        if (currentUser.role === 'PARTICIPANT') {
            // PARTICIPANT видит карточку "Личный кабинет" вместо "Заявки"
            if (applicationsCard) applicationsCard.style.display = 'none';
            if (profileCard) profileCard.style.display = 'block';
            if (statsCard) statsCard.style.display = 'none';
        } else {
            // ORGANIZER и ADMIN видят карточку "Заявки" и "Статистика"
            if (applicationsCard) applicationsCard.style.display = 'block';
            if (profileCard) profileCard.style.display = 'none';
            if (statsCard) statsCard.style.display = 'block';
        }
    }
}

// Показ ошибки
function showError(message) {
    const errorAlert = document.getElementById('errorAlert');
    if (errorAlert) {
        errorAlert.textContent = message;
        errorAlert.classList.remove('d-none');
        setTimeout(() => {
            errorAlert.classList.add('d-none');
        }, 5000);
    } else {
        alert(message);
    }
}

// Показ успешного сообщения
function showSuccess(message) {
    const successAlert = document.getElementById('successAlert');
    if (successAlert) {
        successAlert.textContent = message;
        successAlert.classList.remove('d-none');
        setTimeout(() => {
            successAlert.classList.add('d-none');
        }, 3000);
    } else {
        alert(message);
    }
}

// Форматирование даты
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU');
}

// Обработка выхода из системы
function handleLogout(event) {
    event.preventDefault();
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/logout';
    document.body.appendChild(form);
    form.submit();
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    loadCurrentUser();
    
    // Обрабатываем все ссылки выхода
    document.querySelectorAll('a[href="/logout"]').forEach(link => {
        link.addEventListener('click', handleLogout);
    });
});

