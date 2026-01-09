// js/cabinet.js
// Логика личного кабинета

console.log('Cabinet JS loaded.');

// Глобальные переменные
let allOrders = [];
let filteredOrders = [];
let currentOrderPage = 1;
const ordersPerPage = 5;
let currentEditOrderId = null;

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Cabinet DOM loaded, initializing...');
    
    // Инициализация обработчиков событий
    initCabinetEventListeners();
    
    // Загрузка данных
    loadOrders();
    loadUserProfile();
});

/**
 * Инициализация обработчиков событий для личного кабинета
 */
function initCabinetEventListeners() {
    console.log('Initializing cabinet event listeners...');
    
    // Обработчик для подтверждения удаления
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', function() {
            deleteOrderConfirmed();
        });
    }
    
    // Форма редактирования заявки
    const editOrderForm = document.getElementById('edit-order-form');
    console.log('Edit form found:', !!editOrderForm);
    
    if (editOrderForm) {
        editOrderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Edit form submitted');
            submitOrderEdit();
        });
    }
    
    // Закрытие модальных окон - сброс данных
    const editOrderModal = document.getElementById('editOrderModal');
    if (editOrderModal) {
        editOrderModal.addEventListener('hidden.bs.modal', function() {
            resetEditOrderForm();
        });
    }
}

/**
 * Загрузка заявок пользователя
 */
async function loadOrders() {
    try {
        console.log('Loading user orders from API...');
        showAlert('Загрузка ваших заявок...', 'info', 2000);
        
        const data = await apiRequest('/api/orders');
        allOrders = data;
        filteredOrders = [...allOrders];
        
        console.log(`Loaded ${allOrders.length} orders`);
        displayOrders();
        setupOrderPagination();
        updateUserStats();
        
    } catch (error) {
        console.error('Failed to load orders:', error);
        showAlert('Не удалось загрузить ваши заявки', 'danger');
        
        // Показываем сообщение об ошибке
        const ordersTableBody = document.getElementById('orders-table-body');
        if (ordersTableBody) {
            ordersTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center py-4">
                        <div class="alert alert-danger">
                            <h5>Не удалось загрузить заявки</h5>
                            <p>Пожалуйста, проверьте подключение к интернету.</p>
                            <button class="btn btn-sm btn-outline-danger" onclick="loadOrders()">
                                Попробовать снова
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }
    }
}

/**
 * Отображение заявок в таблице
 */
