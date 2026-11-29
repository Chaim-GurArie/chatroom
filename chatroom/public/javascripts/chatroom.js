const container = document.getElementById('messagesContainer');
const searchForm = document.getElementById('searchForm');
const inputForm = document.getElementById('inputForm');
const searchBtn = document.getElementById('searchBtn');

const cancelSearch = document.getElementById('cancelSearch');
const contentToSearch = document.getElementById('contentToSearch');
const searchContentBtn = document.getElementById('searchContentBtn');

const found = document.getElementById('found');
const Results = document.getElementById('Results');

const up = document.getElementById('up');
const down = document.getElementById('down');

const errorAlert = document.getElementById('errorAlert');




const userId = Number(document.body.dataset.userId);
const POLLING = 10;
const ERROR_TIMEOUT = 5;
let isEditing = false;
let isSearching = false;
let lastSnapShot = '';
let searchResults = [];
let currentSearchIndex = -1;
let hasClientError = false;


async function loadMessages() {
    try {
        const response = await fetch('/api/messages');
        if (!response.ok) {
            if (response.status === 401) return window.location.href = '/';
            showError('Something went wrong on our side. Please try again in a moment.');
            return console.error(response.status);
        }
        if (hasClientError) {
            hideError();
        }
        const data = await response.json();
        const currentSnapShot = JSON.stringify(data);
        if (currentSnapShot === lastSnapShot) {
            return;
        }
        lastSnapShot = currentSnapShot;
        const wasAtBottom =
            container.scrollHeight - (container.scrollTop + container.clientHeight) < 50;
        const previousScrollTop = container.scrollTop;
        container.textContent = '';

        data.messages.forEach(msg => {
            container.appendChild(createMessageElement(msg));
        });

        if (wasAtBottom) {
            container.scrollTop = container.scrollHeight;
        } else {
            container.scrollTop = previousScrollTop;
        }

    } catch (err) {
        showError('Connection lost. Trying to reconnect...');
        console.error('Failed to load messages:', err);
    }
}

function createMessageElement(msg) {
    const wrapper = document.createElement('div');
    const isMyMessage = userId === msg.UserId;

    wrapper.className = `bubble mb-2 p-2 d-flex gap-2 border rounded ${isMyMessage
        ? 'bubble-left bg-primary-subtle me-auto ms-2'
        : 'bubble-right bg-white ms-auto me-2'
        }`;
    wrapper.dataset.id = msg.id;

    const mainColumn = document.createElement('div');
    mainColumn.className = 'flex-grow-1';


    const header = document.createElement('div');
    header.className = 'd-flex gap-3 justify-content-between align-items-center mb-1';

    const sender = document.createElement('div');
    sender.textContent = msg.User?.username ?? 'Unknown';

    const timestamp = document.createElement('small');
    timestamp.className = 'text-muted';
    timestamp.textContent = new Date(msg.createdAt).toLocaleString();

    if (msg.updatedAt !== msg.createdAt) {
        const editedSpan = document.createElement('small');
        editedSpan.classList.add('text-muted', 'fst-italic', 'ms-1');
        editedSpan.textContent = '(edited)';
        editedSpan.title = new Date(msg.updatedAt).toLocaleString();
        timestamp.appendChild(editedSpan);
    }

    const content = document.createElement('strong');
    content.className = 'msg-content ';
    content.textContent = msg.content;

    header.appendChild(sender);
    header.appendChild(timestamp);

    const actions = document.createElement('div');
    actions.className = 'd-flex flex-column gap-1';
    if (userId === msg.UserId) {

        const deleteMsg = document.createElement('button');
        deleteMsg.type = 'button';
        deleteMsg.className = 'btn btn-sm btn-outline-danger';
        deleteMsg.title = 'Delete';

        const deleteIcon = document.createElement('i');
        deleteIcon.className = 'bi bi-trash';
        deleteMsg.appendChild(deleteIcon);
        deleteMsg.addEventListener('click', () => openDeleteModal(msg));

        const editMsg = document.createElement('button');
        editMsg.type = 'button';
        editMsg.className = 'btn btn-sm btn-outline-secondary';
        const editIcon = document.createElement('i');
        editIcon.className = 'bi bi-pencil';
        editMsg.appendChild(editIcon);
        editMsg.addEventListener('click', () => startEdit(msg, content));


        actions.appendChild(deleteMsg);
        actions.appendChild(editMsg);


    }
    mainColumn.appendChild(header);
    mainColumn.appendChild(content);
    wrapper.appendChild(mainColumn);
    wrapper.appendChild(actions);


    return wrapper;
}

const intervalId = setInterval(() => {
    if (!isEditing && !isSearching) {
        loadMessages()
    }
}, POLLING * 1000);



loadMessages()


