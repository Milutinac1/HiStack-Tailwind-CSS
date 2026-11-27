/*!
 * HiStack Theme - Digi svet filter
 * Version:     2.0.0
 * Description: Category and search filter for the Digi svet / Digi World listing.
 * License:     Proprietary. Copyright (c) 2025-2026 HiStack. All rights reserved.
 */
document.addEventListener('DOMContentLoaded', function () {
    var searchInput = document.getElementById('searchBlogInput');
    var categoryButtons = document.querySelectorAll('.category-link');
    var posts = document.querySelectorAll('.blog-post');
    var emptyState = document.getElementById('blogEmpty');
    if (!searchInput || !categoryButtons.length || !posts.length) return;

    var ALL = document.documentElement.lang === 'en' ? 'all categories' : 'sve kategorije';
    var ACTIVE = ['bg-secondary-red', 'text-white'];
    var IDLE = ['bg-red-100', 'text-secondary-red'];
    var state = { category: ALL, query: '' };

    // Removes diacritics and case differences ("Šta" -> "sta")
    function normalizeText(text) {
        return (text || '')
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .replace(/đ/gi, 'dj')
            .toLowerCase()
            .trim();
    }

    // Normalize once, not on every keystroke
    var items = Array.prototype.map.call(posts, function (post) {
        return {
            el: post,
            title: normalizeText(post.getAttribute('data-title')),
            categories: (post.getAttribute('data-categories') || '').split(',').map(normalizeText)
        };
    });

    function render() {
        var visible = 0;
        items.forEach(function (item) {
            var inCategory = state.category === ALL || item.categories.indexOf(state.category) !== -1;
            var inSearch = state.query === '' || item.title.indexOf(state.query) !== -1;
            var show = inCategory && inSearch;
            item.el.classList.toggle('hidden', !show);
            if (show) visible++;
        });
        if (emptyState) emptyState.classList.toggle('hidden', visible !== 0);
    }

    function setActiveButton(activeBtn) {
        categoryButtons.forEach(function (btn) {
            var on = btn === activeBtn;
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            ACTIVE.forEach(function (c) { btn.classList.toggle(c, on); });
            IDLE.forEach(function (c) { btn.classList.toggle(c, !on); });
        });
    }

    // Search by title (works together with the selected category)
    searchInput.addEventListener('input', function () {
        state.query = normalizeText(this.value);
        render();
    });

    // Filter by category, with a visible active state
    categoryButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            state.category = normalizeText(btn.textContent);
            setActiveButton(btn);
            render();
        });
    });

    render();
});