function displayOrders() {
    const ordersTableBody = document.getElementById('orders-table-body');
    const noOrdersMessage = document.getElementById('no-orders-message');
    const ordersPagination = document.getElementById('orders-pagination');
    
    if (!ordersTableBody) return;
    
    // Проверка наличия заявок
    if (filteredOrders.length === 0) {
        ordersTableBody.innerHTML = '';
        if (noOrdersMessage) noOrdersMessage.classList.remove('d-none');
        if (ordersPagination) ordersPagination.classList.add('d-none');
        return;
    }
    
    if (noOrdersMessage) noOrdersMessage.classList.add('d-none');
    if (ordersPagination) ordersPagination.classList.remove('d-none');
    
    // Рассчитываем, какие заявки показывать на текущей странице
    const startIndex = (currentOrderPage - 1) * ordersPerPage;
    const endIndex = startIndex + ordersPerPage;
    const ordersToShow = filteredOrders.slice(startIndex, endIndex);
    
    let html = '';
    
    ordersToShow.forEach((order, index) => {
        const orderNumber = startIndex + index + 1;
        const isCourseOrder = order.course_id && order.course_id > 0;
        const isTutorOrder = order.tutor_id && order.tutor_id > 0;
        
        // Определяем тип и название
        let orderType = 'Неизвестно';
        let orderName = 'Не указано';
        
        if (isCourseOrder) {
            orderType = '<span class="badge bg-primary">Курс</span>';
            orderName = `Курс #${order.course_id}`;
        } else if (isTutorOrder) {
            orderType = '<span class="badge bg-warning text-dark">Репетитор</span>';
            orderName = `Репетитор #${order.tutor_id}`;
        }
        
        // Форматируем дату и время
        const orderDate = order.date_start ? formatDate(order.date_start) : 'Не указана';
        const orderTime = order.time_start || 'Не указано';
        
        // Статус (простая логика)
        let statusBadge = 'secondary';
        let statusText = 'Ожидает';
        
        const orderDateObj = order.date_start ? new Date(order.date_start) : null;
        const today = new Date();
        
        if (orderDateObj) {
            if (orderDateObj < today) {
                statusBadge = 'success';
                statusText = 'Завершено';
            } else if (orderDateObj.toDateString() === today.toDateString()) {
                statusBadge = 'info';
                statusText = 'Сегодня';
            } else if ((orderDateObj - today) / (1000 * 60 * 60 * 24) <= 7) {
                statusBadge = 'warning';
                statusText = 'Скоро';
            }
        }
        
        html += `
            <tr data-order-id="${order.id}">
                <th scope="row">${orderNumber}</th>
                <td>${orderType}</td>
                <td>${orderName}</td>
                <td>${orderDate}</td>
                <td>${orderTime}</td>
                <td class="fw-bold">${formatNumber(order.price || 0)} ₽</td>
                <td>
                    <span class="badge bg-${statusBadge}">${statusText}</span>
                </td>
                <td>
                    <div class="btn-group btn-group-sm" role="group">
                        <button type="button" class="btn btn-outline-info" 
                                onclick="showOrderDetails(${order.id})"
                                title="Подробнее">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button type="button" class="btn btn-outline-warning" 
                                onclick="editOrder(${order.id})"
                                title="Изменить">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button" class="btn btn-outline-danger" 
                                onclick="confirmDeleteOrder(${order.id})"
                                title="Удалить">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    ordersTableBody.innerHTML = html;
}

/**
 * Настройка пагинации для заявок
 */
function setupOrderPagination() {
    const pagination = document.getElementById('orders-pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
    
    if (totalPages <= 1) {
        pagination.classList.add('d-none');
        return;
    }
    
    pagination.classList.remove('d-none');
    
    let html = '';
    
    // Кнопка "Предыдущая"
    if (currentOrderPage > 1) {
        html += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="changeOrderPage(${currentOrderPage - 1}); return false;">
                    Предыдущая
                </a>
            </li>
        `;
    } else {
        html += `
            <li class="page-item disabled">
                <a class="page-link" href="#" tabindex="-1">Предыдущая</a>
            </li>
        `;
    }
    
    // Номера страниц
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentOrderPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        if (i === currentOrderPage) {
            html += `
                <li class="page-item active" aria-current="page">
                    <a class="page-link" href="#">${i}</a>
                </li>
            `;
        } else {
            html += `
                <li class="page-item">
                    <a class="page-link" href="#" onclick="changeOrderPage(${i}); return false;">${i}</a>
                </li>
            `;
        }
    }
    
    // Кнопка "Следующая"
    if (currentOrderPage < totalPages) {
        html += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="changeOrderPage(${currentOrderPage + 1}); return false;">
                    Следующая
                </a>
            </li>
        `;
    } else {
        html += `
            <li class="page-item disabled">
                <a class="page-link" href="#">Следующая</a>
            </li>
        `;
    }
    
    pagination.querySelector('ul').innerHTML = html;
}

/**
 * Смена страницы заявок
 */
function changeOrderPage(page) {
    currentOrderPage = page;
    displayOrders();
    setupOrderPagination();
}

/**
 * Обновление статистики пользователя
 */
function updateUserStats() {
    // Общее количество заявок
    document.getElementById('total-orders').textContent = allOrders.length;
    
    // Активные курсы (заявки на будущее)
    const activeOrders = allOrders.filter(order => {
        if (!order.date_start) return false;
        const orderDate = new Date(order.date_start);
        const today = new Date();
        return orderDate >= today;
    });
    document.getElementById('active-courses').textContent = activeOrders.length;
    
    // Завершенные курсы (заявки в прошлом)
    const completedOrders = allOrders.filter(order => {
        if (!order.date_start) return false;
        const orderDate = new Date(order.date_start);
        const today = new Date();
        return orderDate < today;
    });
    document.getElementById('completed-courses').textContent = completedOrders.length;
    
    // Просуммируем часы (duration)
    const totalHours = allOrders.reduce((sum, order) => sum + (order.duration || 0), 0);
    document.getElementById('total-hours').textContent = totalHours;
}

/**
 * Загрузка профиля пользователя
 */
async function loadUserProfile() {
    try {
        console.log('Loading user profile...');
        
        // В реальном приложении здесь был бы запрос к API пользователя
        // Сейчас используем заглушку
        const userData = {
            name: 'Иван Иванов',
            email: 'student@example.com',
            phone: '+7 (999) 123-45-67',
            registration_date: '2025-01-15'
        };
        
        document.getElementById('user-name').textContent = userData.name;
        document.getElementById('user-email').textContent = userData.email;
        document.getElementById('user-phone').textContent = userData.phone;
        document.getElementById('user-reg-date').textContent = formatDate(userData.registration_date);
        
    } catch (error) {
        console.error('Failed to load user profile:', error);
        // Оставляем значения по умолчанию
    }
}

/**
 * Показ подробной информации о заявке
 */
async function showOrderDetails(orderId) {
    try {
        console.log('Showing order details for ID:', orderId);
        
        const order = await apiRequest(`/api/orders/${orderId}`);
        
        const modalContent = document.getElementById('order-details-content');
        if (!modalContent) return;
        
        // Определяем тип заявки
        const isCourseOrder = order.course_id && order.course_id > 0;
        const isTutorOrder = order.tutor_id && order.tutor_id > 0;
        
        let detailsHtml = `
            <div class="row">
                <div class="col-md-6">
                    <h6>Основная информация</h6>
                    <table class="table table-sm">
                        <tr>
                            <th>ID заявки:</th>
                            <td>${order.id}</td>
                        </tr>
                        <tr>
                            <th>Тип:</th>
                            <td>${isCourseOrder ? 'Курс' : isTutorOrder ? 'Репетитор' : 'Неизвестно'}</td>
                        </tr>
                        <tr>
                            <th>Дата создания:</th>
                            <td>${formatDateTime(order.created_at)}</td>
                        </tr>
                        <tr>
                            <th>Последнее обновление:</th>
                            <td>${formatDateTime(order.updated_at)}</td>
                        </tr>
                    </table>
                </div>
                <div class="col-md-6">
                    <h6>Детали занятия</h6>
                    <table class="table table-sm">
                        <tr>
                            <th>Дата занятия:</th>
                            <td>${formatDate(order.date_start)}</td>
                        </tr>
                        <tr>
                            <th>Время:</th>
                            <td>${order.time_start || 'Не указано'}</td>
                        </tr>
                        <tr>
                            <th>Продолжительность:</th>
                            <td>${order.duration || 0} часов</td>
                        </tr>
                        <tr>
                            <th>Количество студентов:</th>
                            <td>${order.persons || 1}</td>
                        </tr>
                    </table>
                </div>
            </div>
            
            <div class="row mt-3">
                <div class="col-12">
                    <h6>Финансовая информация</h6>
                    <table class="table table-sm">
                        <tr>
                            <th>Общая стоимость:</th>
                            <td class="fw-bold text-success">${formatNumber(order.price || 0)} ₽</td>
                        </tr>
                    </table>
                </div>
            </div>
            
            <div class="row mt-3">
                <div class="col-12">
                    <h6>Дополнительные опции</h6>
                    <div class="row">
        `;
        
        // Опции для отображения
        const options = [
            { key: 'early_registration', label: 'Ранняя регистрация', value: order.early_registration },
            { key: 'group_enrollment', label: 'Групповая запись', value: order.group_enrollment },
            { key: 'intensive_course', label: 'Интенсивный курс', value: order.intensive_course },
            { key: 'supplementary', label: 'Доп. материалы', value: order.supplementary },
            { key: 'personalized', label: 'Индивидуальные занятия', value: order.personalized },
            { key: 'excursions', label: 'Культурные экскурсии', value: order.excursions },
            { key: 'assessment', label: 'Оценка уровня', value: order.assessment },
            { key: 'interactive', label: 'Интерактивная платформа', value: order.interactive }
        ];
        
        options.forEach(option => {
            detailsHtml += `
                <div class="col-md-3 mb-2">
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" ${option.value ? 'checked' : ''} disabled>
                        <label class="form-check-label small">${option.label}</label>
                    </div>
                </div>
            `;
        });
        
        detailsHtml += `
                    </div>
                </div>
            </div>
            
            <div class="row mt-4">
                <div class="col-12">
                    <div class="alert alert-info">
                        <small>
                            <i class="bi bi-info-circle"></i> 
                            ID студента в системе: ${order.student_id || 'Не указан'}
                        </small>
                    </div>
                </div>
            </div>
        `;
        
        modalContent.innerHTML = detailsHtml;
        
        // Показываем модальное окно
        const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
        modal.show();
        
    } catch (error) {
        console.error('Failed to load order details:', error);
        showAlert('Не удалось загрузить информацию о заявке', 'danger');
    }
}

/**
 * Подтверждение удаления заявки
 */
function confirmDeleteOrder(orderId) {
    console.log('Confirming delete for order ID:', orderId);
    
    // Сохраняем ID заявки для удаления
    document.getElementById('delete-order-id').value = orderId;
    
    // Показываем модальное окно подтверждения
    const modal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
    modal.show();
}

/**
 * Удаление заявки после подтверждения
 */
async function deleteOrderConfirmed() {
    const orderId = document.getElementById('delete-order-id').value;
    
    if (!orderId) {
        showAlert('Ошибка: ID заявки не указан', 'danger');
        return;
    }
    
    try {
        console.log('Deleting order ID:', orderId);
        
        const result = await apiRequest(`/api/orders/${orderId}`, 'DELETE');
        
        showAlert('Заявка успешно удалена!', 'success');
        
        // Закрываем модальное окно
        const modal = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal'));
        if (modal) modal.hide();
        
        // Обновляем список заявок
        await loadOrders();
        
    } catch (error) {
        console.error('Failed to delete order:', error);
        showAlert('Ошибка при удалении заявки', 'danger');
    }
}

/**
 * Открытие формы редактирования заявки - ИСПРАВЛЕННАЯ ВЕРСИЯ
 */
function editOrder(orderId) {
    console.log('EDIT ORDER CALLED with ID:', orderId);
    
    // Сразу показываем модальное окно
    const modalElement = document.getElementById('editOrderModal');
    if (!modalElement) {
        console.error('Modal element not found!');
        showAlert('Ошибка: не найдено модальное окно', 'danger');
        return;
    }
    
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
    
    // Показываем индикатор загрузки в форме
    const form = document.getElementById('edit-order-form');
    const originalContent = form.innerHTML;
    form.innerHTML = `
        <div class="text-center py-4">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Загрузка...</span>
            </div>
            <p class="mt-2">Загрузка данных заявки...</p>
        </div>
    `;
    
    // Загружаем данные асинхронно
    loadOrderDataForEdit(orderId, modal, form, originalContent);
}

/**
 * Асинхронная загрузка данных для редактирования
 */
async function loadOrderDataForEdit(orderId, modal, form, originalContent) {
    try {
        currentEditOrderId = orderId;
        
        console.log('Fetching order data for ID:', orderId);
        const order = await apiRequest(`/api/orders/${orderId}`);
        console.log('Order data received:', order);
        
        // Восстанавливаем форму
        form.innerHTML = originalContent;
        
        // Заполняем форму данными заявки
        document.getElementById('edit-order-date').value = order.date_start || '';
        document.getElementById('edit-order-time').value = order.time_start || '';
        document.getElementById('edit-order-duration').value = order.duration || 1;
        document.getElementById('edit-order-persons').value = order.persons || 1;
        
        // Чекбоксы
        document.getElementById('edit-option-supplementary').checked = order.supplementary || false;
        document.getElementById('edit-option-personalized').checked = order.personalized || false;
        document.getElementById('edit-option-excursions').checked = order.excursions || false;
        document.getElementById('edit-option-assessment').checked = order.assessment || false;
        document.getElementById('edit-option-interactive').checked = order.interactive || false;
        
        console.log('Form filled successfully');
        
        // Переинициализируем обработчик формы
        const editForm = document.getElementById('edit-order-form');
        if (editForm) {
            editForm.addEventListener('submit', function(e) {
                e.preventDefault();
                submitOrderEdit();
            });
        }
        
    } catch (error) {
        console.error('Failed to load order for editing:', error);
        
        // Показываем ошибку в форме
        form.innerHTML = `
            <div class="alert alert-danger">
                <h5>Ошибка загрузки</h5>
                <p>Не удалось загрузить данные заявки: ${error.message}</p>
                <button class="btn btn-sm btn-outline-danger" onclick="editOrder(${orderId})">
                    Попробовать снова
                </button>
                <button class="btn btn-sm btn-secondary" data-bs-dismiss="modal">
                    Закрыть
                </button>
            </div>
        `;
    }
}

/**
 * Отправка изменений заявки
 */
async function submitOrderEdit() {
    try {
        if (!currentEditOrderId) {
            showAlert('Ошибка: ID заявки не указан', 'danger');
            return;
        }
        
        // Собираем данные из формы
        const editData = {
            date_start: document.getElementById('edit-order-date').value,
            time_start: document.getElementById('edit-order-time').value,
            duration: parseInt(document.getElementById('edit-order-duration').value) || 1,
            persons: parseInt(document.getElementById('edit-order-persons').value) || 1,
            supplementary: document.getElementById('edit-option-supplementary').checked,
            personalized: document.getElementById('edit-option-personalized').checked,
            excursions: document.getElementById('edit-option-excursions').checked,
            assessment: document.getElementById('edit-option-assessment').checked,
            interactive: document.getElementById('edit-option-interactive').checked
        };
        
        // Валидация
        if (!editData.date_start || !editData.time_start) {
            showAlert('Заполните дату и время занятия', 'warning');
            return;
        }
        
        if (editData.duration < 1 || editData.duration > 40) {
            showAlert('Продолжительность должна быть от 1 до 40 часов', 'warning');
            return;
        }
        
        if (editData.persons < 1 || editData.persons > 20) {
            showAlert('Количество студентов должно быть от 1 до 20', 'warning');
            return;
        }
        
        console.log('Updating order:', currentEditOrderId, editData);
        
        // Отправляем PUT запрос
        const result = await apiRequest(`/api/orders/${currentEditOrderId}`, 'PUT', editData);
        
        showAlert('Заявка успешно обновлена!', 'success');
        
        // Закрываем модальное окно
        const modal = bootstrap.Modal.getInstance(document.getElementById('editOrderModal'));
        if (modal) modal.hide();
        
        // Обновляем список заявок
        await loadOrders();
        
    } catch (error) {
        console.error('Failed to update order:', error);
        showAlert('Ошибка при обновлении заявки', 'danger');
    }
}

/**
 * Сброс формы редактирования
 */
function resetEditOrderForm() {
    currentEditOrderId = null;
    
    document.getElementById('edit-order-date').value = '';
    document.getElementById('edit-order-time').value = '';
    document.getElementById('edit-order-duration').value = 1;
    document.getElementById('edit-order-persons').value = 1;
    
    document.getElementById('edit-option-supplementary').checked = false;
    document.getElementById('edit-option-personalized').checked = false;
    document.getElementById('edit-option-excursions').checked = false;
    document.getElementById('edit-option-assessment').checked = false;
    document.getElementById('edit-option-interactive').checked = false;
}

// Экспортируем функции для использования в HTML
window.changeOrderPage = changeOrderPage;
window.showOrderDetails = showOrderDetails;
window.editOrder = editOrder;
window.confirmDeleteOrder = confirmDeleteOrder;
window.deleteOrderConfirmed = deleteOrderConfirmed;