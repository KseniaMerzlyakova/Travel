import UIComponent from './UIComponent.js';

export default class WeatherWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Погода',
            id: config.id,
            position: config.position
        });
        
        this.apiKey = 'eab6fd208a3149b08600d68292de85d7'; // News API ключ (используем для демо)
        this.currentLocation = config.location || { city: 'Москва', lat: 55.7558, lon: 37.6173 };
        this.weatherData = null;
        
        // Слушаем изменения местоположения
        document.addEventListener('locationChanged', (e) => {
            this.currentLocation = e.detail.location;
            this.fetchWeatherData();
        });
        
        // Загружаем данные о погоде
        this.fetchWeatherData();
    }

    getIcon() {
        return 'fa-cloud-sun';
    }

    async fetchWeatherData() {
        try {
            // Для демо используем OpenWeatherMap API (нужен свой ключ)
            // Здесь используем mock данные, так как требуется News API ключ
            // В реальном приложении: const apiKey = 'ваш_openweathermap_ключ';
            
            // Mock данные о погоде
            this.weatherData = {
                temperature: Math.round(Math.random() * 30 - 5), // От -5 до +25
                description: ['Солнечно', 'Облачно', 'Дождь', 'Снег'][Math.floor(Math.random() * 4)],
                humidity: Math.round(Math.random() * 50 + 50),
                windSpeed: Math.round(Math.random() * 20),
                icon: '☀️'
            };
            
            this.updateContent();
        } catch (error) {
            console.error('Ошибка получения погоды:', error);
            this.weatherData = null;
            this.updateContent();
        }
    }

    updateContent() {
        const content = this.element.querySelector('.widget-content');
        
        if (!this.weatherData) {
            content.innerHTML = `
                <div class="widget-message error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Не удалось загрузить данные о погоде</p>
                </div>
            `;
            return;
        }
        
        content.innerHTML = `
            <div class="weather-info">
                <div class="weather-header">
                    <h4><i class="fas fa-map-marker-alt"></i> ${this.currentLocation.city}</h4>
                    <button class="btn-refresh" id="refreshWeather-${this.id}">
                        <i class="fas fa-sync-alt"></i>
                    </button>
                </div>
                
                <div class="weather-main">
                    <div class="temperature">
                        <span class="temp-value">${this.weatherData.temperature}°C</span>
                        <span class="temp-desc">${this.weatherData.description}</span>
                    </div>
                    <div class="weather-icon">
                        ${this.getWeatherIcon(this.weatherData.description)}
                    </div>
                </div>
                
                <div class="weather-details">
                    <div class="detail">
                        <i class="fas fa-tint"></i>
                        <span>Влажность</span>
                        <strong>${this.weatherData.humidity}%</strong>
                    </div>
                    <div class="detail">
                        <i class="fas fa-wind"></i>
                        <span>Ветер</span>
                        <strong>${this.weatherData.windSpeed} м/с</strong>
                    </div>
                    <div class="detail">
                        <i class="fas fa-thermometer-half"></i>
                        <span>Ощущается</span>
                        <strong>${this.weatherData.temperature + 2}°C</strong>
                    </div>
                </div>
                
                <div class="weather-forecast">
                    <h5><i class="fas fa-calendar-alt"></i> Прогноз на 3 дня</h5>
                    <div class="forecast-days" id="forecast-${this.id}">
                        <!-- Прогноз будет добавлен через JS -->
                    </div>
                </div>
            </div>
        `;
        
        // Добавляем прогноз
        this.renderForecast();
        
        // Назначаем обработчик обновления
        const refreshBtn = document.getElementById(`refreshWeather-${this.id}`);
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.fetchWeatherData());
        }
    }

    getWeatherIcon(description) {
        const icons = {
            'Солнечно': '<i class="fas fa-sun"></i>',
            'Облачно': '<i class="fas fa-cloud"></i>',
            'Дождь': '<i class="fas fa-cloud-rain"></i>',
            'Снег': '<i class="fas fa-snowflake"></i>'
        };
        return icons[description] || '<i class="fas fa-cloud"></i>';
    }

    renderForecast() {
        const forecastContainer = document.getElementById(`forecast-${this.id}`);
        if (!forecastContainer) return;
        
        const days = ['Сегодня', 'Завтра', 'Послезавтра'];
        let forecastHTML = '';
        
        days.forEach((day, index) => {
            const temp = Math.round(Math.random() * 30 - 5);
            const conditions = ['Солнечно', 'Облачно', 'Дождь', 'Снег'];
            const condition = conditions[Math.floor(Math.random() * conditions.length)];
            
            forecastHTML += `
                <div class="forecast-day">
                    <div class="day-name">${day}</div>
                    <div class="day-icon">${this.getWeatherIcon(condition)}</div>
                    <div class="day-temp">${temp}°C</div>
                    <div class="day-condition">${condition}</div>
                </div>
            `;
        });
        
        forecastContainer.innerHTML = forecastHTML;
    }
}