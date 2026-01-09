// js/home.js - ПОЛНОСТЬЮ ИСПРАВЛЕННАЯ ВЕРСИЯ
// Логика главной страницы

console.log('Home JS loaded.');

// Глобальные переменные для хранения данных
let allCourses = [];
let allTutors = [];
let filteredCourses = [];
let currentCoursePage = 1;
const itemsPerPage = 5;
let selectedCourseForEnrollment = null;
let selectedTutorForEnrollment = null;

// ===== ОСНОВНЫЕ ФУНКЦИИ =====

/**
 * Инициализация всех обработчиков событий
 */
function initEventListeners() {
    // Поиск курсов
    const courseSearchForm = document.getElementById('course-search-form');
    if (courseSearchForm) {
        courseSearchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            filterCourses();
        });
        
        // Реальный поиск при изменении полей
        const searchInput = document.getElementById('course-name-search');
        const levelSelect = document.getElementById('course-level-search');
        
        if (searchInput) searchInput.addEventListener('input', filterCourses);
        if (levelSelect) levelSelect.addEventListener('change', filterCourses);
    }
    
    // Поиск репетиторов
    const tutorSearchForm = document.getElementById('tutor-search-form');
    if (tutorSearchForm) {
        tutorSearchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            filterTutors();
        });
        
        // Реальный поиск при изменении полей
        const tutorLanguage = document.getElementById('tutor-language-search');
        const tutorLevel = document.getElementById('tutor-level-search');
        const tutorExperience = document.getElementById('tutor-experience-search');
        
        if (tutorLanguage) tutorLanguage.addEventListener('change', filterTutors);
        if (tutorLevel) tutorLevel.addEventListener('change', filterTutors);
        if (tutorExperience) tutorExperience.addEventListener('input', filterTutors);
    }
    
    // Форма заявки на курс
    const courseEnrollmentForm = document.getElementById('course-enrollment-form');
    if (courseEnrollmentForm) {
        courseEnrollmentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitCourseEnrollment();
        });
    }
    
    // Форма заявки на репетитора
    const tutorEnrollmentForm = document.getElementById('tutor-enrollment-form');
    if (tutorEnrollmentForm) {
        tutorEnrollmentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitTutorEnrollment();
        });
    }
    
    // Обработчики для динамического расчета стоимости курса
    const costInputs = ['course-students', 'course-start-date', 'course-start-time',
                       'option-supplementary', 'option-personalized', 'option-excursions',
                       'option-assessment', 'option-interactive'];
    
    costInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', function() {
                calculateTotalCost();
            });
        }
    });
    
    // Обработчики для расчета стоимости репетитора
    const tutorCostInputs = ['tutor-total-hours', 'tutor-students', 'tutor-start-date', 
                            'tutor-start-time', 'tutor-option-assessment'];
    
    tutorCostInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', function() {
                calculateTutorTotalCost();
            });
        }
    });
    
    // Обработчик выбора даты начала курса
    const startDateSelect = document.getElementById('course-start-date');
    if (startDateSelect) {
        startDateSelect.addEventListener('change', function() {
            updateAvailableTimes();
            calculateTotalCost();
        });
    }
    
    // Поиск репетиторов в модальном окне
    const modalTutorSearch = document.getElementById('modal-tutor-search');
    if (modalTutorSearch) {
        modalTutorSearch.addEventListener('click', function() {
            filterTutorsInModal();
        });
    }
    
    // Подтверждение выбора репетитора в модальном окне
    const confirmTutorSelection = document.getElementById('confirm-tutor-selection');
    if (confirmTutorSelection) {
        confirmTutorSelection.addEventListener('click', function() {
            proceedWithTutorEnrollment();
        });
    }
    
    // Закрытие модального окна курса - сброс данных
    const enrollCourseModal = document.getElementById('enrollCourseModal');
    if (enrollCourseModal) {
        enrollCourseModal.addEventListener('hidden.bs.modal', function() {
            resetCourseEnrollmentForm();
        });
    }
    
    // Закрытие модального окна репетитора - сброс данных
    const enrollTutorModal = document.getElementById('enrollTutorModal');
    if (enrollTutorModal) {
        enrollTutorModal.addEventListener('hidden.bs.modal', function() {
            resetTutorEnrollmentForm();
        });
    }
}

// ===== КУРСЫ =====

/**
 * Загрузка курсов с API
 */
