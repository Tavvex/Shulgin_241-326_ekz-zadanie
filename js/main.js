// js/main.js
// Общие утилиты для работы с API и уведомлениями

console.log('Main JS loaded. API Key: 41fad94b-b5f7-40bf-b968-52a26cd52041');

// Конфигурация API
const API_BASE_URL = 'http://exam-api-courses.std-900.ist.mospolytech.ru';
const API_KEY = '41fad94b-b5f7-40bf-b968-52a26cd52041';

/**
 * Утилита для выполнения запросов к API
 * @param {string} endpoint - Конечная точка API (например, '/api/courses')
 * @param {string} method - HTTP метод (GET, POST, PUT, DELETE)
 * @param {object} body - Тело запроса (для POST/PUT)
 * @returns {Promise} - Promise с результатом запроса
 */
async function apiRequest(endpoint, method = 'GET', body = null) {
    // Добавляем API ключ к URL (согласно документации в п. 4.1)
    const separator = endpoint.includes('?') ? '&' : '?';
    const url = `${API_BASE_URL}${endpoint}${separator}api_key=${API_KEY}`;
    
    console.log(`API Request: ${method} ${url}`);
    
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (body && (method === 'POST' || method === 'PUT')) {
        options.body = JSON.stringify(body);
        console.log('Request body:', body);
    }

    try {
        const response = await fetch(url, options);
        console.log('Response status:', response.status);
        
        const data = await response.json();
        console.log('Response data:', data);
        
        if (!response.ok) {
            // Обработка ошибок API
            if (data.error) {
                throw new Error(data.error);
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        // Обработка специфичных ошибок API
        if (data && data.error) {
            if (data.error.includes('авторизацию')) {
                showAlert('Ошибка авторизации. Проверьте API ключ.', 'danger');
            } else if (data.error.includes('не найдено')) {
                showAlert('Запрашиваемый ресурс не найден.', 'warning');
            } else if (data.error.includes('доступ запрещен')) {
                showAlert('Доступ запрещен. Проверьте права доступа.', 'danger');
            } else {
                showAlert(`Ошибка API: ${data.error}`, 'danger');
            }
            throw new Error(data.error);
        }
        
        return data;
    } catch (error) {
        console.error('API Request error:', error);
        showAlert(`Ошибка: ${error.message}`, 'danger');
        throw error;
    }
}

/**
 * Показывает уведомление Bootstrap
 * @param {string} message - Текст сообщения
 * @param {string} type - Тип уведомления (success, danger, warning, info)
 * @param {number} autoHide - Время до автоскрытия в миллисекундах (0 - не скрывать)
 */
function showAlert(message, type = 'info', autoHide = 5000) {
    const notificationArea = document.getElementById('notification-area');
    if (!notificationArea) {
        console.warn('Notification area not found');
        return;
    }
    
    // Если уведомление с таким же сообщением уже есть, не показываем
    const existingAlerts = notificationArea.querySelectorAll('.alert');
    for (let alert of existingAlerts) {
        if (alert.textContent.includes(message)) {
            return;
        }
    }
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    notificationArea.appendChild(alertDiv);
    
    // Автоматическое скрытие
    if (autoHide > 0) {
        setTimeout(() => {
            if (alertDiv.parentNode) {
                const bsAlert = new bootstrap.Alert(alertDiv);
                bsAlert.close();
            }
        }, autoHide);
    }
}

/**
 * Форматирует дату в читаемый вид
 * @param {string} dateString - Строка с датой
 * @returns {string} - Отформатированная дата
 */
function formatDate(dateString) {
    if (!dateString) return 'Не указана';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    } catch (e) {
        return dateString;
    }
}

/**
 * Форматирует дату и время
 * @param {string} dateString - Строка с датой
 * @returns {string} - Отформатированная дата и время
 */
function formatDateTime(dateString) {
    if (!dateString) return 'Не указана';
    try {
        const date = new Date(dateString);
        return date.toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return dateString;
    }
}

/**
 * Форматирует время
 * @param {string} timeString - Строка со временем (HH:MM)
 * @returns {string} - Отформатированное время
 */
function formatTime(timeString) {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
}

/**
 * Извлекает время из строки даты-времени
 * @param {string} dateTimeString - Строка с датой и временем
 * @returns {string} - Время в формате HH:MM
 */
function extractTime(dateTimeString) {
    if (!dateTimeString) return '';
    try {
        const date = new Date(dateTimeString);
        return date.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    } catch (e) {
        return '';
    }
}

/**
 * Извлекает дату из строки даты-времени
 * @param {string} dateTimeString - Строка с датой и временем
 * @returns {string} - Дата в формате YYYY-MM-DD
 */
function extractDate(dateTimeString) {
    if (!dateTimeString) return '';
    try {
        const date = new Date(dateTimeString);
        return date.toISOString().split('T')[0];
    } catch (e) {
        return '';
    }
}

/**
 * Проверяет, является ли день выходным
 * @param {Date} date - Дата для проверки
 * @returns {boolean} - true если выходной (суббота или воскресенье)
 */
function isWeekend(date) {
    const day = date.getDay();
    return day === 0 || day === 6; // 0 = воскресенье, 6 = суббота
}

/**
 * Форматирует число с разделителями тысяч
 * @param {number} num - Число для форматирования
 * @returns {string} - Отформатированная строка
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Экспортируем функции для использования в других файлах
window.apiRequest = apiRequest;
window.showAlert = showAlert;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.formatTime = formatTime;
window.extractTime = extractTime;
window.extractDate = extractDate;
window.isWeekend = isWeekend;
window.formatNumber = formatNumber;