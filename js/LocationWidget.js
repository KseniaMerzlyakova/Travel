import UIComponent from './UIComponent.js';

export default class LocationWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Карта и местоположение',
            id: config.id,
            position: config.position
        });
        
        this.map = null;
        this.currentLocation = config.initialLocation || null;
        this.geocoder = null;
        this.yandexApiKey = config.apiKey || '80c480ad-5491-4cfc-b772-e4cec54e2f1b';
        
        // Инициализируем карту после создания DOM
        setTimeout(() => this.initMap(), 100);
    }

    getIcon() {
        return 'fa-map-marked-alt';
    }

    initMap() {
        if (!window.ymaps) {
            console.error('Yandex Maps API не загружена');
            return;
        }

        ymaps.ready(() => {
            const content = this.element.querySelector('.widget-content');
            
            if (!this.currentLocation) {
                this.getCurrentLocation()
                    .then(location => {
                        this.currentLocation = location;
                        this.renderMap(content);
                        this.updateGlobalLocation();
                    })
                    .catch(error => {
                        console.error('Ошибка получения местоположения:', error);
                        content.innerHTML = `
                            <div class="widget-message error">
                                <i class="fas fa-exclamation-triangle"></i>
                                <p>Не удалось определить местоположение. Используется Москва по умолчанию.</p>
                            </div>
                        `;
                        this.currentLocation = { lat: 55.7558, lon: 37.6173, city: 'Москва' };
                        this.renderMap(content);
                    });
            } else {
                this.renderMap(content);
            }
        });
    }

    renderMap(container) {
        container.innerHTML = `
            <div class="location-controls">
                <div class="search-box">
                    <input type="text" id="searchInput-${this.id}" 
                           placeholder="Поиск города или адреса..." 
                           value="${this.currentLocation.city || ''}">
                    <button class="btn-search" id="searchBtn-${this.id}">
                        <i class="fas fa-search"></i>
                    </button>
                </div>
                <div class="location-info">
                    <p><i class="fas fa-map-marker-alt"></i> 
                    <span id="locationText-${this.id}">${this.currentLocation.city || 'Местоположение'}</span></p>
                    <button class="btn-geolocate" id="geolocateBtn-${this.id}">
                        <i class="fas fa-location-arrow"></i> Мое местоположение
                    </button>
                </div>
            </div>
            <div class="map-container">
                <div id="map-${this.id}" style="width: 100%; height: 300px;"></div>
            </div>
        `;

        // Создаем карту
        this.map = new ymaps.Map(`map-${this.id}`, {
            center: [this.currentLocation.lat, this.currentLocation.lon],
            zoom: 12
        });

        // Добавляем метку
        const placemark = new ymaps.Placemark(
            [this.currentLocation.lat, this.currentLocation.lon],
            { balloonContent: this.currentLocation.city }
        );
        this.map.geoObjects.add(placemark);

        // Инициализируем геокодер
        this.geocoder = ymaps.geocode;

        // Назначаем обработчики
        this.setupMapEvents();
    }

    setupMapEvents() {
        const searchInput = document.getElementById(`searchInput-${this.id}`);
        const searchBtn = document.getElementById(`searchBtn-${this.id}`);
        const geolocateBtn = document.getElementById(`geolocateBtn-${this.id}`);
        const locationText = document.getElementById(`locationText-${this.id}`);

        searchBtn.addEventListener('click', () => this.searchLocation(searchInput.value));
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchLocation(searchInput.value);
        });

        geolocateBtn.addEventListener('click', () => {
            this.getCurrentLocation()
                .then(location => {
                    this.currentLocation = location;
                    this.updateMap(location);
                    this.updateGlobalLocation();
                });
        });
    }

    async searchLocation(query) {
        if (!query.trim()) return;

        try {
            const result = await this.geocoder(query);
            const firstGeoObject = result.geoObjects.get(0);
            
            if (firstGeoObject) {
                const coords = firstGeoObject.geometry.getCoordinates();
                const city = firstGeoObject.getLocalities().length > 0 
                    ? firstGeoObject.getLocalities()[0] 
                    : firstGeoObject.getAddressLine();
                
                this.currentLocation = { lat: coords[0], lon: coords[1], city };
                this.updateMap(this.currentLocation);
                this.updateGlobalLocation();
            }
        } catch (error) {
            console.error('Ошибка поиска:', error);
        }
    }

    updateMap(location) {
        if (this.map) {
            this.map.setCenter([location.lat, location.lon]);
            
            // Обновляем метку
            this.map.geoObjects.removeAll();
            const placemark = new ymaps.Placemark(
                [location.lat, location.lon],
                { balloonContent: location.city }
            );
            this.map.geoObjects.add(placemark);
            
            // Обновляем текст
            const locationText = document.getElementById(`locationText-${this.id}`);
            if (locationText) {
                locationText.textContent = location.city;
            }
        }
    }

    getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation не поддерживается'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    try {
                        const lat = position.coords.latitude;
                        const lon = position.coords.longitude;
                        
                        // Используем обратное геокодирование для получения города
                        const result = await this.reverseGeocode(lat, lon);
                        const city = result || 'Ваше местоположение';
                        
                        resolve({ lat, lon, city });
                    } catch (error) {
                        reject(error);
                    }
                },
                (error) => {
                    reject(error);
                }
            );
        });
    }

    async reverseGeocode(lat, lon) {
        if (!window.ymaps) return null;
        
        try {
            const result = await ymaps.geocode([lat, lon]);
            const firstGeoObject = result.geoObjects.get(0);
            
            return firstGeoObject.getLocalities().length > 0 
                ? firstGeoObject.getLocalities()[0] 
                : firstGeoObject.getAddressLine();
        } catch (error) {
            console.error('Ошибка обратного геокодирования:', error);
            return null;
        }
    }

    updateGlobalLocation() {
        // Обновляем глобальную информацию о местоположении
        const locationInfo = document.getElementById('currentLocation');
        if (locationInfo && this.currentLocation) {
            locationInfo.innerHTML = `
                <i class="fas fa-map-marker-alt"></i>
                <span>Текущая локация: ${this.currentLocation.city}</span>
            `;
            
            // Отправляем событие о изменении местоположения
            const event = new CustomEvent('locationChanged', {
                detail: { location: this.currentLocation }
            });
            document.dispatchEvent(event);
        }
    }

    updateContent() {
        this.updateMap(this.currentLocation);
    }
}