const errorAlert = document.getElementById('errorAlert');

const ERROR_TIMEOUT = 5;
let hasClientError = false;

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

function hasError() {
    return hasClientError;
}



export { showError, hideError, checkError, hasError };