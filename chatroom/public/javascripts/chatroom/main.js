import { state } from './state.js';
import { initSearch } from './search.js';
import { checkError } from './errors.js';
import { loadMessages } from './messages.js';

const POLLING = 10;

const intervalId = setInterval(() => {
    if (!state.isEditing && !state.isSearching) {
        loadMessages()
    }
}, POLLING * 1000);

loadMessages()
checkError()
initSearch(loadMessages)


