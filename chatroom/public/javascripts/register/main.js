/**
 * @file Two-step registration form: client-side validation, step switching and server error display.
 * @module register/main
 */

import { sendCredentials, sendPersonalInfo } from './api.js';

const personalInfoCard = document.getElementById('personalInfoCard');
const credentialsCard = document.getElementById('credentialsCard');
const prevStepBtn = document.getElementById('prevStepBtn');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const credentialsCardTitle = document.getElementById('credentialsCardTitle');
const usernameInput = document.getElementById('username');
const userLastNameInput = document.getElementById('userLastName');
const emailInput = document.getElementById('email');
const registerErrorAlert = document.getElementById('registerErrorAlert');
const registerErrorMessage = document.getElementById('registerErrorMessage');


document.querySelectorAll('.invalid-feedback').forEach(feedback => {
    feedback.dataset.defaultMessage = feedback.textContent;
});

/**
 * Hides one registration step and shows the other.
 *
 * @param {HTMLElement} elementToHide
 * @param {HTMLElement} elementToShow
 * @returns {void}
 */
function toggleCards(elementToHide, elementToShow) {
    elementToHide.classList.add('d-none');
    elementToShow.classList.remove('d-none');
}

/**
 * Shows a general (not field-specific) error message at the top of the form.
 *
 * @param {string} message
 * @returns {void}
 */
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
        const response = await sendPersonalInfo({email:emailInput.value,username:usernameInput.value,userLastName:userLastNameInput.value});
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
        const response = await sendCredentials({password:passwordInput.value,confirmPassword:confirmPasswordInput.value});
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
        window.location.href = '/';
    } catch (error) {
        console.error('Error:', error);
        showAlert('Server error, please try again later.');
    }


});

/**
 * Checks that two password inputs have the same value and marks both as invalid if not.
 *
 * @param {HTMLInputElement} inputA
 * @param {HTMLInputElement} inputB
 * @returns {boolean} True if the values match.
 */
function passwordMatch(inputA, inputB) {
    const mismatch = inputA.value !== inputB.value;
    [inputA, inputB].forEach(input => input.classList.toggle('is-invalid', mismatch));
    return !mismatch;
}

/**
 * Runs the browser's built-in validation on every input in a step and marks invalid ones.
 *
 * @param {HTMLElement} stepElement - The form (step) to validate.
 * @returns {boolean} True if all inputs are valid.
 */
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

/**
 * Clears all inputs in a form and removes their invalid state.
 *
 * @param {HTMLElement} container - The form to clear.
 * @returns {void}
 */
function clearForm(container) {
    container.querySelectorAll('input').forEach(input => {
        input.value = '';
        input.classList.remove('is-invalid');
    });
}