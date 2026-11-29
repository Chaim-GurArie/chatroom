/**
 * @file Error alert for the chatroom page. Owns the alert element and the `hasClientError` flag.
 * @module chatroom/errors
 */

const errorAlert = document.getElementById('errorAlert');

/** Seconds before an auto-hiding error disappears. */
const ERROR_TIMEOUT = 5;
let hasClientError = false;

/**
 * Shows an error message in the alert box.
 *
 * @param {string} text - Message to display.
 * @param {boolean} [autoHide=false] - If true, hides the alert after `ERROR_TIMEOUT` seconds.
 * @returns {void}
 */
function showError(text, autoHide) {
    errorAlert.textContent = text;
    errorAlert.classList.remove('d-none');
    hasClientError = true;
    if (autoHide) {
        setTimeout(hideError
            , ERROR_TIMEOUT * 1000);
    }
}


/**
 * Hides the alert box and clears the client error flag.
 *
 * @returns {void}
 */
function hideError() {
    errorAlert.textContent = "";
    errorAlert.classList.add('d-none');
    hasClientError = false;
}


/**
 * Called on page load: if the server rendered an error (flash message), hides it after `ERROR_TIMEOUT` seconds.
 *
 * @returns {void}
 */
function checkError() {
    if (!errorAlert.classList.contains('d-none')) {
        setTimeout(hideError
            , ERROR_TIMEOUT * 1000);
    }
}

/**
 * Tells whether an error shown by the client code is currently visible.
 *
 * @returns {boolean}
 */
function hasError() {
    return hasClientError;
}



export { showError, hideError, checkError, hasError };