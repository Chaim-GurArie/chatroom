const personalInfoCard = document.getElementById('personalInfoCard');
const credentialsCard = document.getElementById('credentialsCard');
const nextStepBtn = document.getElementById('nextStepBtn');
const prevStepBtn = document.getElementById('prevStepBtn');
const registerBtn = document.getElementById('registerBtn');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const credentialsForm = document.getElementById('credentialsForm');
const credentialsCardTitle = document.getElementById('credentialsCardTitle');
const usernameInput = document.getElementById('username');
const userLastNameInput = document.getElementById('userLastName');
const emailInput = document.getElementById('email');
const registerErrorAlert = document.getElementById('registerErrorAlert');
const registerErrorMessage = document.getElementById('registerErrorMessage');


document.querySelectorAll('.invalid-feedback').forEach(feedback => {
    feedback.dataset.defaultMessage = feedback.textContent;
});

function toggleCards(elementToHide, elementToShow) {
    elementToHide.classList.add('d-none');
    elementToShow.classList.remove('d-none');
}

function showAlert(message) {
    registerErrorMessage.textContent = message;
    registerErrorAlert.classList.remove('d-none');
}

personalInfoCard.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validateStep(personalInfoCard)) {
        return;
    }

    try {
        const response = await fetch('/register/personal-info-card', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: emailInput.value,
                username: usernameInput.value,
                userLastName: userLastNameInput.value
            })
        });
        const data = await response.json();

        if (!response.ok) {
            const errorField = document.getElementById(data.field);
            if (errorField) {
                errorField.classList.add('is-invalid');
                errorField.nextElementSibling.textContent = data.message;
            } else {
                showAlert(data.message);
            }
            return;
        }



        credentialsCardTitle.textContent = "Welcome, " + usernameInput.value + " " + userLastNameInput.value;
        toggleCards(personalInfoCard, credentialsCard);
        registerErrorAlert.classList.add('d-none');
    } catch (error) {
        console.error('Error:', error);
        showAlert('Server error, please try again later.');
    }
});

prevStepBtn.addEventListener('click', () => {

    toggleCards(credentialsCard, personalInfoCard);
});



credentialsCard.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validateStep(credentialsCard) || !passwordMatch(passwordInput, confirmPasswordInput)) {
        return;
    }
    try {
        const response = await fetch('/register/credentials-card', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                password: passwordInput.value,
                confirmPassword: confirmPasswordInput.value
            })
        });
        const data = await response.json();

        if (!response.ok) {
            if (response.status === 410) {
                showAlert(data.message);
                clearForm(personalInfoCard);
                clearForm(credentialsCard);
                toggleCards(credentialsCard, personalInfoCard);
                return;
            }
            if (response.status === 409) {
                clearForm(credentialsCard);
                toggleCards(credentialsCard, personalInfoCard);
                emailInput.classList.add('is-invalid');
                emailInput.nextElementSibling.textContent = data.message;
                return;
            }
            const errorField = document.getElementById(data.field);
            if (errorField) {
                errorField.classList.add('is-invalid');
                errorField.nextElementSibling.textContent = data.message;
            } else {
                showAlert(data.message);
            }
            return;
        }
        window.location.href = '/?registered=1';
    } catch (error) {
        console.error('Error:', error);
        showAlert('Server error, please try again later.');
    }


});

function passwordMatch(inputA, inputB) {
    const mismatch = inputA.value !== inputB.value;
    [inputA, inputB].forEach(input => input.classList.toggle('is-invalid', mismatch));
    return !mismatch;
}

function validateStep(stepElement) {
    const inputs = stepElement.querySelectorAll('input');
    let isStepValid = true;

    inputs.forEach(input => {
        if (!input.checkValidity()) {
            input.classList.add('is-invalid');
            isStepValid = false;
        } else {
            input.classList.remove('is-invalid');
        }
    });

    return isStepValid;
}

document.addEventListener('input', (event) => {
    if (event.target.matches('input, select, textarea')) {
        event.target.classList.remove('is-invalid');
        const feedback = event.target.nextElementSibling;
        if (feedback && feedback.classList.contains('invalid-feedback')) {
            feedback.textContent = feedback.dataset.defaultMessage;
        }
    }
});

function clearForm(container) {
    container.querySelectorAll('input').forEach(input => {
        input.value = '';
        input.classList.remove('is-invalid');
    });
}