const container = document.getElementById('messagesContainer');
const userId = Number(document.body.dataset.userId);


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
    header.appendChild(sender);
    header.appendChild(timestamp);
    if (userId === msg.UserId) {

        const deleteMsg = document.createElement('button');
        deleteMsg.type = 'button';
        deleteMsg.className = 'btn btn-sm btn-outline-danger';
        deleteMsg.textContent = 'Delete';

        deleteMsg.addEventListener('click', () => openDeleteModal(msg));

        header.appendChild(deleteMsg);
    }

    const content = document.createElement('div');
    content.textContent = msg.content;

    wrapper.appendChild(header);
    wrapper.appendChild(content);

    return wrapper;
}

loadMessages()


function openDeleteModal(msg){
   const deleteMessageContent=document.getElementById('deleteMessageContent');
   deleteMessageContent.textContent ='the message:';

   const boldContent = document.createElement('strong');
  boldContent.textContent = msg.content;
  deleteMessageContent.appendChild(boldContent);

   const deleteForm = document.getElementById('deleteForm');
   deleteForm.action = `/messages/${msg.id}/delete`;

   const deleteModalEl = document.getElementById('deleteModal');
  bootstrap.Modal.getOrCreateInstance(deleteModalEl).show();

};