import LocationWidget from './LocationWidget.js';
import WeatherWidget from './WeatherWidget.js';
import TravelTodoWidget from './TravelTodoWidget.js';
import NewsWidget from './NewsWidget.js';

export default class Dashboard {
    constructor(containerId = 'dashboard') {
        this.container = document.getElementById(containerId);
        this.widgets = [];
        this.widgetTypes = {
            'location': LocationWidget,
            'weather': WeatherWidget,
            'travelTodo': TravelTodoWidget,
            'news': NewsWidget
        };
        
        this.emptyState = document.getElementById('emptyState');
        
        // Восстанавливаем виджеты из localStorage
        this.restoreWidgets();
        
        // Слушаем события удаления виджетов
        document.addEventListener('widgetDestroyed', (e) => {
            this.removeWidget(e.detail.widgetId);
        });
    }

    addWidget(widgetType, config = {}) {
        if (!this.widgetTypes[widgetType]) {
            console.error(`Неизвестный тип виджета: ${widgetType}`);
            return null;
        }
        
        // Скрываем сообщение о пустой панели
        if (this.emptyState) {
            this.emptyState.style.display = 'none';
        }
        
        // Создаем виджет
        const WidgetClass = this.widgetTypes[widgetType];
        const widget = new WidgetClass({
            ...config,
            id: `widget-${widgetType}-${Date.now()}`
        });
        
        // Добавляем в массив и DOM
        this.widgets.push(widget);
        this.container.appendChild(widget.render());
        
        // Сохраняем в localStorage
        this.saveWidgets();
        
        return widget;
    }

    removeWidget(widgetId) {
        // Находим виджет
        const widgetIndex = this.widgets.findIndex(w => w.id === widgetId);
        
        if (widgetIndex !== -1) {
            // Удаляем из массива
            this.widgets.splice(widgetIndex, 1);
            
            // Сохраняем изменения
            this.saveWidgets();
            
            // Показываем сообщение о пустой панели, если виджетов нет
            if (this.widgets.length === 0 && this.emptyState) {
                this.emptyState.style.display = 'flex';
            }
        }
    }

    saveWidgets() {
        const widgetData = this.widgets.map(widget => ({
            type: this.getWidgetType(widget),
            id: widget.id,
            title: widget.title,
            position: widget.position,
            config: this.getWidgetConfig(widget)
        }));
        
        localStorage.setItem('travelDashboardWidgets', JSON.stringify(widgetData));
    }

    restoreWidgets() {
        const savedWidgets = localStorage.getItem('travelDashboardWidgets');
        
        if (savedWidgets) {
            try {
                const widgetsData = JSON.parse(savedWidgets);
                
                widgetsData.forEach(widgetData => {
                    this.addWidget(widgetData.type, {
                        ...widgetData.config,
                        id: widgetData.id,
                        title: widgetData.title,
                        position: widgetData.position
                    });
                });
                
                if (widgetsData.length > 0 && this.emptyState) {
                    this.emptyState.style.display = 'none';
                }
            } catch (error) {
                console.error('Ошибка восстановления виджетов:', error);
            }
        }
    }

    getWidgetType(widget) {
        if (widget instanceof LocationWidget) return 'location';
        if (widget instanceof WeatherWidget) return 'weather';
        if (widget instanceof TravelTodoWidget) return 'travelTodo';
        if (widget instanceof NewsWidget) return 'news';
        return null;
    }

    getWidgetConfig(widget) {
        // Возвращаем конфигурацию виджета для сохранения
        if (widget instanceof TravelTodoWidget) {
            return { tasks: widget.tasks };
        }
        return {};
    }

    clearAll() {
        // Удаляем все виджеты
        this.widgets.forEach(widget => {
            if (widget.element && widget.element.parentNode) {
                widget.element.parentNode.removeChild(widget.element);
            }
        });
        
        this.widgets = [];
        localStorage.removeItem('travelDashboardWidgets');
        
        if (this.emptyState) {
            this.emptyState.style.display = 'flex';
        }
    }
}