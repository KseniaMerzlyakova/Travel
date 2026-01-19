import Dashboard from './js/Dashboard.js';
import LocationWidget from './js/LocationWidget.js';
import WeatherWidget from './js/WeatherWidget.js';
import TravelTodoWidget from './js/TravelTodoWidget.js';
import NewsWidget from './js/NewsWidget.js';

// Инициализация приложения
class TravelDashboardApp {
    constructor() {
        this.dashboard = new Dashboard();
        this.initializeEventListeners();
        this.initializeDefaultWidgets();
    }

    initializeEventListeners() {
        // Кнопки добавления виджетов
        const widgetButtons = document.querySelectorAll('.widget-btn');
        
        widgetButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const widgetType = e.currentTarget.dataset.type;
                this.addWidget(widgetType);
            });
        });
        
        // Кнопка очистки (добавим в интерфейс)
        this.addClearButton();
    }

    addWidget(widgetType) {
        let config = {};
        
        // Передаем текущую локацию в виджеты погоды и новостей
        if (widgetType === 'weather' || widgetType === 'news') {
            const locationInfo = document.getElementById('currentLocation');
            const locationText = locationInfo ? locationInfo.textContent : 'Москва';
            
            config = {
                location: { 
                    city: locationText.includes(':') 
                        ? locationText.split(':')[1].trim() 
                        : 'Москва',
                    lat: 55.7558,
                    lon: 37.6173
                }
            };
        }
        
        this.dashboard.addWidget(widgetType, config);
    }

    initializeDefaultWidgets() {
        // Автоматически добавляем карту при загрузке
        setTimeout(() => {
            if (this.dashboard.widgets.length === 0) {
                this.addWidget('location');
            }
        }, 1000);
    }

    addClearButton() {
        const sidebar = document.querySelector('.sidebar');
        const clearBtn = document.createElement('button');
        clearBtn.className = 'widget-btn clear-btn';
        clearBtn.innerHTML = '<i class="fas fa-trash-alt"></i> Очистить панель';
        clearBtn.addEventListener('click', () => {
            if (confirm('Вы уверены, что хотите удалить все виджеты?')) {
                this.dashboard.clearAll();
            }
        });
        
        sidebar.querySelector('.widget-buttons').appendChild(clearBtn);
    }
}

// Запуск приложения
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TravelDashboardApp();
    console.log('Travel Dashboard загружен!');
});

// Экспортируем классы для возможного использования в консоли
export { Dashboard, LocationWidget, WeatherWidget, TravelTodoWidget, NewsWidget };