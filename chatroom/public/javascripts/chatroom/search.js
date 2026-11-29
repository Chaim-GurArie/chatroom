import { searchMessages } from './api.js';
import { showError } from './errors.js';
import { state } from './state.js';


const searchForm = document.getElementById('searchForm');
const inputForm = document.getElementById('inputForm');
const searchBtn = document.getElementById('searchBtn');
const cancelSearch = document.getElementById('cancelSearch');
const contentToSearch = document.getElementById('contentToSearch');
const found = document.getElementById('found');
const up = document.getElementById('up');
const down = document.getElementById('down');
const container = document.getElementById('messagesContainer');
const Results = document.getElementById('Results');

let searchResults = [];
let currentSearchIndex = -1;

function highlightMatch(bubble, query) {
    const contentEl = bubble.querySelector('.msg-content');
    if (!contentEl) return;

    const originalText = contentEl.textContent;
    const matchIndex = originalText.toLowerCase().indexOf(query.toLowerCase());
    if (matchIndex === -1) return;
    const before = originalText.slice(0, matchIndex);
    const match = originalText.slice(matchIndex, matchIndex + query.length);
    const after = originalText.slice(matchIndex + query.length);

    contentEl.textContent = '';

    contentEl.appendChild(document.createTextNode(before));

    const markEl = document.createElement('mark');
    markEl.textContent = match;
    contentEl.appendChild(markEl);

    contentEl.appendChild(document.createTextNode(after));
}

function clearHighlights() {
    searchResults.forEach((bubble) => {
        bubble.classList.remove('border-warning', 'border-3');
        const contentEl = bubble.querySelector('.msg-content');
        if (contentEl) {
            contentEl.textContent = contentEl.textContent;
        }
    });
}

function goPrev() {
    return searchResults.length - 1 > currentSearchIndex ? currentSearchIndex++ : currentSearchIndex;
}

function goNext() {
    return currentSearchIndex > 0 ? currentSearchIndex-- : currentSearchIndex;
}

function foundContent() {
    if (searchResults.length === 0) return;

    searchResults.forEach((bubble) => {
        bubble.classList.remove('border-warning', 'border-3');
    });

    const currentBubble = searchResults[currentSearchIndex];
    currentBubble.classList.add('border-warning', 'border-3');
    currentBubble.scrollIntoView({ behavior: 'smooth', block: 'center' });

}

function toggleForm(elementToHide, elementToShow) {
    elementToHide.classList.add('d-none');
    elementToShow.classList.remove('d-none');
}

async function searchContent() {
    clearHighlights();
    const query = contentToSearch.value.trim();
    if (!query) {
        return;
    }

    try {
        const response = await searchMessages(query);
        if (!response.ok) {
            if (response.status === 401) return window.location.href = '/';
            showError('Something went wrong on our side. Please try again in a moment.');
            return console.error(response.status);
        }

        const data = await response.json();
        const messageIds = data.messages.map(msg => msg.id);


        searchResults = messageIds
            .map((id) => container.querySelector(`[data-id="${id}"]`))
            .filter(Boolean);

        searchResults.forEach((bubble) => {
            highlightMatch(bubble, query);
        });

        found.classList.remove('d-none');
        if (!searchResults.length) {
            Results.textContent = "No messages found";
        }
        else {
            Results.textContent = `${searchResults.length} found`;
        }
        currentSearchIndex = searchResults.length - 1;
        foundContent();

    } catch (err) {
        showError('Connection lost. Trying to reconnect...');
        console.error('Failed to load messages:', err);
    }
}

function closeSearch() {
    clearHighlights();
    state.isSearching = false;
    contentToSearch.value = '';
    toggleForm(searchForm, inputForm);

    searchResults = [];
    currentSearchIndex = -1;
    found.classList.add('d-none');
    state.lastSnapShot = '';
}


function initSearch(onClose) {
    searchBtn.addEventListener('click', () => { state.isSearching = true; toggleForm(inputForm, searchForm); });
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        searchContent();
    });
    up.addEventListener('click', () => { goNext(); foundContent(); });
    down.addEventListener('click', () => { goPrev(); foundContent(); });
    cancelSearch.addEventListener('click', () => { closeSearch(); onClose(); });
}

export { initSearch };
