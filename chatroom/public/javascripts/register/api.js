function sendPersonalInfo(personalInfo) {
    return fetch('/register/personal-info-card', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(personalInfo)
    });
}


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