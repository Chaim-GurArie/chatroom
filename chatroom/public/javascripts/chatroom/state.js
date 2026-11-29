/**
 * @file Shared UI state for the chatroom modules.
 * Exported as one object so other modules can change its fields (imported bindings are read-only).
 * @module chatroom/state
 */

/**
 * @typedef {Object} ChatState
 * @property {boolean} isEditing - A message is being edited (polling is paused).
 * @property {boolean} isSearching - Search mode is open (polling is paused).
 * @property {string} lastSnapShot - JSON of the last loaded messages, used to skip re-rendering.
 */

/** @type {ChatState} */
const state = {
    isEditing: false,
    isSearching: false,
    lastSnapShot: ''
}
export { state };