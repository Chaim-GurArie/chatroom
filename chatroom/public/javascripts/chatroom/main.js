/**
 * @file Entry point of the chatroom page: wires the modules together and starts polling.
 * @module chatroom/main
 */

import { state } from './state.js';
import { initSearch } from './search.js';
import { checkError } from './errors.js';
import { loadMessages } from './messages.js';

/** Polling interval, in seconds. */
const POLLING = 10;

const intervalId = setInterval(() => {
    if (!state.isEditing && !state.isSearching) {
        loadMessages()
    }
}, POLLING * 1000);

loadMessages()
checkError()
initSearch(loadMessages)