function openDeleteModal(msg) {
    const deleteMessageContent = document.getElementById('deleteMessageContent');
    deleteMessageContent.textContent = 'the message:';

    const boldContent = document.createElement('strong');
    boldContent.textContent = msg.content;
    deleteMessageContent.appendChild(boldContent);

    const deleteForm = document.getElementById('deleteForm');
    deleteForm.action = `/messages/${msg.id}/delete`;

    const deleteModalEl = document.getElementById('deleteModal');
    bootstrap.Modal.getOrCreateInstance(deleteModalEl).show();

};

function startEdit(msg, content) {
    isEditing = true;
    const edit = document.createElement('input');
    edit.className = 'form-control border-secondary';
    edit.type = "text";
    edit.value = content.textContent;
    edit.maxLength = "500"

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn btn-sm btn-outline-success';


    const saveIcon = document.createElement('i');
    saveIcon.className = 'bi bi-check-lg';
    saveBtn.appendChild(saveIcon);

    saveBtn.addEventListener('click', () => saveEdit(msg, edit.value.trim()));

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-sm btn-outline-secondary';

    const cancelIcon = document.createElement('i');
    cancelIcon.className = 'bi bi-x-lg';
    cancelBtn.appendChild(cancelIcon);
    cancelBtn.addEventListener('click', () => { isEditing = false; lastSnapShot = ''; loadMessages(); });
    content.classList.add("input-group", "input-group-sm");
    content.textContent = '';
    content.appendChild(edit);
    content.appendChild(cancelBtn);
    content.appendChild(saveBtn);
    edit.focus();
}

async function saveEdit(msg, newContent) {
    try {
        const response = await fetch(`/api/messages/${msg.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content: newContent })
        });

        if (response.status === 401) {
            window.location.href = '/';
            return;
        }

        if (!response.ok) {
            const errorData = await response.json();
            //alert(errorData.message || 'Failed to update message');
            showError(errorData.message || 'Failed to update message', true);
            return;
        }


        isEditing = false;
        await loadMessages();
    } catch (err) {
        showError('Connection lost. Trying to reconnect...');
        console.error('Failed to save edit:', err);
    }
}



searchBtn.addEventListener('click', () => { isSearching = true; toggleForm(inputForm, searchForm); });

function toggleForm(elementToHide, elementToShow) {
    elementToHide.classList.add('d-none');
    elementToShow.classList.remove('d-none');
}

searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    searchContent();
});

async function searchContent() {
    clearHighlights();
    const query = contentToSearch.value.trim();
    if (!query) {
        return;
    }

    try {
        const response = await fetch(`/api/messages/search?q=${encodeURIComponent(query)}`);
        if (!response.ok) {
            if (response.status === 401) return window.location.href = '/';
            showError('Something went wrong on our side. Please try again in a moment.');
            return console.error(response.status);
        }

        const data = await response.json();
        const messageIds = data.messages.map(msg => msg.id);
        console.log(messageIds);

        searchResults = messageIds
            .map((id) => container.querySelector(`[data-id="${id}"]`))
            .filter(Boolean);

        searchResults.forEach((bubble) => {
            highlightMatch(bubble, query);
        });

        console.log(searchResults.length);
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


up.addEventListener('click', () => { goNext(); foundContent(); });
down.addEventListener('click', () => { goPrev(); foundContent(); });
function foundContent() {
    if (searchResults.length === 0) return;

    searchResults.forEach((bubble) => {
        bubble.classList.remove('border-warning', 'border-3');
    });

    const currentBubble = searchResults[currentSearchIndex];
    currentBubble.classList.add('border-warning', 'border-3');
    currentBubble.scrollIntoView({ behavior: 'smooth', block: 'center' });

}

function goPrev() {
    return searchResults.length - 1 > currentSearchIndex ? currentSearchIndex++ : currentSearchIndex;
}

function goNext() {
    return currentSearchIndex > 0 ? currentSearchIndex-- : currentSearchIndex;
}

function closeSearch() {
    clearHighlights();
    isSearching = false;
    contentToSearch.value = '';
    toggleForm(searchForm, inputForm);

    searchResults = [];
    currentSearchIndex = -1;
    found.classList.add('d-none');
    lastSnapShot = '';
    loadMessages();
}

cancelSearch.addEventListener('click', closeSearch);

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

function showError(text, autoHide) {
    errorAlert.textContent = text;
    errorAlert.classList.remove('d-none');
    hasClientError = true;
    if (autoHide) {
        setTimeout(hideError
            , ERROR_TIMEOUT * 1000);
    }
}

function hideError() {
    errorAlert.textContent = "";
    errorAlert.classList.add('d-none');
    hasClientError = false;
}


function checkError() {
    if (!errorAlert.classList.contains('d-none')) {
        setTimeout(hideError
            , ERROR_TIMEOUT * 1000);
    }
}

checkError() 
