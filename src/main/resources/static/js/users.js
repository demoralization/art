let users = [];

// Загрузка пользователей
async function loadUsers() {
    try {
        const search = document.getElementById('searchInput').value;
        const sortBy = document.getElementById('sortBy').value;
        const sortOrder = document.getElementById('sortOrder').value;
        
        let url = '/api/users?';
        if (search) url += `search=${encodeURIComponent(search)}&`;
        if (sortBy) url += `sortBy=${sortBy}&`;
        if (sortOrder) url += `sortOrder=${sortOrder}&`;
        
        const response = await fetch(url);
        if (response.ok) {
            users = await response.json();
            renderUsers();
        } else {
            showError('Ошибка загрузки пользователей');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Отображение пользователей в таблице
function renderUsers() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.role}</td>
            <td>${formatDate(user.dateRegistered)}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editUser(${user.id})">Редактировать</button>
                <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})">Удалить</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Открытие модального окна для добавления пользователя
function openUserModal() {
    document.getElementById('userModalTitle').textContent = 'Добавить пользователя';
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('userPassword').required = true;
}

// Редактирование пользователя
function editUser(id) {
    const user = users.find(u => u.id === id);
    if (user) {
        document.getElementById('userModalTitle').textContent = 'Редактировать пользователя';
        document.getElementById('userId').value = user.id;
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userPassword').required = false;
        new bootstrap.Modal(document.getElementById('userModal')).show();
    }
}

// Сохранение пользователя
async function saveUser() {
    const id = document.getElementById('userId').value;
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value
    };
    
    const password = document.getElementById('userPassword').value;
    if (password) {
        userData.passwordHash = password; // В реальном приложении нужно хешировать
    }
    
    try {
        let response;
        if (id) {
            response = await fetch(`/api/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
        } else {
            response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
        }
        
        if (response.ok) {
            bootstrap.Modal.getInstance(document.getElementById('userModal')).hide();
            loadUsers();
            showSuccess(id ? 'Пользователь обновлен' : 'Пользователь создан');
        } else {
            const data = await response.json();
            showError(data.message || 'Ошибка сохранения');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Удаление пользователя
async function deleteUser(id) {
    if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) return;
    
    try {
        const response = await fetch(`/api/users/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadUsers();
            showSuccess('Пользователь удален');
        } else {
            showError('Ошибка удаления пользователя');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    
    document.getElementById('searchInput').addEventListener('input', loadUsers);
    document.getElementById('sortBy').addEventListener('change', loadUsers);
    document.getElementById('sortOrder').addEventListener('change', loadUsers);
});

