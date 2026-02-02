const API_URL = 'https://forkify-api.jonas.io/api/v2/recipes';
const RESULTS_PER_PAGE = 10;

const state = {
    recipe: {},
    search: {
        query: '',
        results: [],
        page: 1,
        resultsPerPage: RESULTS_PER_PAGE
    },
    bookmarks: []
};

const elements = {
    searchForm: document.getElementById('searchForm'),
    searchInput: document.getElementById('searchInput'),
    results: document.getElementById('results'),
    pagination: document.getElementById('pagination'),
    recipe: document.getElementById('recipe'),
    welcomeMessage: document.getElementById('welcomeMessage'),
    spinner: document.getElementById('spinner'),
    error: document.getElementById('error'),
    errorMessage: document.getElementById('errorMessage'),
    recipeContent: document.getElementById('recipeContent'),
    recipeImg: document.getElementById('recipeImg'),
    recipeTitle: document.getElementById('recipeTitle'),
    recipeCookingTime: document.getElementById('recipeCookingTime'),
    recipeServings: document.getElementById('recipeServings'),
    ingredientsList: document.getElementById('ingredientsList'),
    recipePublisher: document.getElementById('recipePublisher'),
    recipeSourceBtn: document.getElementById('recipeSourceBtn'),
    decreaseServings: document.getElementById('decreaseServings'),
    increaseServings: document.getElementById('increaseServings'),
    bookmarkBtn: document.getElementById('bookmarkBtn'),
    bookmarksList: document.getElementById('bookmarksList'),
    bookmarksBtn: document.getElementById('bookmarksBtn'),
    addRecipeBtn: document.getElementById('addRecipeBtn'),
    addRecipeWindow: document.getElementById('addRecipeWindow'),
    overlay: document.getElementById('overlay'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    uploadForm: document.getElementById('uploadForm'),
    userGenerated: document.getElementById('userGenerated')
};

const showSpinner = () => {
    elements.welcomeMessage.classList.add('hidden');
    elements.error.classList.add('hidden');
    elements.recipeContent.classList.add('hidden');
    elements.spinner.classList.remove('hidden');
};

const hideSpinner = () => {
    elements.spinner.classList.add('hidden');
};

const showError = (message = 'Something went wrong. Please try again!') => {
    hideSpinner();
    elements.welcomeMessage.classList.add('hidden');
    elements.recipeContent.classList.add('hidden');
    elements.errorMessage.textContent = message;
    elements.error.classList.remove('hidden');
};

const showRecipe = () => {
    hideSpinner();
    elements.welcomeMessage.classList.add('hidden');
    elements.error.classList.add('hidden');
    elements.recipeContent.classList.remove('hidden');
};

async function searchRecipes(query) {
    try {
        const response = await fetch(`${API_URL}?search=${query}`);
        const data = await response.json();

        if (data.status !== 'success' || !data.data.recipes.length) {
            throw new Error('No recipes found. Please try another search term!');
        }

        state.search.query = query;
        state.search.results = data.data.recipes.map(recipe => ({
            id: recipe.id,
            title: recipe.title,
            publisher: recipe.publisher,
            image: recipe.image_url
        }));
        state.search.page = 1;

        return state.search.results;
    } catch (err) {
        throw err;
    }
}

async function getRecipeDetails(id) {
    try {
        showSpinner();

        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();

        if (data.status !== 'success') {
            throw new Error('Recipe not found!');
        }

        const { recipe } = data.data;
        state.recipe = {
            id: recipe.id,
            title: recipe.title,
            publisher: recipe.publisher,
            sourceUrl: recipe.source_url,
            image: recipe.image_url,
            servings: recipe.servings,
            cookingTime: recipe.cooking_time,
            ingredients: recipe.ingredients,
            key: recipe.key
        };

        state.recipe.bookmarked = state.bookmarks.some(bookmark => bookmark.id === id);

        return state.recipe;
    } catch (err) {
        throw err;
    }
}

function getSearchResultsPage(page = state.search.page) {
    state.search.page = page;

    const start = (page - 1) * state.search.resultsPerPage;
    const end = page * state.search.resultsPerPage;

    return state.search.results.slice(start, end);
}

function renderSearchResults(recipes) {
    elements.results.innerHTML = '';

    recipes.forEach(recipe => {
        const isActive = state.recipe.id === recipe.id;
        const html = `
            <li class="preview">
                <a class="preview__link ${isActive ? 'preview__link--active' : ''}" href="#${recipe.id}">
                    <figure class="preview__fig">
                        <img src="${recipe.image}" alt="${recipe.title}" class="preview__img">
                    </figure>
                    <div class="preview__data">
                        <h4 class="preview__title">${recipe.title}</h4>
                        <p class="preview__publisher">${recipe.publisher}</p>
                    </div>
                </a>
            </li>
        `;
        elements.results.insertAdjacentHTML('beforeend', html);
    });
}

function renderPagination() {
    const currentPage = state.search.page;
    const numPages = Math.ceil(state.search.results.length / state.search.resultsPerPage);

    elements.pagination.innerHTML = '';

    if (currentPage === 1 && numPages > 1) {
        elements.pagination.innerHTML = `
            <button class="btn--inline pagination__btn--next" data-goto="${currentPage + 1}">
                <span>Page ${currentPage + 1}</span>
                <svg viewBox="0 0 24 24"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>
            </button>
        `;
    }

    if (currentPage === numPages && numPages > 1) {
        elements.pagination.innerHTML = `
            <button class="btn--inline pagination__btn--prev" data-goto="${currentPage - 1}">
                <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
                <span>Page ${currentPage - 1}</span>
            </button>
        `;
    }

    if (currentPage < numPages && currentPage > 1) {
        elements.pagination.innerHTML = `
            <button class="btn--inline pagination__btn--prev" data-goto="${currentPage - 1}">
                <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
                <span>Page ${currentPage - 1}</span>
            </button>
            <button class="btn--inline pagination__btn--next" data-goto="${currentPage + 1}">
                <span>Page ${currentPage + 1}</span>
                <svg viewBox="0 0 24 24"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>
            </button>
        `;
    }
}

function formatQuantity(quantity) {
    if (!quantity) return '';
    return quantity % 1 === 0 ? quantity : quantity.toFixed(2);
}

function renderRecipe(recipe) {
    elements.recipeImg.src = recipe.image;
    elements.recipeImg.alt = recipe.title;
    elements.recipeTitle.textContent = recipe.title;
    elements.recipeCookingTime.textContent = recipe.cookingTime;
    elements.recipeServings.textContent = recipe.servings;
    elements.recipePublisher.textContent = recipe.publisher;
    elements.recipeSourceBtn.href = recipe.sourceUrl;

    if (recipe.key) {
        elements.userGenerated.classList.remove('hidden');
    } else {
        elements.userGenerated.classList.add('hidden');
    }

    elements.ingredientsList.innerHTML = recipe.ingredients.map(ing => `
        <li class="recipe__ingredient">
            <svg class="recipe__icon" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
            <div class="recipe__description">
                <span class="recipe__quantity">${formatQuantity(ing.quantity)}</span>
                <span class="recipe__unit">${ing.unit || ''}</span>
                ${ing.description}
            </div>
        </li>
    `).join('');

    updateBookmarkButton();
    showRecipe();
}

function updateServings(newServings) {
    if (newServings < 1) return;

    state.recipe.ingredients.forEach(ing => {
        if (ing.quantity) {
            ing.quantity = (ing.quantity * newServings) / state.recipe.servings;
        }
    });

    state.recipe.servings = newServings;
    renderRecipe(state.recipe);
}

function addBookmark(recipe) {
    state.bookmarks.push(recipe);

    if (recipe.id === state.recipe.id) {
        state.recipe.bookmarked = true;
    }

    persistBookmarks();
    renderBookmarks();
    updateBookmarkButton();
}

function removeBookmark(id) {
    const index = state.bookmarks.findIndex(bookmark => bookmark.id === id);
    state.bookmarks.splice(index, 1);

    if (id === state.recipe.id) {
        state.recipe.bookmarked = false;
    }

    persistBookmarks();
    renderBookmarks();
    updateBookmarkButton();
}

function persistBookmarks() {
    localStorage.setItem('bookmarks', JSON.stringify(state.bookmarks));
}

function loadBookmarks() {
    const storage = localStorage.getItem('bookmarks');
    if (storage) {
        state.bookmarks = JSON.parse(storage);
    }
}

function renderBookmarks() {
    if (state.bookmarks.length === 0) {
        elements.bookmarksList.innerHTML = `
            <li class="bookmarks__message">
                <p>No bookmarks yet. Find a nice recipe and bookmark it :)</p>
            </li>
        `;
        return;
    }

    elements.bookmarksList.innerHTML = state.bookmarks.map(bookmark => `
        <li class="preview">
            <a class="preview__link ${state.recipe.id === bookmark.id ? 'preview__link--active' : ''}" href="#${bookmark.id}">
                <figure class="preview__fig">
                    <img src="${bookmark.image}" alt="${bookmark.title}" class="preview__img">
                </figure>
                <div class="preview__data">
                    <h4 class="preview__title">${bookmark.title}</h4>
                    <p class="preview__publisher">${bookmark.publisher}</p>
                </div>
            </a>
        </li>
    `).join('');
}

function updateBookmarkButton() {
    if (state.recipe.bookmarked) {
        elements.bookmarkBtn.classList.add('bookmarked');
    } else {
        elements.bookmarkBtn.classList.remove('bookmarked');
    }
}

function toggleBookmark() {
    if (state.recipe.bookmarked) {
        removeBookmark(state.recipe.id);
    } else {
        addBookmark({
            id: state.recipe.id,
            title: state.recipe.title,
            publisher: state.recipe.publisher,
            image: state.recipe.image
        });
    }
}

function openModal() {
    elements.overlay.classList.remove('hidden');
    elements.addRecipeWindow.classList.remove('hidden');
}

function closeModal() {
    elements.overlay.classList.add('hidden');
    elements.addRecipeWindow.classList.add('hidden');
}

function updateActiveResult() {
    const allLinks = elements.results.querySelectorAll('.preview__link');
    allLinks.forEach(link => {
        link.classList.remove('preview__link--active');
        if (link.getAttribute('href') === `#${state.recipe.id}`) {
            link.classList.add('preview__link--active');
        }
    });
}

async function handleSearch(e) {
    e.preventDefault();

    const query = elements.searchInput.value.trim();
    if (!query) return;

    try {
        elements.results.innerHTML = '<div class="spinner"></div>';

        await searchRecipes(query);

        const resultsPage = getSearchResultsPage(1);
        renderSearchResults(resultsPage);
        renderPagination();

    } catch (err) {
        elements.results.innerHTML = `
            <div class="error" style="display: flex;">
                <svg class="error__icon" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <p>${err.message}</p>
            </div>
        `;
    }
}

async function handleHashChange() {
    const id = window.location.hash.slice(1);
    if (!id) return;

    try {
        await getRecipeDetails(id);
        renderRecipe(state.recipe);
        updateActiveResult();
        renderBookmarks();

    } catch (err) {
        showError(err.message);
    }
}

function handlePagination(e) {
    const btn = e.target.closest('.btn--inline');
    if (!btn) return;

    const goToPage = +btn.dataset.goto;
    const resultsPage = getSearchResultsPage(goToPage);
    renderSearchResults(resultsPage);
    renderPagination();
}

function handleServingsUpdate(e) {
    const btn = e.target.closest('.btn--tiny');
    if (!btn) return;

    if (btn.id === 'decreaseServings') {
        updateServings(state.recipe.servings - 1);
    }
    if (btn.id === 'increaseServings') {
        updateServings(state.recipe.servings + 1);
    }
}

function init() {
    loadBookmarks();
    renderBookmarks();

    elements.searchForm.addEventListener('submit', handleSearch);

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('load', handleHashChange);

    elements.pagination.addEventListener('click', handlePagination);

    elements.decreaseServings.addEventListener('click', handleServingsUpdate);
    elements.increaseServings.addEventListener('click', handleServingsUpdate);

    elements.bookmarkBtn.addEventListener('click', toggleBookmark);

    elements.addRecipeBtn.addEventListener('click', openModal);
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.overlay.addEventListener('click', closeModal);

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !elements.overlay.classList.contains('hidden')) {
            closeModal();
        }
    });
}

init();
