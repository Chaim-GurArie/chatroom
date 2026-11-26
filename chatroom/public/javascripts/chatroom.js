const container = document.getElementById('messagesContainer');
const userId = Number(document.body.dataset.userId);
const POLLING = 10;
let isEditing = false;


async function loadMessages() {
    try {
        const response = await fetch('/api/messages');
        if (!response.ok) {
            if (response.status === 401) return window.location.href = '/';

            return console.error(response.status);
        }

        const data = await response.json();
        container.textContent = '';

        data.messages.forEach(msg => {
            container.appendChild(createMessageElement(msg));
        });

        container.scrollTop = container.scrollHeight;
    } catch (err) {
        console.error('Failed to load messages:', err);
    }
}

function createMessageElement(msg) {
    const wrapper = document.createElement('div');
    wrapper.className = 'mb-2 p-2 border rounded bg-white';

    const header = document.createElement('div');
    header.className = 'd-flex justify-content-between align-items-center mb-1';

    const sender = document.createElement('strong');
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

    const content = document.createElement('div');
    content.textContent = msg.content;


    header.appendChild(sender);
    header.appendChild(timestamp);
    if (userId === msg.UserId) {

        const deleteMsg = document.createElement('button');
        deleteMsg.type = 'button';
        deleteMsg.className = 'btn btn-sm btn-outline-danger';
        deleteMsg.textContent = 'Delete';

        deleteMsg.addEventListener('click', () => openDeleteModal(msg));

        const editMsg = document.createElement('button');
        editMsg.type = 'button';
        editMsg.className = 'btn btn-sm btn-outline-secondary';
        editMsg.textContent = 'edit';
        editMsg.addEventListener('click', () => startEdit(msg, content));

        header.appendChild(deleteMsg);
        header.appendChild(editMsg);

    }

    wrapper.appendChild(header);
    wrapper.appendChild(content);

    return wrapper;
}

const intervalId = setInterval(() => {
    if (!isEditing) {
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
    edit.type = "text";
    edit.value = content.textContent;
    edit.maxLength = "500"

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn btn-sm btn-outline-danger';
    saveBtn.textContent = 'save';

    saveBtn.addEventListener('click', () => saveEdit(msg, edit.value.trim()));

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-sm btn-outline-secondary';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => { isEditing = false; loadMessages(); });

    content.textContent = '';
    content.appendChild(edit);
    content.appendChild(cancelBtn);
    content.appendChild(saveBtn);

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
            alert(errorData.message || 'Failed to update message');
            return;
        }


        isEditing = false;
        await loadMessages();
    } catch (err) {
        console.error('Failed to save edit:', err);
    }
}