/**
 * @file Rendering and editing of chat messages.
 * @module chatroom/messages
 */

import { state } from './state.js';
import { updateMessage, fetchMessages } from './api.js';
import { showError, hideError, hasError } from './errors.js';

const container = document.getElementById('messagesContainer');

const userId = Number(document.body.dataset.userId);

/**
 * Builds the DOM element (bubble) for one message.
 * Own messages get edit and delete buttons. All content is set with textContent (XSS-safe).
 *
 * @param {Object} msg - Message from the API.
 * @param {number} msg.id
 * @param {string} msg.content
 * @param {number} msg.UserId - Author id.
 * @param {{username: string}} [msg.User] - Author details.
 * @param {string} msg.createdAt
 * @param {string} msg.updatedAt
 * @returns {HTMLElement}
 */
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
    timestamp.textContent = new Date(msg.createdAt).toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'});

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
        deleteMsg.setAttribute('aria-label', 'Delete message');

        const deleteIcon = document.createElement('i');
        deleteIcon.className = 'bi bi-trash';
        deleteIcon.setAttribute('aria-hidden', 'true');
        deleteMsg.appendChild(deleteIcon);
        deleteMsg.addEventListener('click', () => openDeleteModal(msg));

        const editMsg = document.createElement('button');
        editMsg.type = 'button';
        editMsg.className = 'btn btn-sm btn-outline-secondary';
        editMsg.title = 'Edit';
        editMsg.setAttribute('aria-label', 'Edit message');
        const editIcon = document.createElement('i');
        editIcon.className = 'bi bi-pencil';
        editIcon.setAttribute('aria-hidden', 'true');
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

/**
 * Opens the delete confirmation modal for a message and sets the form action to delete it.
 *
 * @param {Object} msg - The message to delete.
 * @returns {void}
 */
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


/**
 * Replaces the message text with an inline edit input and save/cancel buttons.
 * Sets `state.isEditing` so polling does not overwrite the edit.
 *
 * @param {Object} msg - The message being edited.
 * @param {HTMLElement} content - The element that holds the message text.
 * @returns {void}
 */
function startEdit(msg, content) {
    state.isEditing = true;
    const edit = document.createElement('input');
    edit.className = 'form-control border-secondary';
    edit.type = "text";
    edit.value = content.textContent;
    edit.maxLength = "500"
    edit.setAttribute('aria-label', 'Edit message');

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn btn-sm btn-outline-success';
    saveBtn.title = 'Save';
    saveBtn.setAttribute('aria-label', 'Save changes');


    const saveIcon = document.createElement('i');
    saveIcon.className = 'bi bi-check-lg';
    saveIcon.setAttribute('aria-hidden', 'true');
    saveBtn.appendChild(saveIcon);

    saveBtn.addEventListener('click', () => saveEdit(msg, edit.value.trim()));

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-sm btn-outline-secondary';
    cancelBtn.title = 'Cancel';
    cancelBtn.setAttribute('aria-label', 'Cancel editing');

    const cancelIcon = document.createElement('i');
    cancelIcon.className = 'bi bi-x-lg';
    cancelIcon.setAttribute('aria-hidden', 'true');
    cancelBtn.appendChild(cancelIcon);
    cancelBtn.addEventListener('click', () => { state.isEditing = false; state.lastSnapShot = ''; loadMessages(); });
    // Keyboard shortcuts: Enter saves, Escape cancels (keyboard accessibility)
    edit.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveBtn.click();
        if (e.key === 'Escape') cancelBtn.click();
    });
    content.classList.add("input-group", "input-group-sm");
    content.textContent = '';
    content.appendChild(edit);
    content.appendChild(cancelBtn);
    content.appendChild(saveBtn);
    edit.focus();
}

/**
 * Sends the edited content to the server and reloads the messages on success.
 * On failure, shows an error that hides itself after a few seconds.
 *
 * @param {Object} msg - The message being edited.
 * @param {string} newContent - The new text.
 * @returns {Promise<void>}
 */
async function saveEdit(msg, newContent) {
    try {
        const response = await updateMessage(msg.id, newContent);

        if (response.status === 401) {
            window.location.href = '/';
            return;
        }

        if (!response.ok) {
            const errorData = await response.json();
            showError(errorData.message || 'Failed to update message', true);
            return;
        }


        state.isEditing = false;
        await loadMessages();
    } catch (err) {
        showError('Connection lost. Trying to reconnect...');
        console.error('Failed to save edit:', err);
    }
}


/**
 * Loads all messages and re-renders the list, only if something changed since the last load.
 * Keeps the scroll position, unless the user was already at the bottom.
 * Redirects to the login page on 401; shows an error on server or network failure.
 *
 * @returns {Promise<void>}
 */
async function loadMessages() {
    try {
        const response = await fetchMessages();
        if (!response.ok) {
            if (response.status === 401) return window.location.href = '/';
            showError('Something went wrong on our side. Please try again in a moment.');
            return console.error(response.status);
        }
        if (hasError()) {
            hideError();
        }
        const data = await response.json();
        const currentSnapShot = JSON.stringify(data);
        if (currentSnapShot === state.lastSnapShot) {
            return;
        }
        state.lastSnapShot = currentSnapShot;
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

export { loadMessages };

