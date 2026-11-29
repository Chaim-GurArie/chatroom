/**
 * @file HTTP layer for the chatroom: the only place that knows the API URLs.
 * Each function returns the raw `fetch` Response; callers handle status codes.
 * @module chatroom/api
 */

/**
 * Fetches all messages.
 *
 * @returns {Promise<Response>}
 */
function fetchMessages(){
    return fetch('/api/messages');
}

/**
 * Sends an edit for one message.
 *
 * @param {number} id - Message id.
 * @param {string} content - New message content.
 * @returns {Promise<Response>}
 */
function updateMessage(id, content){
    return  fetch(`/api/messages/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        });
}

/**
 * Searches messages by content.
 *
 * @param {string} query - Text to search for (URL-encoded here).
 * @returns {Promise<Response>}
 */
function searchMessages(query){
     return fetch(`/api/messages/search?q=${encodeURIComponent(query)}`);
}

export { fetchMessages, updateMessage, searchMessages};