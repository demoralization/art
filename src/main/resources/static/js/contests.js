let contests = [];
let organizers = [];

// Загрузка конкурсов
async function loadContests() {
    try {
        const search = document.getElementById('searchInput').value;
        const sortBy = document.getElementById('sortBy').value;
        const sortOrder = document.getElementById('sortOrder').value;
        
        let url = '/api/contests?';
        if (search) url += `search=${encodeURIComponent(search)}&`;
        if (sortBy) url += `sortBy=${sortBy}&`;
        if (sortOrder) url += `sortOrder=${sortOrder}&`;
        
        const response = await fetch(url);
        if (response.ok) {
            contests = await response.json();
            renderContests();
        } else {
            showError('Ошибка загрузки конкурсов');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Загрузка организаторов
async function loadOrganizers() {
    try {
        const response = await fetch('/api/users');
        if (response.ok) {
            const users = await response.json();
            organizers = users.filter(u => u.role === 'ORGANIZER' || u.role === 'ADMIN');
            const select = document.getElementById('contestOrganizer');
            select.innerHTML = '<option value="">Выберите организатора</option>';
            organizers.forEach(org => {
                const option = document.createElement('option');
                option.value = org.id;
                option.textContent = org.name;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Ошибка загрузки организаторов:', error);
    }
}

// Отображение конкурсов в таблице
function renderContests() {
    const tbody = document.getElementById('contestsTableBody');
    tbody.innerHTML = '';
    
    // Проверяем роль пользователя
    const canEdit = currentUser && (currentUser.role === 'ORGANIZER' || currentUser.role === 'ADMIN');
    
    contests.forEach(contest => {
        const tr = document.createElement('tr');
        let actionsHtml = '';
        
        if (canEdit) {
            // ORGANIZER и ADMIN могут редактировать и удалять
            actionsHtml = `
                <button class="btn btn-sm btn-primary" onclick="editContest(${contest.id})">Редактировать</button>
                <button class="btn btn-sm btn-danger" onclick="deleteContest(${contest.id})">Удалить</button>
            `;
        } else {
            // PARTICIPANT может только просматривать
            actionsHtml = '<span class="text-muted">Только просмотр</span>';
        }
        
        tr.innerHTML = `
            <td>${contest.id}</td>
            <td>${contest.title}</td>
            <td>${contest.description || '-'}</td>
            <td>${formatDate(contest.startDate)}</td>
            <td>${formatDate(contest.endDate)}</td>
            <td>${contest.organizerName}</td>
            <td>${actionsHtml}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Открытие модального окна для добавления конкурса
function openContestModal() {
    document.getElementById('contestModalTitle').textContent = 'Добавить конкурс';
    document.getElementById('contestForm').reset();
    document.getElementById('contestId').value = '';
    loadOrganizers();
}

// Редактирование конкурса
function editContest(id) {
    const contest = contests.find(c => c.id === id);
    if (contest) {
        document.getElementById('contestModalTitle').textContent = 'Редактировать конкурс';
        document.getElementById('contestId').value = contest.id;
        document.getElementById('contestTitle').value = contest.title;
        document.getElementById('contestDescription').value = contest.description || '';
        document.getElementById('contestStartDate').value = formatDateTimeLocal(contest.startDate);
        document.getElementById('contestEndDate').value = formatDateTimeLocal(contest.endDate);
        loadOrganizers().then(() => {
            document.getElementById('contestOrganizer').value = contest.organizerId;
        });
        new bootstrap.Modal(document.getElementById('contestModal')).show();
    }
}

// Сохранение конкурса
async function saveContest() {
    const id = document.getElementById('contestId').value;
    const contestData = {
        title: document.getElementById('contestTitle').value,
        description: document.getElementById('contestDescription').value,
        startDate: document.getElementById('contestStartDate').value,
        endDate: document.getElementById('contestEndDate').value,
        organizer: {
            id: parseInt(document.getElementById('contestOrganizer').value)
        }
    };
    
    try {
        let response;
        if (id) {
            response = await fetch(`/api/contests/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contestData)
            });
        } else {
            response = await fetch('/api/contests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contestData)
            });
        }
        
        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('contestModal')).hide();
            loadContests();
            showSuccess(id ? 'Конкурс обновлен' : 'Конкурс создан');
        } else {
            const data = await response.json();
            showError(data.message || 'Ошибка сохранения');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Удаление конкурса
async function deleteContest(id) {
    if (!confirm('Вы уверены, что хотите удалить этот конкурс?')) return;
    
    try {
        const response = await fetch(`/api/contests/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadContests();
            showSuccess('Конкурс удален');
        } else {
            showError('Ошибка удаления конкурса');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Форматирование даты для input datetime-local
function formatDateTimeLocal(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    // Ждем загрузки информации о пользователе
    if (currentUser) {
        initContests();
    } else {
        // Если пользователь еще не загружен, ждем
        const checkUser = setInterval(() => {
            if (currentUser) {
                clearInterval(checkUser);
                initContests();
            }
        }, 100);
    }
});

function initContests() {
    // Скрываем кнопку "Добавить конкурс" для PARTICIPANT
    const addButton = document.querySelector('button[onclick="openContestModal()"]');
    if (addButton && currentUser && currentUser.role === 'PARTICIPANT') {
        addButton.style.display = 'none';
    }
    
    loadContests();
    loadOrganizers();
    
    document.getElementById('searchInput').addEventListener('input', loadContests);
    document.getElementById('sortBy').addEventListener('change', loadContests);
    document.getElementById('sortOrder').addEventListener('change', loadContests);
}

