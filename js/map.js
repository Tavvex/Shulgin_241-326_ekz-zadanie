// js/map.js
// Логика Яндекс.Карт

console.log('Map JS loaded.');

// Данные учебных ресурсов (можно расширять)
const studyResources = [
    {
        id: 1,
        name: "Библиотека иностранной литературы",
        type: "library",
        address: "ул. Николоямская, 1, Москва",
        description: "Крупнейшая библиотека иностранной литературы в России. Обширная коллекция книг на 140 языках.",
        coordinates: [55.7470, 37.6425],
        hours: "Пн-Пт: 10:00-21:00, Сб-Вс: 10:00-20:00",
        phone: "+7 (495) 915-36-21",
        website: "https://www.libfl.ru",
        languages: ["Английский", "Немецкий", "Французский", "Испанский", "Китайский"]
    },
    {
        id: 2,
        name: "Language Cafe Moscow",
        type: "cafe",
        address: "ул. Пятницкая, 18, Москва",
        description: "Уютное кафе для языковой практики. Еженедельные разговорные клубы на разных языках.",
        coordinates: [55.7400, 37.6278],
        hours: "Ежедневно: 9:00-23:00",
        phone: "+7 (495) 123-45-67",
        website: "https://languagecafe.ru",
        languages: ["Английский", "Испанский", "Французский", "Итальянский"]
    },
    {
        id: 3,
        name: "Американский культурный центр",
        type: "cultural",
        address: "Новинский бульвар, 21, Москва",
        description: "Культурный центр с библиотекой, кинозалом и мероприятиями для изучения английского языка и американской культуры.",
        coordinates: [55.7558, 37.5833],
        hours: "Пн-Пт: 10:00-19:00, Сб: 11:00-17:00",
        phone: "+7 (495) 777-65-00",
        website: "https://amc.ru",
        languages: ["Английский"]
    },
    {
        id: 4,
        name: "Британский Совет",
        type: "school",
        address: "ул. Николоямская, 1, корп. 2, Москва",
        description: "Официальный центр британской культуры. Курсы английского, подготовка к IELTS, библиотека.",
        coordinates: [55.7465, 37.6410],
        hours: "Пн-Пт: 9:00-20:00, Сб: 10:00-18:00",
        phone: "+7 (495) 287-18-00",
        website: "https://www.britishcouncil.ru",
        languages: ["Английский"]
    },
    {
        id: 5,
        name: "Goethe-Institut Москва",
        type: "cultural",
        address: "Ленинский проспект, 95а, Москва",
        description: "Немецкий культурный центр. Курсы немецкого языка, библиотека, культурные мероприятия.",
        coordinates: [55.6833, 37.5667],
        hours: "Пн-Пт: 10:00-19:00",
        phone: "+7 (495) 936-24-57",
        website: "https://www.goethe.de/moskau",
        languages: ["Немецкий"]
    },
    {
        id: 6,
        name: "Institut Français de Russie",
        type: "cultural",
        address: "ул. Воронцово Поле, 16, Москва",
        description: "Французский культурный центр. Курсы французского, медиатека, кинопоказы.",
        coordinates: [55.7568, 37.6420],
        hours: "Пн-Пт: 10:00-19:00",
        phone: "+7 (495) 916-26-26",
        website: "https://www.institutfrancais.ru",
        languages: ["Французский"]
    },
    {
        id: 7,
        name: "Центр восточных культур",
        type: "cultural",
        address: "ул. Арбат, 35, Москва",
        description: "Центр изучения восточных языков и культур. Японский, китайский, корейский языки.",
        coordinates: [55.7500, 37.5833],
        hours: "Пн-Сб: 10:00-20:00",
        phone: "+7 (495) 123-45-68",
        website: "https://orientalcenter.ru",
        languages: ["Китайский", "Японский", "Корейский", "Арабский"]
    },
    {
        id: 8,
        name: "Разговорный клуб Polyglot",
        type: "language_club",
        address: "ул. Тверская, 18, Москва",
        description: "Еженедельные встречи для практики иностранных языков с носителями.",
        coordinates: [55.7600, 37.6100],
        hours: "Вт, Чт: 19:00-22:00",
        phone: "+7 (495) 222-33-44",
        website: "https://polyglotclub.ru",
        languages: ["Английский", "Испанский", "Французский", "Немецкий", "Итальянский"]
    },
    {
        id: 9,
        name: "Библиотека им. Н.А. Некрасова",
        type: "library",
        address: "ул. Бауманская, 58/25, стр. 14, Москва",
        description: "Современная библиотека с отделом иностранной литературы и языковыми курсами.",
        coordinates: [55.7720, 37.6800],
        hours: "Пн-Пт: 10:00-22:00, Сб-Вс: 10:00-20:00",
        phone: "+7 (495) 916-90-68",
        website: "https://nekrasovka.ru",
        languages: ["Английский", "Немецкий", "Французский"]
    },
    {
        id: 10,
        name: "Café Lingua",
        type: "cafe",
        address: "Кузнецкий Мост, 7, Москва",
        description: "Кофейня с языковыми вечерами. Бесплатные разговорные клубы каждую среду.",
        coordinates: [55.7610, 37.6230],
        hours: "Ежедневно: 8:00-23:00",
        phone: "+7 (495) 333-44-55",
        website: "https://cafelingua.ru",
        languages: ["Английский", "Испанский", "Французский"]
    }
];

