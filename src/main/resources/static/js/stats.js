let statsChart = null;
let contestsChart = null;

// Загрузка статистики
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        if (response.ok) {
            const stats = await response.json();
            updateStatsDisplay(stats);
            updateCharts(stats);
        } else {
            showError('Ошибка загрузки статистики');
        }
    } catch (error) {
        showError('Ошибка соединения с сервером');
    }
}

// Обновление отображения статистики
function updateStatsDisplay(stats) {
    document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
    document.getElementById('totalContests').textContent = stats.totalContests || 0;
    document.getElementById('totalApplications').textContent = stats.totalApplications || 0;
    document.getElementById('pendingApplications').textContent = stats.pendingApplications || 0;
}

// Обновление графиков
async function updateCharts(stats) {
    // Загружаем данные для графиков
    const [applicationsResponse, contestsResponse] = await Promise.all([
        fetch('/api/applications'),
        fetch('/api/contests')
    ]);
    
    const applications = applicationsResponse.ok ? await applicationsResponse.json() : [];
    const contests = contestsResponse.ok ? await contestsResponse.json() : [];
    
    // График статусов заявок
    const statusCounts = {
        'PENDING': applications.filter(a => a.status === 'PENDING').length,
        'APPROVED': applications.filter(a => a.status === 'APPROVED').length,
        'REJECTED': applications.filter(a => a.status === 'REJECTED').length
    };
    
    const statusCtx = document.getElementById('statusChart');
    if (statusCtx) {
        if (statsChart) statsChart.destroy();
        statsChart = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Ожидает рассмотрения', 'Одобрена', 'Отклонена'],
                datasets: [{
                    data: [statusCounts.PENDING, statusCounts.APPROVED, statusCounts.REJECTED],
                    backgroundColor: ['#ffc107', '#198754', '#dc3545']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    }
    
    // График распределения по конкурсам
    const contestCounts = {};
    applications.forEach(app => {
        const contestName = app.contestTitle || 'Неизвестно';
        contestCounts[contestName] = (contestCounts[contestName] || 0) + 1;
    });
    
    const contestsCtx = document.getElementById('contestsChart');
    if (contestsCtx) {
        if (contestsChart) contestsChart.destroy();
        contestsChart = new Chart(contestsCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(contestCounts),
                datasets: [{
                    label: 'Количество заявок',
                    data: Object.values(contestCounts),
                    backgroundColor: '#0d6efd'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    loadStats();
});

