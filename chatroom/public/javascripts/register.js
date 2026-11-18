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



function toggleCards(elementToHide, elementToShow) {
  elementToHide.classList.add('d-none');
  elementToShow.classList.remove('d-none');
}

nextStepBtn.addEventListener('click', () => {
    if (!validateStep(personalInfoCard)) {
        return;
    }
    credentialsCardTitle.textContent ="Welcome, " + usernameInput.value + " " + userLastNameInput.value;
    toggleCards(personalInfoCard, credentialsCard);
});

prevStepBtn.addEventListener('click', () => {
 
  toggleCards(credentialsCard, personalInfoCard);
});



credentialsCard.addEventListener('submit', (event) => {
    event.preventDefault(); 
    if (!validateStep(credentialsCard) || !passwordMatch(passwordInput, confirmPasswordInput)) {
        return;}
        else{
            event.target.submit();
        }
    });

function passwordMatch(inputA, inputB) {
    const match = inputA.value !== inputB.value;
    [inputA, inputB].forEach(input => input.classList.toggle('is-invalid', match));
   return !match;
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
  }
});