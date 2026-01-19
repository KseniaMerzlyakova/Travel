export default class UIComponent {
    constructor(config = {}) {
        this.id = config.id || `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.title = config.title || 'Виджет';
        this.isMinimized = false;
        this.isClosed = false;
        this.element = null;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.dragStartPosition = { x: 0, y: 0 };
        this.position = config.position || { x: 0, y: 0 };
        this.zIndex = 1;
        
        // Создаем DOM элемент
        this.createElement();
        
        // Инициализируем перетаскивание
        this.initDragging();
        
        // Устанавливаем начальную позицию
        this.setPosition(this.position.x, this.position.y);
    }

    createElement() {
        // Основная обертка виджета
        this.element = document.createElement('div');
        this.element.className = 'widget';
        this.element.id = this.id;
        this.element.dataset.widgetId = this.id;
        
        // Заголовок виджета
        const header = document.createElement('div');
        header.className = 'widget-header';
        header.innerHTML = `
            <h3><i class="fas ${this.getIcon()}"></i> ${this.title}</h3>
            <div class="widget-controls">
                <button class="btn-minimize" title="Свернуть">
                    <i class="fas fa-chevron-down"></i>
                </button>
                <button class="btn-close" title="Закрыть">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // Контент виджета
        const content = document.createElement('div');
        content.className = 'widget-content';
        
        this.element.appendChild(header);
        this.element.appendChild(content);
        
        // Назначаем обработчики
        this.setupEventListeners();
    }

    getIcon() {
        // Должен быть переопределен в дочерних классах
        return 'fa-cube';
    }

    setupEventListeners() {
        const minimizeBtn = this.element.querySelector('.btn-minimize');
        const closeBtn = this.element.querySelector('.btn-close');
        
        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                this.toggleMinimize();
            });
        }
        
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();
                this.destroy();
            });
        }
        
        // Предотвращаем перетаскивание при клике на кнопки
        const buttons = this.element.querySelectorAll('button');
        buttons.forEach(btn => {
            btn.addEventListener('mousedown', (e) => {
                e.stopPropagation();
            });
        });
    }

    initDragging() {
        const header = this.element.querySelector('.widget-header');
        
        if (!header) return;
        
        header.addEventListener('mousedown', (e) => {
            // Не начинаем перетаскивание, если кликнули по кнопке
            if (e.target.closest('button')) return;
            
            this.startDragging(e);
        });
        
        // Добавляем обработчики для всего документа
        document.addEventListener('mousemove', (e) => this.drag(e));
        document.addEventListener('mouseup', () => this.stopDragging());
        
        // Отключаем стандартный drag & drop
        header.addEventListener('dragstart', (e) => e.preventDefault());
    }

    startDragging(e) {
        this.isDragging = true;
        
        // Сохраняем начальное смещение
        const rect = this.element.getBoundingClientRect();
        this.dragOffset = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
        
        // Сохраняем начальную позицию
        this.dragStartPosition = {
            x: parseFloat(this.element.style.left) || 0,
            y: parseFloat(this.element.style.top) || 0
        };
        
        // Добавляем класс для визуальной обратной связи
        this.element.classList.add('dragging');
        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
        
        // Поднимаем элемент выше других
        this.element.style.zIndex = '1000';
        
        e.preventDefault();
    }

    drag(e) {
        if (!this.isDragging) return;
        
        // Вычисляем новую позицию
        const dashboard = document.getElementById('dashboard');
        const dashboardRect = dashboard.getBoundingClientRect();
        
        let x = e.clientX - this.dragOffset.x - dashboardRect.left;
        let y = e.clientY - this.dragOffset.y - dashboardRect.top;
        
        // Ограничиваем перемещение в пределах dashboard
        const widgetRect = this.element.getBoundingClientRect();
        
        if (x < 0) x = 0;
        if (y < 0) y = 0;
        if (x + widgetRect.width > dashboardRect.width) {
            x = dashboardRect.width - widgetRect.width;
        }
        if (y + widgetRect.height > dashboardRect.height) {
            y = dashboardRect.height - widgetRect.height;
        }
        
        // Применяем позиционирование
        this.element.style.left = x + 'px';
        this.element.style.top = y + 'px';
        
        e.preventDefault();
    }

    stopDragging() {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        
        // Убираем визуальные эффекты
        this.element.classList.remove('dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        
        // Возвращаем нормальный z-index
        this.element.style.zIndex = '10';
        
        // Сохраняем новую позицию
        this.position = {
            x: parseFloat(this.element.style.left) || 0,
            y: parseFloat(this.element.style.top) || 0
        };
        
        // Отправляем событие о перемещении виджета
        this.dispatchWidgetEvent('widgetMoved', {
            widgetId: this.id,
            position: this.position
        });
    }

    setPosition(x, y) {
        this.position = { x, y };
        if (this.element) {
            this.element.style.left = x + 'px';
            this.element.style.top = y + 'px';
        }
    }

    toggleMinimize() {
        this.isMinimized = !this.isMinimized;
        const content = this.element.querySelector('.widget-content');
        const icon = this.element.querySelector('.btn-minimize i');
        const header = this.element.querySelector('.widget-header');
        
        if (this.isMinimized) {
            content.style.display = 'none';
            icon.className = 'fas fa-chevron-up';
            this.element.style.height = header.offsetHeight + 'px';
        } else {
            content.style.display = 'block';
            icon.className = 'fas fa-chevron-down';
            this.element.style.height = 'auto';
        }
        
        // Отправляем событие о изменении состояния
        this.dispatchWidgetEvent('widgetMinimized', {
            widgetId: this.id,
            isMinimized: this.isMinimized
        });
    }

    render() {
        return this.element;
    }

    updateContent() {
        // Должен быть переопределен в дочерних классах
        const content = this.element.querySelector('.widget-content');
        if (content) {
            content.innerHTML = '<p>Содержимое виджета</p>';
        }
    }

    destroy() {
        if (this.isClosed) return;
        
        console.log(`Уничтожение виджета: ${this.id}`);
        
        // Удаляем обработчики перетаскивания
        document.removeEventListener('mousemove', (e) => this.drag(e));
        document.removeEventListener('mouseup', () => this.stopDragging());
        
        // Отправляем событие о удалении виджета
        this.dispatchWidgetEvent('widgetDestroyed', {
            widgetId: this.id
        });
        
        // Удаляем элемент из DOM
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        
        this.isClosed = true;
        
        // Очищаем все ссылки
        this.element = null;
        this.dragOffset = null;
        this.dragStartPosition = null;
    }

    dispatchWidgetEvent(eventName, detail) {
        const event = new CustomEvent(eventName, {
            detail: detail,
            bubbles: true
        });
        
        // Отправляем событие на элементе виджета
        if (this.element) {
            this.element.dispatchEvent(event);
        }
        
        // Также отправляем событие на document
        document.dispatchEvent(event);
    }

    // Вспомогательные методы
    show() {
        if (this.element) {
            this.element.style.display = 'block';
        }
    }

    hide() {
        if (this.element) {
            this.element.style.display = 'none';
        }
    }

    setTitle(title) {
        this.title = title;
        const titleElement = this.element.querySelector('.widget-header h3');
        if (titleElement) {
            const icon = this.element.querySelector('.widget-header i');
            titleElement.innerHTML = `<i class="fas ${this.getIcon()}"></i> ${title}`;
        }
    }

    getContentElement() {
        return this.element.querySelector('.widget-content');
    }

    // Статические методы для управления всеми виджетами
    static getWidgetById(id) {
        return document.querySelector(`[data-widget-id="${id}"]`);
    }

    static getAllWidgets() {
        return document.querySelectorAll('[data-widget-id]');
    }
}