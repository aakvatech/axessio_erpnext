class HelpArticle {
  constructor(data) {
    this.title = data.title;
    this.category = data.category;
    this.level = data.level;
    this.route = data.route;
    this.creation = data.creation;
  }
}

class HelpCategory {
  constructor(data) {
    this.name = data.category_name;
    this.number_of_articles = data.help_articles;
  }
}

class Controller {
  constructor(helpArticles, helpCategories) {
    this.originalHelpArticles = helpArticles;
    this.helpCategories = helpCategories;

    this.filteredHelpArticles = helpArticles;

    this.searchQuery = "";
    this.selectedCategory = "All";

    this.currentPage = 1;
    this.itemsPerPage = 10;
  }

  search(query) {
    this.searchQuery = query.toLowerCase();
    this.currentPage = 1;
    this.applyFilters();
  }

  filterByCategory(category) {
    this.selectedCategory = category;
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters() {
    this.filteredHelpArticles = this.originalHelpArticles.filter((article) => {
      const matchesSearch =
        article.title.toLowerCase().includes(this.searchQuery);
      const matchesCategory =
        this.selectedCategory === "All" ||
        article.category === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  getTotalPages() {
    return Math.ceil(this.filteredHelpArticles.length / this.itemsPerPage);
  }

  getPaginatedArticles() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredHelpArticles.slice(start, end);
  }

  goToPage(pageNumber) {
    this.currentPage = pageNumber;
  }
}


function renderHelpArticles() {
  const container = document.getElementById("help-articles-container");
  const helpArticles = window.controller.getPaginatedArticles();

  container.innerHTML =
    helpArticles.length > 0
      ? generateHelpArticlesHTML(helpArticles)
      : "<li class='list-group-item'>No articles found.</li>";

  renderPagination();
}

function renderPagination() {
  const totalPages = window.controller.getTotalPages();
  const currentPage = window.controller.currentPage;

  const paginationContainer = document.getElementById("pagination-container");
  if (!paginationContainer) return;

  let html = `<nav><ul class="pagination">`;

  html += `
    <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
      <a class="page-link" data-page="${currentPage - 1}" href="#">Previous</a>
    </li>
  `;

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <li class="page-item ${i === currentPage ? "active" : ""}">
        <a class="page-link" data-page="${i}" href="#">${i}</a>
      </li>
    `;
  }

  html += `
    <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
      <a class="page-link" data-page="${currentPage + 1}" href="#">Next</a>
    </li>
  `;

  html += `</ul></nav>`;

  paginationContainer.innerHTML = html;

  attachPaginationEventListeners();
}

function attachPaginationEventListeners() {
  document.querySelectorAll(".page-link").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const page = Number(e.target.dataset.page);

      if (!isNaN(page)) {
        window.controller.goToPage(page);
        renderHelpArticles();
      }
    });
  });
}


function generateHelpArticlesHTML(articles) {
  const userLang = frappe.boot.lang
  return articles
    .map(
      (article) => `
        <p class="">
          <div class="d-flex justify-content-between align-items-center">
            <a href="${article.route}">
                ${article.title}
            </a> 
            <div class="d-flex text-end">
              <div class="help-category-label indicator ${
                article.level
              }" style="margin-right: 64px;">${article.level}</div>
              ${userLang === "de" ? new Date(article.creation).toLocaleDateString("de-DE", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }): new Date(article.creation).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </p>
  `
    )
    .join("");
}

function renderCategories() {
  const container = document.getElementById("help-categories-container");
  const categories = window.controller.helpCategories;

  container.innerHTML =
    categories.length > 0
      ? generateCategoriesHTML(categories)
      : "<p>No categories available.</p>";

  attachCategoryEventListeners();
}

function generateCategoriesHTML(categories) {
  const totalArticles = categories.reduce(
    (sum, category) => sum + category.number_of_articles,
    0
  );
  const allCategory = { name: "All", number_of_articles: totalArticles };
  categories.unshift(allCategory);
  return categories
    .map(
      (category) => `
        <div class="form-check">
          <input
            class="form-check-input"
            type="radio"
            name="help-category"
            id="${category.name}"
            value="${category.name}"
            ${category.name === "All" ? "checked" : ""}
          />
          <label class="form-check-label" for="help-category-one"
            >${category.name} <span class="text-muted small">(${category.number_of_articles})</span></label
          >
        </div>
  `
    )
    .join("");
}

function attachCategoryEventListeners() {
  const catergoryInputs = document.querySelectorAll(
    'input[name="help-category"]'
  );
  catergoryInputs.forEach((input) => {
    input.addEventListener("change", (event) => {
      const selectedCategory = event.target.value;
      window.controller.filterByCategory(selectedCategory);
      renderHelpArticles();
    });
  });
}

function attachSearchEventListener() {
  const searchInput = document.getElementById("help-search-input");
  searchInput.addEventListener("input", (event) => {
    const query = event.target.value;
    window.controller.search(query);
    renderHelpArticles();
  });
}

frappe.ready(function () {
    const dataDiv = document.getElementById("kb-data");

    const helpArticlesJSON = dataDiv.dataset.articles || "[]";
    const helpCategoriesJSON = dataDiv.dataset.categories || "[]";

    const helpArticlesData = JSON.parse(helpArticlesJSON);
    const helpCategoriesData = JSON.parse(helpCategoriesJSON);

    const helpArticles = helpArticlesData.map((data) => new HelpArticle(data));
    const helpCategories = helpCategoriesData.map(
      (data) => new HelpCategory(data)
    );

    window.controller = new Controller(helpArticles, helpCategories);

    renderCategories();
    renderHelpArticles();
    attachSearchEventListener();
});
