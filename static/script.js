// Page search stays in the browser; queries are not sent to a server.
const siteSearchPages = [
    { name: 'Home', url: '/', keywords: ['home', 'main'] },
    { name: 'Portfolio', url: '/portfolio', keywords: ['portfolio', 'art', 'work'] },
    { name: 'Games', url: '/games', keywords: ['games', 'game', '\u06af\u06cc\u0645', '\u0628\u0627\u0632\u06cc', '\u0628\u0627\u0632\u06cc\u200c\u0647\u0627'] },
    { name: 'FarsiFun', url: '/games/farsifun', keywords: ['farsifun', 'farsi fun', 'persian', 'learning', 'game', 'games', '\u0641\u0627\u0631\u0633\u06cc \u0641\u0627\u0646', '\u0641\u0627\u0631\u0633\u06cc\u0641\u0627\u0646', '\u0641\u0627\u0631\u0633\u06cc \u0628\u0627\u0646', '\u0641\u0627\u0631\u0633\u06cc\u0628\u0627\u0646', '\u0641\u0627\u0631\u0633\u06cc', '\u0628\u0627\u0632\u06cc', '\u06af\u06cc\u0645', '\u0622\u0645\u0648\u0632\u0634'] },
    { name: 'FarsiFun Privacy Policy', url: '/games/farsifun/privacy', keywords: ['privacy', 'policy', 'data', 'farsifun privacy', 'farsi fun privacy', '\u062d\u0631\u06cc\u0645 \u062e\u0635\u0648\u0635\u06cc'] },
    { name: 'Shop', url: '/shop', keywords: ['shop', 'store', 'buy', 'purchase', 'products'] },
    { name: 'About', url: '/about', keywords: ['about', 'artist', 'ela', 'bio', 'biography'] },
    { name: 'Contact', url: '/contact', keywords: ['contact', 'email', 'message', 'reach'] },
    { name: 'Blog', url: '/blog-list', keywords: ['blog', 'posts', 'news', 'articles'] },
    { name: 'Log In', url: '/log-in', keywords: ['log', 'login', 'sign', 'account', 'user'] },
    { name: 'Cart', url: '/cart', keywords: ['cart', 'basket', 'shopping', 'checkout'] },
    { name: 'FAQ', url: '/faq', keywords: ['faq', 'questions', 'help'] },
    { name: 'Shipping & Returns', url: '/shipping-and-return', keywords: ['shipping', 'returns', 'delivery'] },
    { name: 'Store Policy', url: '/policy', keywords: ['store policy', 'terms'] }
];

function normalizeSiteQuery(value) {
    return value.normalize('NFKC').toLowerCase()
        .replace(/[\u064a\u0649]/g, '\u06cc')
        .replace(/\u0643/g, '\u06a9')
        .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
        .replace(/[\u200c\u200d\u200e\u200f]/g, '')
        .replace(/\s+/g, ' ').trim();
}

function findSitePages(query) {
    const normalized = normalizeSiteQuery(query);
    if (!normalized) return [];
    const compact = normalized.replace(/\s/g, '');
    const tokens = normalized.split(' ');
    return siteSearchPages.filter(page => {
        const terms = [page.name, ...page.keywords].map(normalizeSiteQuery);
        return terms.some(term => term.replace(/\s/g, '').includes(compact)) ||
            tokens.every(token => terms.some(term => term.includes(token)));
    }).map(page => ({
        page,
        exact: [page.name, ...page.keywords].some(term =>
            normalizeSiteQuery(term).replace(/\s/g, '') === compact)
    })).sort((a, b) => Number(b.exact) - Number(a.exact)).map(result => result.page);
}

document.addEventListener('DOMContentLoaded', function () {
    const container = document.querySelector('.search-bar');
    const input = container && container.querySelector('input');
    if (!container || !input) return;
    const button = container.querySelector('.search-btn');
    const dropdown = document.createElement('div');
    dropdown.className = 'search-results';
    dropdown.id = 'site-search-results';
    dropdown.hidden = true;
    dropdown.setAttribute('role', 'region');
    dropdown.setAttribute('aria-label', 'Search results');
    container.appendChild(dropdown);
    input.setAttribute('aria-controls', dropdown.id);
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('autocomplete', 'off');
    let resultLinks = [];

    function closeResults() {
        dropdown.hidden = true;
        input.setAttribute('aria-expanded', 'false');
    }

    function showResults() {
        const query = input.value.trim();
        dropdown.replaceChildren();
        resultLinks = [];
        if (!normalizeSiteQuery(query)) {
            closeResults();
            return;
        }
        const results = findSitePages(query);
        if (results.length) {
            results.forEach(page => {
                const link = document.createElement('a');
                link.className = 'search-result-item';
                link.href = page.url;
                link.textContent = page.name;
                dropdown.appendChild(link);
                resultLinks.push(link);
            });
        } else {
            const message = document.createElement('p');
            message.className = 'search-empty';
            message.setAttribute('role', 'status');
            message.textContent = 'No results found for "' + query + '"';
            dropdown.appendChild(message);
        }
        dropdown.hidden = false;
        input.setAttribute('aria-expanded', 'true');
    }

    input.addEventListener('input', showResults);
    input.addEventListener('focus', showResults);
    input.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeResults();
        } else if (event.key === 'Enter') {
            event.preventDefault();
            showResults();
            if (resultLinks.length) resultLinks[0].click();
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            showResults();
            if (resultLinks.length) resultLinks[0].focus();
        }
    });
    if (button) button.addEventListener('click', event => {
        event.preventDefault();
        input.focus();
        showResults();
    });
    dropdown.addEventListener('keydown', event => {
        const index = resultLinks.indexOf(document.activeElement);
        if (event.key === 'Escape') {
            input.focus();
            closeResults();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const next = index + (event.key === 'ArrowDown' ? 1 : -1);
            if (next < 0) input.focus();
            else if (resultLinks.length) resultLinks[Math.min(next, resultLinks.length - 1)].focus();
        }
    });
    document.addEventListener('click', event => {
        if (!container.contains(event.target)) closeResults();
    });
    container.addEventListener('focusout', () => {
        setTimeout(() => {
            if (!container.contains(document.activeElement)) closeResults();
        }, 0);
    });
});
