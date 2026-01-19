import UIComponent from './UIComponent.js';

export default class NewsWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Новости путешествий',
            id: config.id,
            position: config.position
        });
        
        this.apiKey = 'eab6fd208a3149b08600d68292de85d7';
        this.currentLocation = config.location || { city: 'Москва' };
        this.newsData = [];
        this.currentCategory = 'travel';
        
        // Слушаем изменения местоположения
        document.addEventListener('locationChanged', (e) => {
            this.currentLocation = e.detail.location;
            this.fetchNews();
        });
        
        // Загружаем новости
        this.fetchNews();
    }

    getIcon() {
        return 'fa-newspaper';
    }

    async fetchNews() {
        try {
            // News API (используем категорию путешествий)
            const url = `https://newsapi.org/v2/everything?q=путешествия ${this.currentLocation.city}&language=ru&apiKey=${this.apiKey}`;
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.status === 'ok') {
                this.newsData = data.articles.slice(0, 5); // Берем 5 новостей
            } else {
                // Fallback: mock данные
                this.newsData = this.getMockNews();
            }
        } catch (error) {
            console.error('Ошибка загрузки новостей:', error);
            this.newsData = this.getMockNews();
        }
        
        this.updateContent();
    }

    getMockNews() {
        const cities = ['Москва', 'Санкт-Петербург', 'Сочи', 'Калининград', 'Казань'];
        const currentCity = this.currentLocation.city || 'Москва';
        
        return [
            {
                title: `Новые туристические маршруты в ${currentCity}`,
                description: 'Власти представили новые экскурсионные программы для туристов.',
                url: '#',
                urlToImage: 'https://via.placeholder.com/300x150/4CAF50/FFFFFF?text=Туризм',
                publishedAt: new Date().toISOString()
            },
            {
                title: 'Изменение правил въезда в страны ЕС',
                description: 'С нового года изменились требования к визам и страховкам.',
                url: '#',
                urlToImage: 'https://via.placeholder.com/300x150/2196F3/FFFFFF?text=Визы',
                publishedAt: new Date(Date.now() - 86400000).toISOString()
            },
            {
                title: 'Лучшие отели для путешествий в 2024',
                description: 'Рейтинг отелей по версии международных турагентств.',
                url: '#',
                urlToImage: 'https://via.placeholder.com/300x150/FF9800/FFFFFF?text=Отели',
                publishedAt: new Date(Date.now() - 172800000).toISOString()
            }
        ];
    }

    updateContent() {
        const content = this.element.querySelector('.widget-content');
        
        content.innerHTML = `
            <div class="news-container">
                <div class="news-header">
                    <div class="news-location">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>Новости для: ${this.currentLocation.city}</span>
                    </div>
                    <button class="btn-refresh" id="refreshNews-${this.id}">
                        <i class="fas fa-sync-alt"></i> Обновить
                    </button>
                </div>
                
                <div class="news-categories" id="newsCategories-${this.id}">
                    <button class="category-btn active" data-category="travel">Путешествия</button>
                    <button class="category-btn" data-category="tourism">Туризм</button>
                    <button class="category-btn" data-category="hotels">Отели</button>
                    <button class="category-btn" data-category="visa">Визы</button>
                </div>
                
                <div class="news-list" id="newsList-${this.id}">
                    <!-- Новости будут добавлены через JS -->
                </div>
            </div>
        `;
        
        this.renderNews();
        this.setupEventListeners();
    }

    renderNews() {
        const newsList = document.getElementById(`newsList-${this.id}`);
        if (!newsList) return;
        
        if (this.newsData.length === 0) {
            newsList.innerHTML = `
                <div class="empty-news">
                    <i class="fas fa-newspaper"></i>
                    <p>Новости не найдены</p>
                </div>
            `;
            return;
        }
        
        newsList.innerHTML = this.newsData.map((article, index) => `
            <div class="news-item">
                <div class="news-image">
                    <img src="${article.urlToImage || 'https://via.placeholder.com/300x150/ECEFF1/607D8B?text=Новость'}" 
                         alt="${article.title}">
                </div>
                <div class="news-content">
                    <h4>${article.title}</h4>
                    <p>${article.description || 'Описание отсутствует'}</p>
                    <div class="news-footer">
                        <span class="news-date">
                            ${new Date(article.publishedAt).toLocaleDateString('ru-RU')}
                        </span>
                        <a href="${article.url}" target="_blank" class="news-link">
                            Читать далее <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    setupEventListeners() {
        // Обновление новостей
        const refreshBtn = document.getElementById(`refreshNews-${this.id}`);
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.fetchNews());
        }
        
        // Смена категории
        const categoryBtns = document.querySelectorAll(`#newsCategories-${this.id} .category-btn`);
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                categoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentCategory = btn.dataset.category;
                this.fetchNews();
            });
        });
    }
}