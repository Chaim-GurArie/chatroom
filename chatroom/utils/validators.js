const validator = require('validator');

function validatePersonalInfo({ email, username, userLastName }) {

  if (!validator.isEmail(email) || !validator.isLength(email, { max: 32 })) {
    return { field: 'email', message: 'Invalid email address.' };
  }

  if (!isValidEnglishName(username)) {
    return { field: 'username', message: 'Invalid username.' };
  }
  if (!isValidEnglishName(userLastName)) {
    return { field: 'userLastName', message: 'Invalid last name.' };
  }
  return null;
}

function isValidEnglishName(value) {
  return validator.isAlpha(value, 'en-US') && validator.isLength(value, { min: 3, max: 32 });
}

function validatePassword({ password, confirmPassword }) {
  if (!isValidPassword(password)) {
    return { field: 'password', message: 'Invalid password.' };
  }
  if (!isValidPassword(confirmPassword)) {
    return { field: 'confirmPassword', message: 'Invalid password.' };
  }
  if (password !== confirmPassword) {
    return { field: 'confirmPassword', message: 'Passwords do not match.' };
  }
}

function isValidPassword(value) {
  return validator.isLength(value, { min: 6, max: 32 }) &&
    validator.isStrongPassword(value, {
      minLength: 6,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1
    });
}

function isValidEmail(value) {
  return validator.isEmail(value) && validator.isLength(value, { max: 32 });
}



module.exports = { validatePersonalInfo, validatePassword, isValidEmail};
