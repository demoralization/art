let applications = [];
let contests = [];
let users = [];

// Загрузка заявок
async function loadApplications() {
    try {
        const search = document.getElementById('searchInput').value;
        const sortBy = document.getElementById('sortBy').value;
        const sortOrder = document.getElementById('sortOrder').value;
        
        let url = '/api/applications?';
        if (search) url += `search=${encodeURIComponent(search)}&`;
        if (sortBy) url += `sortBy=${sortBy}&`;
        if (sortOrder) url += `sortOrder=${sortOrder}&`;
        
        const response = await fetch(url);
        if (response.ok) {
            applications = await response.json();
            renderApplications();
        } else {
            showError('Ошибка загрузки заявок');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Загрузка конкурсов и пользователей для выпадающих списков
async function loadContestsAndUsers() {
    try {
        const [contestsResponse, usersResponse] = await Promise.all([
            fetch('/api/contests'),
            fetch('/api/users')
        ]);
        
        if (contestsResponse.ok) {
            contests = await contestsResponse.json();
            const select = document.getElementById('applicationContest');
            select.innerHTML = '<option value="">Выберите конкурс</option>';
            contests.forEach(contest => {
                const option = document.createElement('option');
                option.value = contest.id;
                option.textContent = contest.title;
                select.appendChild(option);
            });
        }
        
        if (usersResponse.ok) {
            users = await usersResponse.json();
            const select = document.getElementById('applicationUser');
            select.innerHTML = '<option value="">Выберите участника</option>';
            users.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = user.name;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
    }
}

// Отображение заявок в таблице
function renderApplications() {
    const tbody = document.getElementById('applicationsTableBody');
    tbody.innerHTML = '';
    
    // Проверяем роль пользователя
    const canEdit = currentUser && (currentUser.role === 'ORGANIZER' || currentUser.role === 'ADMIN');
    const isParticipant = currentUser && currentUser.role === 'PARTICIPANT';
    
    applications.forEach(application => {
        // PARTICIPANT видит только свои заявки
        if (isParticipant && application.userId !== currentUser.id) {
            return;
        }
        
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
        let actionsHtml = '';
        
        if (canEdit) {
            // ORGANIZER и ADMIN могут редактировать и удалять
            actionsHtml = `
                <button class="btn btn-sm btn-primary" onclick="editApplication(${application.id})">Редактировать</button>
                <button class="btn btn-sm btn-danger" onclick="deleteApplication(${application.id})">Удалить</button>
            `;
        } else if (isParticipant && application.userId === currentUser.id) {
            // PARTICIPANT может только просматривать свои заявки
            actionsHtml = '<span class="text-muted">Только просмотр</span>';
        }
        
        tr.innerHTML = `
            <td>${application.id}</td>
            <td>${application.contestTitle}</td>
            <td>${application.userName}</td>
            <td><a href="${application.artworkLink}" target="_blank">${application.artworkLink}</a></td>
            <td><span class="badge bg-${statusClass}">${statusText}</span></td>
            <td>${actionsHtml}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Открытие модального окна для добавления заявки
function openApplicationModal() {
    document.getElementById('applicationModalTitle').textContent = 'Добавить заявку';
    document.getElementById('applicationForm').reset();
    document.getElementById('applicationId').value = '';
    
    const statusSelect = document.getElementById('applicationStatus');
    const statusHelpText = document.getElementById('statusHelpText');
    const userSelect = document.getElementById('applicationUser');
    const userHelpText = document.getElementById('userHelpText');
    
    // Если PARTICIPANT, автоматически устанавливаем его как участника
    if (currentUser && currentUser.role === 'PARTICIPANT') {
        loadContestsAndUsers().then(() => {
            userSelect.value = currentUser.id;
            userSelect.disabled = true; // Запрещаем изменение
            if (userHelpText) userHelpText.style.display = 'block';
            
            // PARTICIPANT может создавать только со статусом PENDING
            statusSelect.value = 'PENDING';
            statusSelect.disabled = true;
            if (statusHelpText) statusHelpText.style.display = 'block';
        });
    } else {
        loadContestsAndUsers();
        statusSelect.disabled = false;
        if (statusHelpText) statusHelpText.style.display = 'none';
        if (userHelpText) userHelpText.style.display = 'none';
    }
}

// Редактирование заявки
function editApplication(id) {
    const application = applications.find(a => a.id === id);
    if (application) {
        document.getElementById('applicationModalTitle').textContent = 'Редактировать заявку';
        document.getElementById('applicationId').value = application.id;
        document.getElementById('applicationArtworkLink').value = application.artworkLink;
        document.getElementById('applicationStatus').value = application.status;
        
        const canEditStatus = currentUser && (currentUser.role === 'ORGANIZER' || currentUser.role === 'ADMIN');
        const statusSelect = document.getElementById('applicationStatus');
        const statusHelpText = document.getElementById('statusHelpText');
        
        if (canEditStatus) {
            statusSelect.disabled = false;
            if (statusHelpText) statusHelpText.style.display = 'none';
        } else {
            statusSelect.disabled = true;
            if (statusHelpText) statusHelpText.style.display = 'block';
        }
        
        loadContestsAndUsers().then(() => {
            document.getElementById('applicationContest').value = application.contestId;
            document.getElementById('applicationUser').value = application.userId;
            document.getElementById('applicationUser').disabled = true; // Участника нельзя менять
        });
        new bootstrap.Modal(document.getElementById('applicationModal')).show();
    }
}

// Сохранение заявки
async function saveApplication() {
    const id = document.getElementById('applicationId').value;
    const applicationData = {
        artworkLink: document.getElementById('applicationArtworkLink').value,
        status: document.getElementById('applicationStatus').value,
        contest: {
            id: parseInt(document.getElementById('applicationContest').value)
        },
        user: {
            id: parseInt(document.getElementById('applicationUser').value)
        }
    };
    
    try {
        let response;
        if (id) {
            response = await fetch(`/api/applications/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(applicationData)
            });
        } else {
            response = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(applicationData)
            });
        }
        
        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('applicationModal')).hide();
            loadApplications();
            showSuccess(id ? 'Заявка обновлена' : 'Заявка создана');
        } else {
            const data = await response.json();
            showError(data.message || 'Ошибка сохранения');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Удаление заявки
async function deleteApplication(id) {
    if (!confirm('Вы уверены, что хотите удалить эту заявку?')) return;
    
    try {
        const response = await fetch(`/api/applications/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadApplications();
            showSuccess('Заявка удалена');
        } else {
            showError('Ошибка удаления заявки');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    // Ждем загрузки информации о пользователе
    if (currentUser) {
        initApplications();
    } else {
        // Если пользователь еще не загружен, ждем
        const checkUser = setInterval(() => {
            if (currentUser) {
                clearInterval(checkUser);
                initApplications();
            }
        }, 100);
    }
});

function initApplications() {
    // Скрываем кнопку "Добавить заявку" для PARTICIPANT (они могут создавать только через модальное окно)
    const addButton = document.querySelector('button[onclick="openApplicationModal()"]');
    if (addButton && currentUser && currentUser.role === 'PARTICIPANT') {
        // PARTICIPANT может создавать заявки, но кнопка остается видимой
    }
    
    loadApplications();
    loadContestsAndUsers();
    
    document.getElementById('searchInput').addEventListener('input', loadApplications);
    document.getElementById('sortBy').addEventListener('change', loadApplications);
    document.getElementById('sortOrder').addEventListener('change', loadApplications);
}

