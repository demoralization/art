let myApplications = [];
let contests = [];

// Загрузка профиля пользователя
async function loadProfile() {
    if (!currentUser) {
        await loadCurrentUser();
    }
    
    if (currentUser) {
        document.getElementById('profileName').value = currentUser.name;
        document.getElementById('profileEmail').value = currentUser.email;
    }
}

// Сохранение профиля
async function saveProfile() {
    if (!currentUser) return;
    
    const name = document.getElementById('profileName').value;
    const email = document.getElementById('profileEmail').value;
    const password = document.getElementById('profilePassword').value;
    
    const userData = {
        name: name,
        email: email,
        role: currentUser.role
    };
    
    // Отправляем пароль только если он указан
    if (password && password.trim() !== '') {
        userData.passwordHash = password; // Сервер захеширует его
    }
    
    try {
        const response = await fetch(`/api/users/${currentUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        
        if (response.ok) {
            showSuccess('Профиль успешно обновлен');
            document.getElementById('profilePassword').value = '';
            // Обновляем информацию о пользователе
            await loadCurrentUser();
            // Обновляем данные профиля
            await loadProfile();
        } else {
            const data = await response.json();
            showError(data.message || 'Ошибка обновления профиля');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Загрузка заявок пользователя
async function loadMyApplications() {
    if (!currentUser) {
        await loadCurrentUser();
    }
    
    try {
        const response = await fetch('/api/applications');
        if (response.ok) {
            const allApplications = await response.json();
            // Фильтруем только свои заявки
            myApplications = allApplications.filter(app => app.userId === currentUser.id);
            renderMyApplications();
        } else {
            showError('Ошибка загрузки заявок');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Отображение заявок пользователя
function renderMyApplications() {
    const tbody = document.getElementById('myApplicationsTableBody');
    tbody.innerHTML = '';
    
    if (myApplications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">У вас пока нет заявок</td></tr>';
        return;
    }
    
    myApplications.forEach(application => {
        const statusClass = {
            'PENDING': 'warning',
            'APPROVED': 'success',
            'REJECTED': 'danger'
        }[application.status] || 'secondary';
        
        const statusText = {
            'PENDING': 'Ожидает рассмотрения',
            'APPROVED': 'Одобрена',
            'REJECTED': 'Отклонена'
        }[application.status] || application.status;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${application.contestTitle}</td>
            <td><a href="${application.artworkLink}" target="_blank" class="text-decoration-none">${application.artworkLink}</a></td>
            <td><span class="badge bg-${statusClass}">${statusText}</span></td>
            <td>${formatDate(application.createdDate || new Date().toISOString())}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Загрузка конкурсов для выпадающего списка
async function loadContests() {
    try {
        const response = await fetch('/api/contests');
        if (response.ok) {
            contests = await response.json();
            const select = document.getElementById('applicationContest');
            select.innerHTML = '<option value="">Выберите конкурс</option>';
            contests.forEach(contest => {
                const option = document.createElement('option');
                option.value = contest.id;
                option.textContent = contest.title;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Ошибка загрузки конкурсов:', error);
    }
}

// Открытие модального окна для создания заявки
function openApplicationModal() {
    document.getElementById('applicationForm').reset();
    // Убираем классы ошибок
    document.getElementById('applicationArtworkLink').classList.remove('is-invalid');
    document.getElementById('applicationContest').classList.remove('is-invalid');
    loadContests();
}

// Валидация URL
function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

// Сохранение заявки
async function saveApplication() {
    if (!currentUser) {
        showError('Пользователь не авторизован');
        return;
    }
    
    const contestId = document.getElementById('applicationContest').value;
    const artworkLink = document.getElementById('applicationArtworkLink').value.trim();
    
    // Валидация полей
    if (!contestId) {
        showError('Выберите конкурс');
        document.getElementById('applicationContest').classList.add('is-invalid');
        document.getElementById('applicationContest').focus();
        return;
    }
    
    // Убираем класс ошибки если был
    document.getElementById('applicationContest').classList.remove('is-invalid');
    
    if (!artworkLink) {
        showError('Введите ссылку на работу');
        document.getElementById('applicationArtworkLink').focus();
        return;
    }
    
    // Валидация URL
    if (!isValidUrl(artworkLink)) {
        showError('Введите корректную ссылку (должна начинаться с http:// или https://)');
        document.getElementById('applicationArtworkLink').focus();
        document.getElementById('applicationArtworkLink').classList.add('is-invalid');
        return;
    }
    
    // Убираем класс ошибки если был
    document.getElementById('applicationArtworkLink').classList.remove('is-invalid');
    
    const applicationData = {
        artworkLink: artworkLink,
        status: 'PENDING',
        contest: {
            id: parseInt(contestId)
        },
        user: {
            id: currentUser.id
        }
    };
    
    try {
        const response = await fetch('/api/applications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(applicationData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('applicationModal')).hide();
            loadMyApplications();
            showSuccess('Заявка успешно подана!');
        } else {
            showError(data.message || 'Ошибка создания заявки');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('Ошибка соединения с сервером: ' + error.message);
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    if (currentUser) {
        initProfile();
    } else {
        const checkUser = setInterval(() => {
            if (currentUser) {
                clearInterval(checkUser);
                initProfile();
            }
        }, 100);
    }
});

function initProfile() {
    loadProfile();
    loadMyApplications();
    loadContests();
}