// Цвета для разных типов ресурсов
const typeColors = {
    library: '#4CAF50',      // Зеленый
    language_club: '#2196F3', // Синий
    cafe: '#FF9800',         // Оранжевый
    school: '#9C27B0',       // Фиолетовый
    cultural: '#F44336'      // Красный
};

// Иконки для разных типов ресурсов
const typeIcons = {
    library: 'islands#greenDotIcon',
    language_club: 'islands#blueDotIcon',
    cafe: 'islands#orangeDotIcon',
    school: 'islands#violetDotIcon',
    cultural: 'islands#redDotIcon'
};

// Глобальные переменные
let map = null;
let placemarks = [];
let filteredResources = [...studyResources];

// Инициализация карты при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing map...');
    
    // Проверяем, есть ли секция карты на странице
    if (document.getElementById('map-section')) {
        initMap();
        initMapControls();
    }
});

/**
 * Инициализация Яндекс.Карт
 */
function initMap() {
    // Проверяем, загружена ли API Яндекс.Карт
    if (typeof ymaps === 'undefined') {
        console.error('Yandex Maps API not loaded');
        document.getElementById('map').innerHTML = `
            <div class="alert alert-danger m-3">
                <h5>Ошибка загрузки карты</h5>
                <p>Не удалось загрузить Яндекс.Карты. Проверьте подключение к интернету.</p>
            </div>
        `;
        return;
    }
    
    // Инициализируем карту
    ymaps.ready(function() {
        console.log('Yandex Maps API ready');
        
        // Создаем карту с центром в Москве
        map = new ymaps.Map('map', {
            center: [55.751244, 37.618423], // Москва
            zoom: 11,
            controls: ['zoomControl', 'fullscreenControl', 'typeSelector']
        });
        
        // Добавляем метки
        addPlacemarks();
        
        // Добавляем поисковую строку
        const searchControl = new ymaps.control.SearchControl({
            options: {
                provider: 'yandex#search',
                noPlacemark: true
            }
        });
        
        map.controls.add(searchControl);
        
        // Обработчик результатов поиска
        searchControl.events.add('resultselect', function(e) {
            const index = e.get('index');
            searchControl.getResult(index).then(function(res) {
                map.setCenter(res.geometry.getCoordinates());
            });
        });
        
        console.log('Map initialized with', filteredResources.length, 'placemarks');
    });
}

/**
 * Добавление меток на карту
 */
function addPlacemarks() {
    if (!map) return;
    
    // Очищаем старые метки
    removePlacemarks();
    
    // Добавляем новые метки
    filteredResources.forEach(resource => {
        const placemark = createPlacemark(resource);
        placemarks.push(placemark);
        map.geoObjects.add(placemark);
    });
    
    // Если есть метки, подстраиваем карту
    if (filteredResources.length > 0) {
        const bounds = map.geoObjects.getBounds();
        if (bounds) {
            map.setBounds(bounds, {
                checkZoomRange: true,
                zoomMargin: 50
            });
        }
    }
}

/**
 * Создание метки для ресурса
 */
