function fetchMessages(){
    return fetch('/api/messages');
}

function updateMessage(id, content){
    return  fetch(`/api/messages/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        });
}

function searchMessages(query){
     return fetch(`/api/messages/search?q=${encodeURIComponent(query)}`);
}

export { fetchMessages, updateMessage, searchMessages};