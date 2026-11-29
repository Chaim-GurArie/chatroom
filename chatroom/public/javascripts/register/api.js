/**
 * @file HTTP layer for the registration page. Each function returns the raw `fetch` Response.
 * @module register/api
 */

/**
 * Sends registration step 1.
 *
 * @param {{email: string, username: string, userLastName: string}} personalInfo
 * @returns {Promise<Response>}
 */
function sendPersonalInfo(personalInfo) {
    return fetch('/register/personal-info-card', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(personalInfo)
    });
}


/**
 * Sends registration step 2.
 *
 * @param {{password: string, confirmPassword: string}} credentials
 * @returns {Promise<Response>}
 */
function sendCredentials(credentials) {
    return fetch('/register/credentials-card', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
    });
}

export { sendCredentials, sendPersonalInfo};