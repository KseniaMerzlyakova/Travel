import UIComponent from './UIComponent.js';

export default class TravelTodoWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Список дел для поездки',
            id: config.id,
            position: config.position
        });
        
        this.tasks = config.tasks || this.getDefaultTasks();
        this.categories = ['Все', 'Транспорт', 'Проживание', 'Документы', 'Вещи', 'Разное'];
        this.currentFilter = 'Все';
        
        this.updateContent();
        
        // Добавляем обработчики событий
        setTimeout(() => this.bindEvents(), 100);
    }

    getDefaultTasks() {
        return [
            { id: 1, text: 'Купить билеты', completed: false, category: 'Транспорт' },
            { id: 2, text: 'Забронировать отель', completed: false, category: 'Проживание' },
            { id: 3, text: 'Оформить страховку', completed: true, category: 'Документы' },
            { id: 4, text: 'Собрать аптечку', completed: false, category: 'Вещи' },
            { id: 5, text: 'Обменять валюту', completed: false, category: 'Документы' },
            { id: 6, text: 'Скачать карты офлайн', completed: false, category: 'Разное' }
        ];
    }

    getIcon() {
        return 'fa-tasks';
    }

    updateContent() {
        const content = this.element.querySelector('.widget-content');
        
        content.innerHTML = `
            <div class="todo-container">
                <div class="todo-controls">
                    <div class="input-group">
                        <input type="text" id="taskInput-${this.id}" 
                               placeholder="Добавить новую задачу..."
                               class="task-input">
                        <button class="btn-add" id="addTaskBtn-${this.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    
                    <div class="category-filter" id="filter-${this.id}">
                        <!-- Фильтры будут добавлены через JS -->
                    </div>
                    
                    <div class="todo-stats">
                        <span>Всего: <strong>${this.tasks.length}</strong></span>
                        <span>Выполнено: <strong>${this.getCompletedCount()}</strong></span>
                        <span>Осталось: <strong>${this.getPendingCount()}</strong></span>
                    </div>
                </div>
                
                <div class="tasks-list" id="tasksList-${this.id}">
                    <!-- Задачи будут добавлены через JS -->
                </div>
            </div>
        `;
        
        this.renderFilters();
        this.renderTasks();
    }

    getCompletedCount() {
        return this.tasks.filter(t => t.completed).length;
    }

    getPendingCount() {
        return this.tasks.filter(t => !t.completed).length;
    }

    renderFilters() {
        const filterContainer = document.getElementById(`filter-${this.id}`);
        if (!filterContainer) return;
        
        filterContainer.innerHTML = this.categories.map(category => `
            <button class="filter-btn ${this.currentFilter === category ? 'active' : ''}" 
                    data-category="${category}"
                    id="filter-${category}-${this.id}">
                ${category}
            </button>
        `).join('');
    }

    renderTasks() {
        const tasksList = document.getElementById(`tasksList-${this.id}`);
        if (!tasksList) return;
        
        const filteredTasks = this.currentFilter === 'Все' 
            ? this.tasks 
            : this.tasks.filter(task => task.category === this.currentFilter);
        
        if (filteredTasks.length === 0) {
            tasksList.innerHTML = `
                <div class="empty-tasks">
                    <i class="fas fa-check-circle"></i>
                    <p>Нет задач в этой категории</p>
                </div>
            `;
            return;
        }
        
        tasksList.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" 
                 data-id="${task.id}" 
                 id="task-item-${task.id}-${this.id}">
                <div class="task-checkbox">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} 
                           id="checkbox-${task.id}-${this.id}"
                           class="task-checkbox-input">
                    <label for="checkbox-${task.id}-${this.id}" class="checkbox-custom"></label>
                </div>
                <div class="task-content">
                    <div class="task-text">${task.text}</div>
                    <div class="task-category">${task.category}</div>
                </div>
                <div class="task-actions">
                    <button class="btn-delete" title="Удалить" data-task-id="${task.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    bindEvents() {
        // Добавление задачи
        const addBtn = document.getElementById(`addTaskBtn-${this.id}`);
        const taskInput = document.getElementById(`taskInput-${this.id}`);
        
        if (addBtn && taskInput) {
            addBtn.addEventListener('click', () => this.addTask());
            taskInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.addTask();
            });
        }
        
        // Фильтры
        this.categories.forEach(category => {
            const filterBtn = document.getElementById(`filter-${category}-${this.id}`);
            if (filterBtn) {
                filterBtn.addEventListener('click', () => {
                    this.currentFilter = category;
                    this.updateContent();
                    setTimeout(() => this.bindEvents(), 100);
                });
            }
        });
        
        // Делегирование событий для чекбоксов и кнопок удаления
        const tasksList = document.getElementById(`tasksList-${this.id}`);
        if (tasksList) {
            tasksList.addEventListener('change', (e) => {
                if (e.target.classList.contains('task-checkbox-input')) {
                    const taskItem = e.target.closest('.task-item');
                    if (taskItem) {
                        const taskId = parseInt(taskItem.dataset.id);
                        this.toggleTask(taskId);
                    }
                }
            });
            
            tasksList.addEventListener('click', (e) => {
                if (e.target.closest('.btn-delete')) {
                    const btn = e.target.closest('.btn-delete');
                    const taskId = parseInt(btn.dataset.taskId);
                    if (taskId) {
                        this.deleteTask(taskId);
                    }
                }
            });
        }
    }

    addTask() {
        const taskInput = document.getElementById(`taskInput-${this.id}`);
        if (!taskInput) return;
        
        const text = taskInput.value.trim();
        if (!text) return;
        
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            category: 'Разное'
        };
        
        this.tasks.unshift(newTask);
        taskInput.value = '';
        this.updateContent();
        
        // Перепривязываем события
        setTimeout(() => this.bindEvents(), 100);
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.updateContent();
            
            // Перепривязываем события
            setTimeout(() => this.bindEvents(), 100);
        }
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.updateContent();
        
        // Перепривязываем события
        setTimeout(() => this.bindEvents(), 100);
    }
}