function createPlacemark(resource) {
    // Создаем контент для балуна
    const balloonContent = `
        <div class="map-balloon">
            <h5 class="mb-2">${resource.name}</h5>
            <p class="mb-1"><strong>Тип:</strong> ${getResourceTypeName(resource.type)}</p>
            <p class="mb-1"><strong>Адрес:</strong> ${resource.address}</p>
            <p class="mb-1"><strong>Часы работы:</strong> ${resource.hours}</p>
            <p class="mb-1"><strong>Телефон:</strong> ${resource.phone}</p>
            <p class="mb-2"><strong>Языки:</strong> ${resource.languages.join(', ')}</p>
            <p class="mb-2">${resource.description}</p>
            ${resource.website ? `<a href="${resource.website}" target="_blank" class="btn btn-sm btn-primary">Сайт</a>` : ''}
        </div>
    `;
    
    // Создаем метку
    const placemark = new ymaps.Placemark(
        resource.coordinates,
        {
            balloonContent: balloonContent,
            hintContent: resource.name,
            iconCaption: resource.name
        },
        {
            preset: typeIcons[resource.type] || 'islands#blueDotIcon',
            balloonCloseButton: true,
            hideIconOnBalloonOpen: false
        }
    );
    
    return placemark;
}

/**
 * Удаление всех меток с карты
 */
function removePlacemarks() {
    if (!map) return;
    
    placemarks.forEach(placemark => {
        map.geoObjects.remove(placemark);
    });
    
    placemarks = [];
}

/**
 * Инициализация элементов управления картой
 */
function initMapControls() {
    // Кнопка поиска
    const searchButton = document.getElementById('map-search-button');
    const searchInput = document.getElementById('map-search-input');
    
    if (searchButton && searchInput) {
        searchButton.addEventListener('click', function() {
            performMapSearch(searchInput.value);
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performMapSearch(searchInput.value);
            }
        });
    }
    
    // Фильтр по типу
    const typeFilter = document.getElementById('map-filter-type');
    if (typeFilter) {
        typeFilter.addEventListener('change', function() {
            filterResourcesByType(this.value);
        });
    }
}

/**
 * Поиск на карте
 */
function performMapSearch(query) {
    if (!query.trim()) return;
    
    console.log('Searching for:', query);
    
    // Фильтруем ресурсы по запросу
    filteredResources = studyResources.filter(resource => {
        const searchText = query.toLowerCase();
        return (
            resource.name.toLowerCase().includes(searchText) ||
            resource.description.toLowerCase().includes(searchText) ||
            resource.address.toLowerCase().includes(searchText) ||
            resource.languages.some(lang => lang.toLowerCase().includes(searchText))
        );
    });
    
    // Обновляем метки
    addPlacemarks();
    
    // Показываем сообщение о результате поиска
    if (filteredResources.length === 0) {
        showAlert(`По запросу "${query}" ничего не найдено`, 'warning');
    } else {
        showAlert(`Найдено ${filteredResources.length} ресурсов`, 'success');
    }
}

/**
 * Фильтрация ресурсов по типу
 */
function filterResourcesByType(type) {
    if (!type) {
        filteredResources = [...studyResources];
    } else {
        filteredResources = studyResources.filter(resource => resource.type === type);
    }
    
    // Обновляем метки
    addPlacemarks();
    
    // Показываем сообщение
    if (type && filteredResources.length > 0) {
        showAlert(`Показано ${filteredResources.length} ${getResourceTypeName(type)}`, 'info');
    }
}

/**
 * Получение читаемого названия типа ресурса
 */
function getResourceTypeName(type) {
    const names = {
        library: 'Библиотека',
        language_club: 'Языковой клуб',
        cafe: 'Языковое кафе',
        school: 'Языковая школа',
        cultural: 'Культурный центр'
    };
    
    return names[type] || type;
}

/**
 * Сброс фильтров и поиска
 */
function resetMapFilters() {
    filteredResources = [...studyResources];
    addPlacemarks();
    
    const searchInput = document.getElementById('map-search-input');
    const typeFilter = document.getElementById('map-filter-type');
    
    if (searchInput) searchInput.value = '';
    if (typeFilter) typeFilter.value = '';
    
    showAlert('Фильтры сброшены', 'info');
}

// Экспортируем функции для использования в HTML
window.resetMapFilters = resetMapFilters;