async function loadCourses() {
    try {
        showAlert('Загрузка курсов...', 'info', 2000);
        console.log('Loading courses from API...');
        
        const data = await apiRequest('/api/courses');
        allCourses = data;
        filteredCourses = [...allCourses];
        
        console.log(`Loaded ${allCourses.length} courses`);
        displayCourses();
        setupCoursePagination();
        
    } catch (error) {
        console.error('Failed to load courses:', error);
        showAlert('Не удалось загрузить список курсов', 'danger');
        
        // Показываем заглушку
        const container = document.getElementById('courses-container');
        if (container) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger">
                        <h5>Не удалось загрузить курсы</h5>
                        <p>Пожалуйста, проверьте подключение к интернету и попробуйте обновить страницу.</p>
                        <button class="btn btn-sm btn-outline-danger" onclick="loadCourses()">Попробовать снова</button>
                    </div>
                </div>
            `;
        }
    }
}

/**
 * Фильтрация курсов по поисковому запросу
 */
function filterCourses() {
    const searchText = document.getElementById('course-name-search').value.toLowerCase();
    const selectedLevel = document.getElementById('course-level-search').value;
    
    filteredCourses = allCourses.filter(course => {
        // Проверка по названию
        const matchesName = course.name.toLowerCase().includes(searchText);
        
        // Проверка по уровню
        const matchesLevel = !selectedLevel || course.level === selectedLevel;
        
        return matchesName && matchesLevel;
    });
    
    currentCoursePage = 1;
    displayCourses();
    setupCoursePagination();
}

/**
 * Отображение курсов на странице
 */
function displayCourses() {
    const container = document.getElementById('courses-container');
    if (!container) return;
    
    // Рассчитываем, какие курсы показывать на текущей странице
    const startIndex = (currentCoursePage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const coursesToShow = filteredCourses.slice(startIndex, endIndex);
    
    if (filteredCourses.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info">
                    <h5>Курсы не найдены</h5>
                    <p>Попробуйте изменить критерии поиска.</p>
                </div>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    coursesToShow.forEach(course => {
        // Обрезаем длинное описание
        const shortDescription = course.description.length > 100 
            ? course.description.substring(0, 100) + '...' 
            : course.description;
        
        // Определяем цвет карточки по уровню
        let badgeClass = 'secondary';
        if (course.level === 'Beginner') badgeClass = 'success';
        if (course.level === 'Intermediate') badgeClass = 'warning';
        if (course.level === 'Advanced') badgeClass = 'danger';
        
        // Переводим уровень на русский
        let levelText = course.level;
        if (course.level === 'Beginner') levelText = 'Начальный';
        if (course.level === 'Intermediate') levelText = 'Средний';
        if (course.level === 'Advanced') levelText = 'Продвинутый';
        
        html += `
            <div class="col">
                <div class="card h-100 shadow-sm">
                    <div class="card-header bg-light">
                        <div class="d-flex justify-content-between align-items-center">
                            <h5 class="card-title mb-0">${course.name}</h5>
                            <span class="badge bg-${badgeClass}">${levelText}</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <p class="card-text">${shortDescription}</p>
                        
                        <div class="mb-3">
                            <small class="text-muted d-block">
                                <i class="bi bi-person"></i> Преподаватель: ${course.teacher}
                            </small>
                            <small class="text-muted d-block">
                                <i class="bi bi-calendar-week"></i> Продолжительность: ${course.total_length} недель
                            </small>
                            <small class="text-muted d-block">
                                <i class="bi bi-clock"></i> ${course.week_length} часа в неделю
                            </small>
                            <small class="text-muted d-block">
                                <i class="bi bi-cash"></i> ${formatNumber(course.course_fee_per_hour)} руб./час
                            </small>
                        </div>
                        
                        ${course.description.length > 100 ? `
                            <button class="btn btn-sm btn-outline-info mb-2" 
                                    data-bs-toggle="tooltip" 
                                    title="${course.description}">
                                Показать полное описание
                            </button>
                        ` : ''}
                    </div>
                    <div class="card-footer bg-transparent">
                        <button class="btn btn-primary w-100 enroll-course-btn" 
                                data-course-id="${course.id}"
                                data-course-name="${course.name}"
                                data-course-teacher="${course.teacher}"
                                data-course-duration="${course.total_length}"
                                data-course-fee="${course.course_fee_per_hour}"
                                data-course-week-length="${course.week_length}">
                            <i class="bi bi-pencil-square"></i> Подать заявку
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    // Инициализируем tooltips для полных описаний
    const tooltips = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltips.forEach(tooltip => {
        new bootstrap.Tooltip(tooltip);
    });
    
    // Добавляем обработчики для кнопок заявки
    document.querySelectorAll('.enroll-course-btn').forEach(button => {
        button.addEventListener('click', function() {
            const courseId = this.getAttribute('data-course-id');
            const courseName = this.getAttribute('data-course-name');
            const courseTeacher = this.getAttribute('data-course-teacher');
            const courseDuration = this.getAttribute('data-course-duration');
            const courseFee = this.getAttribute('data-course-fee');
            const courseWeekLength = this.getAttribute('data-course-week-length');
            
            openCourseEnrollmentModal({
                id: courseId,
                name: courseName,
                teacher: courseTeacher,
                total_length: parseInt(courseDuration),
                course_fee_per_hour: parseInt(courseFee),
                week_length: parseInt(courseWeekLength)
            });
        });
    });
}

/**
 * Настройка пагинации для курсов
 */
function setupCoursePagination() {
    const pagination = document.getElementById('courses-pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
    
    if (totalPages <= 1) {
        pagination.classList.add('d-none');
        return;
    }
    
    pagination.classList.remove('d-none');
    
    let html = '';
    
    // Кнопка "Предыдущая"
    if (currentCoursePage > 1) {
        html += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="changeCoursePage(${currentCoursePage - 1}); return false;">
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
    let startPage = Math.max(1, currentCoursePage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        if (i === currentCoursePage) {
            html += `
                <li class="page-item active" aria-current="page">
                    <a class="page-link" href="#">${i}</a>
                </li>
            `;
        } else {
            html += `
                <li class="page-item">
                    <a class="page-link" href="#" onclick="changeCoursePage(${i}); return false;">${i}</a>
                </li>
            `;
        }
    }
    
    // Кнопка "Следующая"
    if (currentCoursePage < totalPages) {
        html += `
            <li class="page-item">
                <a class="page-link" href="#" onclick="changeCoursePage(${currentCoursePage + 1}); return false;">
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
 * Смена страницы курсов
 */
function changeCoursePage(page) {
    currentCoursePage = page;
    displayCourses();
    setupCoursePagination();
    
    // Прокрутка к секции курсов
    const coursesSection = document.getElementById('courses-section');
    if (coursesSection) {
        coursesSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// ===== РЕПЕТИТОРЫ =====

/**
 * Загрузка репетиторов с API
 */
async function loadTutors() {
    try {
        console.log('Loading tutors from API...');
        
        const data = await apiRequest('/api/tutors');
        allTutors = data;
        
        console.log(`Loaded ${allTutors.length} tutors`);
        displayTutors();
        
        // Также заполняем выпадающие списки языков
        populateLanguageSelects();
        
    } catch (error) {
        console.error('Failed to load tutors:', error);
        showAlert('Не удалось загрузить список репетиторов', 'danger');
        
        // Показываем заглушку
        const tableBody = document.getElementById('tutors-table-body');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">
                        <div class="alert alert-danger py-2">
                            Не удалось загрузить репетиторов
                        </div>
                    </td>
                </tr>
            `;
        }
    }
}

/**
 * Заполнение выпадающих списков языков
 */
function populateLanguageSelects() {
    // Собираем все уникальные языки преподавания
    const languages = new Set();
    allTutors.forEach(tutor => {
        if (tutor.languages_offered && Array.isArray(tutor.languages_offered)) {
            tutor.languages_offered.forEach(lang => languages.add(lang));
        }
    });
    
    // Сортируем языки
    const sortedLanguages = Array.from(languages).sort();
    
    // Обновляем оба селекта
    const selectors = ['tutor-language-search', 'modal-tutor-language'];
    
    selectors.forEach(selectorId => {
        const select = document.getElementById(selectorId);
        if (select) {
            // Сохраняем выбранное значение
            const currentValue = select.value;
            
            // Очищаем и добавляем опции
            select.innerHTML = '<option value="">Все языки</option>';
            
            sortedLanguages.forEach(language => {
                const option = document.createElement('option');
                option.value = language;
                option.textContent = language;
                select.appendChild(option);
            });
            
            // Восстанавливаем выбранное значение
            if (currentValue && sortedLanguages.includes(currentValue)) {
                select.value = currentValue;
            }
        }
    });
}

/**
 * Отображение репетиторов в таблице
 */
function displayTutors(filteredTutors = allTutors) {
    const tableBody = document.getElementById('tutors-table-body');
    if (!tableBody) return;
    
    if (filteredTutors.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    <div class="alert alert-info mb-0">
                        Репетиторы по выбранным критериям не найдены
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    
    filteredTutors.forEach(tutor => {
        // Переводим уровень на русский
        let levelText = tutor.language_level;
        if (tutor.language_level === 'Beginner') levelText = 'Начальный';
        if (tutor.language_level === 'Intermediate') levelText = 'Средний';
        if (tutor.language_level === 'Advanced') levelText = 'Продвинутый';
        
        html += `
            <tr data-tutor-id="${tutor.id}">
                <td>
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(tutor.name)}&background=random&color=fff&size=50" 
                         alt="${tutor.name}" 
                         class="avatar rounded-circle">
                </td>
                <td class="fw-semibold">${tutor.name}</td>
                <td>
                    ${tutor.languages_offered && Array.isArray(tutor.languages_offered) 
                        ? tutor.languages_offered.join(', ') 
                        : 'Не указано'}
                </td>
                <td>
                    <span class="badge bg-info">${levelText}</span>
                </td>
                <td>${tutor.work_experience || 0} лет</td>
                <td class="fw-bold text-success">${formatNumber(tutor.price_per_hour || 0)} ₽/час</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary select-tutor-btn" 
                            data-tutor-id="${tutor.id}"
                            data-tutor-name="${tutor.name}"
                            data-tutor-level="${tutor.language_level}"
                            data-tutor-price="${tutor.price_per_hour || 0}"
                            data-tutor-experience="${tutor.work_experience || 0}"
                            data-tutor-languages="${tutor.languages_offered ? tutor.languages_offered.join(',') : ''}">
                        Выбрать
                    </button>
                </td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
    
    // Удаляем старые обработчики
    const oldButtons = document.querySelectorAll('.select-tutor-btn');
    oldButtons.forEach(button => {
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
    });
    
    // Добавляем новые обработчики
    document.querySelectorAll('.select-tutor-btn').forEach(button => {
        button.addEventListener('click', function() {
            const tutorId = this.getAttribute('data-tutor-id');
            const tutorName = this.getAttribute('data-tutor-name');
            const tutorLevel = this.getAttribute('data-tutor-level');
            const tutorPrice = this.getAttribute('data-tutor-price');
            const tutorExperience = this.getAttribute('data-tutor-experience');
            const tutorLanguages = this.getAttribute('data-tutor-languages');
            
            selectTutorFromTable({
                id: parseInt(tutorId),
                name: tutorName,
                language_level: tutorLevel,
                price_per_hour: parseInt(tutorPrice),
                work_experience: parseInt(tutorExperience),
                languages_offered: tutorLanguages ? tutorLanguages.split(',') : []
            });
        });
    });
}

/**
 * Выбор репетитора из основной таблицы
 */
function selectTutorFromTable(tutor) {
    if (!tutor || !tutor.id) return;
    
    // Снимаем выделение со всех строк
    document.querySelectorAll('#tutors-table-body tr').forEach(row => {
        row.classList.remove('selected');
    });
    
    // Выделяем выбранную строку
    const selectedRow = document.querySelector(`#tutors-table-body tr[data-tutor-id="${tutor.id}"]`);
    if (selectedRow) {
        selectedRow.classList.add('selected');
    }
    
    // Открываем форму заявки на репетитора
    openTutorEnrollmentModal(tutor);
}

/**
 * Фильтрация репетиторов
 */
function filterTutors() {
    const language = document.getElementById('tutor-language-search').value;
    const level = document.getElementById('tutor-level-search').value;
    const experience = parseInt(document.getElementById('tutor-experience-search').value) || 0;
    
    const filtered = allTutors.filter(tutor => {
        // Проверка по языку
        const matchesLanguage = !language || 
            (tutor.languages_offered && tutor.languages_offered.includes(language));
        
        // Проверка по уровню
        const matchesLevel = !level || tutor.language_level === level;
        
        // Проверка по опыту
        const matchesExperience = !experience || (tutor.work_experience || 0) >= experience;
        
        return matchesLanguage && matchesLevel && matchesExperience;
    });
    
    displayTutors(filtered);
}

// ===== ФОРМА ЗАЯВКИ НА КУРС =====

/**
 * Открытие модального окна для оформления заявки на курс
 */
function openCourseEnrollmentModal(course) {
    selectedCourseForEnrollment = course;
    
    // Заполняем основные поля
    document.getElementById('selected-course-id').value = course.id;
    document.getElementById('course-name').value = course.name;
    document.getElementById('course-teacher').value = course.teacher;
    document.getElementById('course-duration').value = course.total_length;
    
    // Загружаем доступные даты начала курса
    loadCourseStartDates(course.id);
    
    // Сбрасываем дополнительные опции
    document.querySelectorAll('#enrollCourseModal input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
    
    // Сбрасываем количество студентов
    document.getElementById('course-students').value = 1;
    
    // Показываем модальное окно
    const modal = new bootstrap.Modal(document.getElementById('enrollCourseModal'));
    modal.show();
    
    // Обновляем расчет стоимости
    setTimeout(calculateTotalCost, 100);
}

/**
 * Загрузка доступных дат начала курса
 */
async function loadCourseStartDates(courseId) {
    try {
        // Исправленный endpoint согласно документации API
        const courseData = await apiRequest(`/api/courses/${courseId}`);
        
        const dateSelect = document.getElementById('course-start-date');
        dateSelect.innerHTML = '<option value="">Выберите дату</option>';
        
        if (courseData.start_dates && Array.isArray(courseData.start_dates)) {
            // Уникальные даты (без времени)
            const uniqueDates = new Set();
            
            courseData.start_dates.forEach(dateTime => {
                const date = extractDate(dateTime);
                if (date) uniqueDates.add(date);
            });
            
            // Сортируем даты
            const sortedDates = Array.from(uniqueDates).sort();
            
            sortedDates.forEach(date => {
                const option = document.createElement('option');
                option.value = date;
                option.textContent = formatDate(date);
                dateSelect.appendChild(option);
            });
            
            // Заполняем информацию о курсе для расчета
            if (!selectedCourseForEnrollment) selectedCourseForEnrollment = {};
            selectedCourseForEnrollment.start_dates = courseData.start_dates;
            selectedCourseForEnrollment.week_length = courseData.week_length;
            selectedCourseForEnrollment.course_fee_per_hour = courseData.course_fee_per_hour;
            selectedCourseForEnrollment.total_length = courseData.total_length;
            
        } else {
            dateSelect.innerHTML = '<option value="">Даты не доступны</option>';
        }
        
        dateSelect.disabled = false;
        
    } catch (error) {
        console.error('Failed to load course dates:', error);
        showAlert('Не удалось загрузить доступные даты курса', 'danger');
        
        const dateSelect = document.getElementById('course-start-date');
        dateSelect.innerHTML = '<option value="">Ошибка загрузки дат</option>';
        dateSelect.disabled = true;
    }
}

/**
 * Обновление доступного времени при выборе даты
 */
function updateAvailableTimes() {
    const dateSelect = document.getElementById('course-start-date');
    const timeSelect = document.getElementById('course-start-time');
    const selectedDate = dateSelect.value;
    
    if (!selectedDate || !selectedCourseForEnrollment || !selectedCourseForEnrollment.start_dates) {
        timeSelect.innerHTML = '<option value="">Сначала выберите дату</option>';
        timeSelect.disabled = true;
        return;
    }
    
    timeSelect.innerHTML = '<option value="">Выберите время</option>';
    
    // Фильтруем время для выбранной даты
    const timesForDate = selectedCourseForEnrollment.start_dates
        .filter(dateTime => extractDate(dateTime) === selectedDate)
        .map(dateTime => extractTime(dateTime))
        .filter(time => time) // Убираем пустые значения
        .sort(); // Сортируем по времени
    
    // Убираем дубликаты времени
    const uniqueTimes = [...new Set(timesForDate)];
    
    if (uniqueTimes.length === 0) {
        timeSelect.innerHTML = '<option value="">Время не доступно</option>';
        timeSelect.disabled = true;
        return;
    }
    
    uniqueTimes.forEach(time => {
        const option = document.createElement('option');
        option.value = time;
        option.textContent = time;
        timeSelect.appendChild(option);
    });
    
    timeSelect.disabled = false;
}

/**
 * Расчет общей стоимости курса
 */
function calculateTotalCost() {
    if (!selectedCourseForEnrollment) {
        updateCostDisplay(0, []);
        return;
    }
    
    // Базовые параметры курса
    const courseFeePerHour = selectedCourseForEnrollment.course_fee_per_hour || 0;
    const weekLength = selectedCourseForEnrollment.week_length || 0;
    const totalWeeks = selectedCourseForEnrollment.total_length || 0;
    
    // Параметры из формы
    const students = parseInt(document.getElementById('course-students').value) || 1;
    const startDate = document.getElementById('course-start-date').value;
    const startTime = document.getElementById('course-start-time').value;
    
    // Дополнительные опции
    const supplementary = document.getElementById('option-supplementary').checked;
    const personalized = document.getElementById('option-personalized').checked;
    const excursions = document.getElementById('option-excursions').checked;
    const assessment = document.getElementById('option-assessment').checked;
    const interactive = document.getElementById('option-interactive').checked;
    
    // Рассчитываем общее количество часов
    const totalHours = weekLength * totalWeeks;
    
    // Начинаем расчет
    let baseCost = 0;
    const breakdown = [];
    
    if (totalHours > 0 && courseFeePerHour > 0) {
        // Базовая стоимость (часы * ставка)
        baseCost = totalHours * courseFeePerHour;
        breakdown.push(`Базовая стоимость: ${formatNumber(totalHours)} ч × ${formatNumber(courseFeePerHour)} ₽/ч = ${formatNumber(baseCost)} ₽`);
        
        // Коэффициент выходных/праздников
        let weekendMultiplier = 1;
        if (startDate) {
            const date = new Date(startDate);
            if (isWeekend(date)) {
                weekendMultiplier = 1.5;
                breakdown.push(`Наценка за выходные дни: ×${weekendMultiplier}`);
            }
        }
        
        // Утренняя/вечерняя доплата
        let morningSurcharge = 0;
        let eveningSurcharge = 0;
        
        if (startTime) {
            const hour = parseInt(startTime.split(':')[0]);
            
            // Утренняя доплата (9:00-12:00)
            if (hour >= 9 && hour < 12) {
                morningSurcharge = 400 * totalHours;
                breakdown.push(`Доплата за утренние занятия: ${formatNumber(400)} ₽/ч × ${totalHours} ч = ${formatNumber(morningSurcharge)} ₽`);
            }
            
            // Вечерняя доплата (18:00-20:00)
            if (hour >= 18 && hour < 20) {
                eveningSurcharge = 1000 * totalHours;
                breakdown.push(`Доплата за вечерние занятия: ${formatNumber(1000)} ₽/ч × ${totalHours} ч = ${formatNumber(eveningSurcharge)} ₽`);
            }
        }
        
        // Расчет до применения скидок/наценок
        let totalBeforeOptions = (baseCost * weekendMultiplier) + morningSurcharge + eveningSurcharge;
        
        // Автоматические скидки
        let earlyRegistrationDiscount = 0;
        let groupEnrollmentDiscount = 0;
        let intensiveCourseSurcharge = 0;
        
        // Скидка за раннюю регистрацию (если регистрация за месяц вперед)
        if (startDate) {
            const startDateObj = new Date(startDate);
            const today = new Date();
            const daysUntilStart = Math.ceil((startDateObj - today) / (1000 * 60 * 60 * 24));
            
            if (daysUntilStart >= 30) {
                earlyRegistrationDiscount = totalBeforeOptions * 0.1;
                breakdown.push(`Скидка за раннюю регистрацию: -10% = -${formatNumber(earlyRegistrationDiscount)} ₽`);
            }
        }
        
        // Скидка за групповую запись (от 5 человек)
        if (students >= 5) {
            groupEnrollmentDiscount = totalBeforeOptions * 0.15;
            breakdown.push(`Скидка за групповую запись: -15% = -${formatNumber(groupEnrollmentDiscount)} ₽`);
        }
        
        // Наценка за интенсивный курс (от 5 часов в неделю)
        if (weekLength >= 5) {
            intensiveCourseSurcharge = totalBeforeOptions * 0.2;
            breakdown.push(`Наценка за интенсивный курс: +20% = +${formatNumber(intensiveCourseSurcharge)} ₽`);
        }
        
        // Применяем автоматические скидки/наценки
        let totalAfterAuto = totalBeforeOptions - earlyRegistrationDiscount - groupEnrollmentDiscount + intensiveCourseSurcharge;
        
        // Дополнительные опции (по выбору пользователя)
        let optionsCost = 0;
        
        if (supplementary) {
            const cost = 2000 * students;
            optionsCost += cost;
            breakdown.push(`Доп. учебные материалы: ${formatNumber(2000)} ₽/студ. × ${students} = +${formatNumber(cost)} ₽`);
        }
        
        if (personalized) {
            const cost = 1500 * totalWeeks;
            optionsCost += cost;
            breakdown.push(`Индивидуальные занятия: ${formatNumber(1500)} ₽/нед. × ${totalWeeks} = +${formatNumber(cost)} ₽`);
        }
        
        if (excursions) {
            const cost = totalAfterAuto * 0.25;
            optionsCost += cost;
            breakdown.push(`Культурные экскурсии: +25% = +${formatNumber(cost)} ₽`);
        }
        
        if (assessment) {
            const cost = 300;
            optionsCost += cost;
            breakdown.push(`Оценка уровня языка: +${formatNumber(cost)} ₽`);
        }
        
        if (interactive) {
            const cost = totalAfterAuto * 0.5;
            optionsCost += cost;
            breakdown.push(`Интерактивная платформа: +50% = +${formatNumber(cost)} ₽`);
        }
        
        // Итоговая стоимость
        let finalTotal = totalAfterAuto + optionsCost;
        
        // Умножаем на количество студентов
        finalTotal = finalTotal * students;
        
        // Добавляем запись о количестве студентов
        if (students > 1) {
            breakdown.push(`Количество студентов: ×${students}`);
        }
        
        updateCostDisplay(finalTotal, breakdown);
        
    } else {
        updateCostDisplay(0, ['Заполните данные курса для расчета']);
    }
}

/**
 * Обновление отображения стоимости
 */
function updateCostDisplay(total, breakdown) {
    const totalElement = document.getElementById('total-cost');
    const breakdownElement = document.getElementById('cost-breakdown');
    
    totalElement.textContent = formatNumber(Math.round(total));
    
    if (breakdown.length > 0) {
        let breakdownHtml = '<small>';
        breakdown.forEach(item => {
            breakdownHtml += `<div class="text-muted">${item}</div>`;
        });
        breakdownHtml += '</small>';
        breakdownElement.innerHTML = breakdownHtml;
    } else {
        breakdownElement.innerHTML = '<small class="text-muted">Заполните форму для расчета</small>';
    }
    
    // Показываем информацию об автоматических скидках
    const autoDiscountsInfo = document.getElementById('auto-discounts-info');
    if (autoDiscountsInfo) {
        const students = parseInt(document.getElementById('course-students').value) || 1;
        const startDate = document.getElementById('course-start-date').value;
        
        if (startDate) {
            const startDateObj = new Date(startDate);
            const today = new Date();
            const daysUntilStart = Math.ceil((startDateObj - today) / (1000 * 60 * 60 * 24));
            
            if (daysUntilStart >= 30 || students >= 5) {
                autoDiscountsInfo.classList.remove('d-none');
            } else {
                autoDiscountsInfo.classList.add('d-none');
            }
        } else {
            autoDiscountsInfo.classList.add('d-none');
        }
    }
}

/**
 * Отправка заявки на курс
 */
async function submitCourseEnrollment() {
    try {
        // Собираем данные формы
        const courseId = document.getElementById('selected-course-id').value;
        const startDate = document.getElementById('course-start-date').value;
        const startTime = document.getElementById('course-start-time').value;
        const students = parseInt(document.getElementById('course-students').value) || 1;
        
        // Валидация
        if (!courseId || !startDate || !startTime || !students) {
            showAlert('Заполните все обязательные поля', 'warning');
            return;
        }
        
        if (students < 1 || students > 20) {
            showAlert('Количество студентов должно быть от 1 до 20', 'warning');
            return;
        }
        
        // Собираем дополнительные опции
        const supplementary = document.getElementById('option-supplementary').checked;
        const personalized = document.getElementById('option-personalized').checked;
        const excursions = document.getElementById('option-excursions').checked;
        const assessment = document.getElementById('option-assessment').checked;
        const interactive = document.getElementById('option-interactive').checked;
        
        // Автоматические опции (рассчитываем по логике)
        const startDateObj = new Date(startDate);
        const today = new Date();
        const daysUntilStart = Math.ceil((startDateObj - today) / (1000 * 60 * 60 * 24));
        const earlyRegistration = daysUntilStart >= 30;
        
        const groupEnrollment = students >= 5;
        
        const weekLength = selectedCourseForEnrollment?.week_length || 0;
        const intensiveCourse = weekLength >= 5;
        
        // Рассчитываем итоговую стоимость
        calculateTotalCost();
        const totalCost = parseInt(document.getElementById('total-cost').textContent.replace(/\s/g, '')) || 0;
        
        // Подготавливаем данные для отправки
        const requestData = {
            course_id: parseInt(courseId),
            date_start: startDate,
            time_start: startTime,
            duration: (selectedCourseForEnrollment?.week_length || 0) * (selectedCourseForEnrollment?.total_length || 0),
            persons: students,
            price: totalCost,
            early_registration: earlyRegistration,
            group_enrollment: groupEnrollment,
            intensive_course: intensiveCourse,
            supplementary: supplementary,
            personalized: personalized,
            excursions: excursions,
            assessment: assessment,
            interactive: interactive
        };
        
        console.log('Sending course enrollment:', requestData);
        
        // Отправляем запрос
        const result = await apiRequest('/api/orders', 'POST', requestData);
        
        showAlert('Заявка успешно отправлена!', 'success');
        
        // Закрываем модальное окно
        const modal = bootstrap.Modal.getInstance(document.getElementById('enrollCourseModal'));
        if (modal) modal.hide();
        
        // Сбрасываем форму
        resetCourseEnrollmentForm();
        
    } catch (error) {
        console.error('Failed to submit course enrollment:', error);
        showAlert('Ошибка при отправке заявки', 'danger');
    }
}

/**
 * Сброс формы заявки на курс
 */
function resetCourseEnrollmentForm() {
    selectedCourseForEnrollment = null;
    
    // Сбрасываем поля
    document.getElementById('selected-course-id').value = '';
    document.getElementById('course-name').value = '';
    document.getElementById('course-teacher').value = '';
    document.getElementById('course-duration').value = '';
    document.getElementById('course-students').value = 1;
    document.getElementById('course-start-date').innerHTML = '<option value="">Выберите дату</option>';
    document.getElementById('course-start-time').innerHTML = '<option value="">Сначала выберите дату</option>';
    document.getElementById('course-start-time').disabled = true;
    document.getElementById('course-end-date').textContent = 'Дата окончания: --.--.----';
    
    // Сбрасываем чекбоксы
    document.querySelectorAll('#enrollCourseModal input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
    
    // Сбрасываем стоимость
    updateCostDisplay(0, []);
}

// ===== ФОРМА ЗАЯВКИ НА РЕПЕТИТОРА =====

/**
 * Открытие модального окна для оформления заявки на репетитора
 */
function openTutorEnrollmentModal(tutor) {
    selectedTutorForEnrollment = tutor;
    
    // Заполняем поля формы
    document.getElementById('selected-tutor-id-form').value = tutor.id;
    document.getElementById('tutor-name').value = tutor.name;
    document.getElementById('tutor-level').value = tutor.language_level;
    document.getElementById('tutor-languages').value = tutor.languages_offered ? 
        tutor.languages_offered.join(', ') : 'Не указано';
    document.getElementById('tutor-experience').value = `${tutor.work_experience || 0} лет`;
    document.getElementById('tutor-hourly-rate').value = formatNumber(tutor.price_per_hour || 0);
    
    // Устанавливаем минимальную дау (завтра)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];
    document.getElementById('tutor-start-date').min = minDate;
    document.getElementById('tutor-start-date').value = minDate;
    
    // Сбрасываем остальные поля
    document.getElementById('tutor-total-hours').value = 1;
    document.getElementById('tutor-students').value = 1;
    document.getElementById('tutor-start-time').value = '';
    document.getElementById('tutor-option-assessment').checked = false;
    
    // Рассчитываем начальную стоимость
    calculateTutorTotalCost();
    
    // Показываем модальное окно
    const modal = new bootstrap.Modal(document.getElementById('enrollTutorModal'));
    modal.show();
}

/**
 * Расчет стоимости занятий с репетитором
 */
function calculateTutorTotalCost() {
    if (!selectedTutorForEnrollment) {
        updateTutorCostDisplay(0, []);
        return;
    }
    
    const tutor = selectedTutorForEnrollment;
    const hourlyRate = tutor.price_per_hour || 0;
    const totalHours = parseInt(document.getElementById('tutor-total-hours').value) || 1;
    const students = parseInt(document.getElementById('tutor-students').value) || 1;
    const startDate = document.getElementById('tutor-start-date').value;
    const startTime = document.getElementById('tutor-start-time').value;
    const assessment = document.getElementById('tutor-option-assessment').checked;
    
    // Базовая стоимость
    let baseCost = hourlyRate * totalHours;
    const breakdown = [];
    
    breakdown.push(`Базовая стоимость: ${formatNumber(hourlyRate)} ₽/ч × ${totalHours} ч = ${formatNumber(baseCost)} ₽`);
    
    // Коэффициент выходных
    let weekendMultiplier = 1;
    if (startDate) {
        const date = new Date(startDate);
        if (isWeekend(date)) {
            weekendMultiplier = 1.5;
            breakdown.push(`Наценка за выходные дни: ×${weekendMultiplier}`);
        }
    }
    
    // Утренняя/вечерняя доплата
    let timeSurcharge = 0;
    if (startTime) {
        const hour = parseInt(startTime.split(':')[0]);
        
        // Утренняя доплата (9:00-12:00)
        if (hour >= 9 && hour < 12) {
            timeSurcharge = 400 * totalHours;
            breakdown.push(`Доплата за утренние занятия: ${formatNumber(400)} ₽/ч × ${totalHours} ч = ${formatNumber(timeSurcharge)} ₽`);
        }
        
        // Вечерняя доплата (18:00-20:00)
        if (hour >= 18 && hour < 20) {
            timeSurcharge = 1000 * totalHours;
            breakdown.push(`Доплата за вечерние занятия: ${formatNumber(1000)} ₽/ч × ${totalHours} ч = ${formatNumber(timeSurcharge)} ₽`);
        }
    }
    
    // Автоматические скидки
    let earlyRegistrationDiscount = 0;
    let groupEnrollmentDiscount = 0;
    
    // Скидка за раннюю регистрацию
    if (startDate) {
        const startDateObj = new Date(startDate);
        const today = new Date();
        const daysUntilStart = Math.ceil((startDateObj - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntilStart >= 30) {
            earlyRegistrationDiscount = (baseCost * weekendMultiplier + timeSurcharge) * 0.1;
            breakdown.push(`Скидка за раннюю регистрацию: -10% = -${formatNumber(earlyRegistrationDiscount)} ₽`);
        }
    }
    
    // Скидка за групповую запись
    if (students >= 5) {
        groupEnrollmentDiscount = (baseCost * weekendMultiplier + timeSurcharge) * 0.15;
        breakdown.push(`Скидка за групповую запись: -15% = -${formatNumber(groupEnrollmentDiscount)} ₽`);
    }
    
    // Дополнительные опции
    let optionsCost = 0;
    
    if (assessment) {
        optionsCost += 300;
        breakdown.push(`Оценка уровня языка: +${formatNumber(300)} ₽`);
    }
    
    // Итоговая стоимость
    let total = (baseCost * weekendMultiplier + timeSurcharge) 
                - earlyRegistrationDiscount - groupEnrollmentDiscount 
                + optionsCost;
    
    // Умножаем на количество студентов
    total = total * students;
    
    if (students > 1) {
        breakdown.push(`Количество студентов: ×${students}`);
    }
    
    updateTutorCostDisplay(Math.round(total), breakdown);
}

/**
 * Обновление отображения стоимости репетитора
 */
function updateTutorCostDisplay(total, breakdown) {
    const totalElement = document.getElementById('tutor-total-cost');
    const breakdownElement = document.getElementById('tutor-cost-breakdown');
    
    totalElement.textContent = formatNumber(total);
    
    if (breakdown.length > 0) {
        let breakdownHtml = '<small>';
        breakdown.forEach(item => {
            breakdownHtml += `<div class="text-muted">${item}</div>`;
        });
        breakdownHtml += '</small>';
        breakdownElement.innerHTML = breakdownHtml;
    } else {
        breakdownElement.innerHTML = '<small class="text-muted">Заполните форму для расчета</small>';
    }
}

/**
 * Отправка заявки на репетитора
 */
async function submitTutorEnrollment() {
    try {
        const tutorId = document.getElementById('selected-tutor-id-form').value;
        const totalHours = parseInt(document.getElementById('tutor-total-hours').value) || 1;
        const students = parseInt(document.getElementById('tutor-students').value) || 1;
        const startDate = document.getElementById('tutor-start-date').value;
        const startTime = document.getElementById('tutor-start-time').value;
        const assessment = document.getElementById('tutor-option-assessment').checked;
        
        // Валидация
        if (!tutorId || !startDate || !startTime || !totalHours || !students) {
            showAlert('Заполните все обязательные поля', 'warning');
            return;
        }
        
        if (totalHours < 1 || totalHours > 40) {
            showAlert('Количество часов должно быть от 1 до 40', 'warning');
            return;
        }
        
        if (students < 1 || students > 20) {
            showAlert('Количество студентов должно быть от 1 до 20', 'warning');
            return;
        }
        
        // Автоматические опции
        const startDateObj = new Date(startDate);
        const today = new Date();
        const daysUntilStart = Math.ceil((startDateObj - today) / (1000 * 60 * 60 * 24));
        const earlyRegistration = daysUntilStart >= 30;
        const groupEnrollment = students >= 5;
        
        // Получаем итоговую стоимость
        const totalCost = parseInt(document.getElementById('tutor-total-cost').textContent.replace(/\s/g, '')) || 0;
        
        // Подготавливаем данные для отправки
        const requestData = {
            tutor_id: parseInt(tutorId),
            date_start: startDate,
            time_start: startTime,
            duration: totalHours,
            persons: students,
            price: totalCost,
            early_registration: earlyRegistration,
            group_enrollment: groupEnrollment,
            intensive_course: false, // Для репетиторов всегда false
            supplementary: false,
            personalized: false,
            excursions: false,
            assessment: assessment,
            interactive: false
        };
        
        console.log('Sending tutor enrollment:', requestData);
        
        // Отправляем запрос
        const result = await apiRequest('/api/orders', 'POST', requestData);
        
        showAlert('Заявка на репетитора успешно отправлена!', 'success');
        
        // Закрываем модальное окно
        const modal = bootstrap.Modal.getInstance(document.getElementById('enrollTutorModal'));
        if (modal) modal.hide();
        
        // Сбрасываем форму
        resetTutorEnrollmentForm();
        
    } catch (error) {
        console.error('Failed to submit tutor enrollment:', error);
        showAlert('Ошибка при отправке заявки на репетитора', 'danger');
    }
}

/**
 * Сброс формы заявки на репетитора
 */
function resetTutorEnrollmentForm() {
    selectedTutorForEnrollment = null;
    
    document.getElementById('selected-tutor-id-form').value = '';
    document.getElementById('tutor-name').value = '';
    document.getElementById('tutor-level').value = '';
    document.getElementById('tutor-languages').value = '';
    document.getElementById('tutor-experience').value = '';
    document.getElementById('tutor-hourly-rate').value = '';
    document.getElementById('tutor-total-hours').value = 1;
    document.getElementById('tutor-students').value = 1;
    document.getElementById('tutor-start-date').value = '';
    document.getElementById('tutor-start-time').value = '';
    document.getElementById('tutor-option-assessment').checked = false;
    
    updateTutorCostDisplay(0, []);
}

// ===== МОДАЛЬНОЕ ОКНО ПОИСКА РЕПЕТИТОРОВ =====

/**
 * Фильтрация репетиторов в модальном окне
 */
function filterTutorsInModal() {
    const language = document.getElementById('modal-tutor-language').value;
    const level = document.getElementById('modal-tutor-level').value;
    const experience = parseInt(document.getElementById('modal-tutor-experience').value) || 0;
    
    displayTutorsInModal(allTutors.filter(tutor => {
        const matchesLanguage = !language || 
            (tutor.languages_offered && tutor.languages_offered.includes(language));
        const matchesLevel = !level || tutor.language_level === level;
        const matchesExperience = !experience || (tutor.work_experience || 0) >= experience;
        
        return matchesLanguage && matchesLevel && matchesExperience;
    }));
}

/**
 * Отображение репетиторов в модальном окне
 */
function displayTutorsInModal(tutors) {
    const tableBody = document.getElementById('modal-tutors-table-body');
    if (!tableBody) return;
    
    if (tutors.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    <div class="alert alert-info mb-0">
                        Репетиторы по выбранным критериям не найдены
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    
    tutors.forEach(tutor => {
        // Переводим уровень на русский
        let levelText = tutor.language_level;
        if (tutor.language_level === 'Beginner') levelText = 'Начальный';
        if (tutor.language_level === 'Intermediate') levelText = 'Средний';
        if (tutor.language_level === 'Advanced') levelText = 'Продвинутый';
        
        html += `
            <tr data-tutor-id="${tutor.id}">
                <td>
                    <input class="form-check-input tutor-select-radio" 
                           type="radio" 
                           name="selectedTutor" 
                           value="${tutor.id}"
                           onchange="selectTutorForModal(${tutor.id})">
                </td>
                <td>
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(tutor.name)}&background=random&color=fff&size=40" 
                         alt="${tutor.name}" 
                         class="rounded-circle">
                </td>
                <td>${tutor.name}</td>
                <td>
                    ${tutor.languages_offered && Array.isArray(tutor.languages_offered) 
                        ? tutor.languages_offered.join(', ') 
                        : 'Не указано'}
                </td>
                <td>${levelText}</td>
                <td>${tutor.work_experience || 0} лет</td>
                <td>${formatNumber(tutor.price_per_hour || 0)} ₽/ч</td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
}

/**
 * Выбор репетитора в модальном окне
 */
function selectTutorForModal(tutorId) {
    const tutor = allTutors.find(t => t.id == tutorId);
    if (!tutor) return;
    
    // Снимаем выделение со всех строк
    document.querySelectorAll('#modal-tutors-table-body tr').forEach(row => {
        row.classList.remove('table-primary');
    });
    
    // Выделяем выбранную строку
    const selectedRow = document.querySelector(`#modal-tutors-table-body tr[data-tutor-id="${tutorId}"]`);
    if (selectedRow) {
        selectedRow.classList.add('table-primary');
    }
    
    // Отмечаем радио-кнопку
    const radio = document.querySelector(`.tutor-select-radio[value="${tutorId}"]`);
    if (radio) {
        radio.checked = true;
    }
    
    // Показываем информацию о выбранном репетиторе
    const infoDiv = document.getElementById('selected-tutor-info');
    const tutorName = document.getElementById('selected-tutor-name');
    const tutorDetails = document.getElementById('selected-tutor-details');
    const tutorIdInput = document.getElementById('selected-tutor-id');
    
    if (infoDiv && tutorName && tutorDetails && tutorIdInput) {
        tutorName.textContent = tutor.name;
        tutorDetails.textContent = `
            ${tutor.language_level} уровень, 
            ${tutor.work_experience || 0} лет опыта, 
            ${formatNumber(tutor.price_per_hour || 0)} ₽/час
        `;
        tutorIdInput.value = tutor.id;
        
        infoDiv.style.display = 'block';
    }
}

/**
 * Продолжение оформления с выбранным репетитором (из модального окна поиска)
 */
function proceedWithTutorEnrollment() {
    const tutorId = document.getElementById('selected-tutor-id').value;
    if (!tutorId) {
        showAlert('Выберите репетитора', 'warning');
        return;
    }
    
    const tutor = allTutors.find(t => t.id == tutorId);
    if (!tutor) {
        showAlert('Репетитор не найден', 'danger');
        return;
    }
    
    // Закрываем окно поиска
    const searchModal = bootstrap.Modal.getInstance(document.getElementById('requestTutorModal'));
    if (searchModal) searchModal.hide();
    
    // Открываем форму заявки
    openTutorEnrollmentModal(tutor);
}

// ===== ИНИЦИАЛИЗАЦИЯ =====

/**
 * Инициализация при загрузке страницы
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...');
    
    // Инициализация обработчиков событий
    initEventListeners();
    
    // Загрузка данных
    loadCourses();
    loadTutors();
});

// Экспортируем функции для использования в HTML
window.changeCoursePage = changeCoursePage;
window.selectTutorForModal = selectTutorForModal;
window.filterTutorsInModal = filterTutorsInModal;
window.proceedWithTutorEnrollment = proceedWithTutorEnrollment;
window.calculateTutorTotalCost = calculateTutorTotalCost;