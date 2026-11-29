/**
 * @file Server-side input validation for registration and login.
 */

const validator = require('validator');

/**
 * Validates registration step 1 fields.
 *
 * @param {Object} info
 * @param {string} info.email - Valid email, up to 32 characters.
 * @param {string} info.username - English letters only, 3-32 characters.
 * @param {string} info.userLastName - English letters only, 3-32 characters.
 * @returns {{field: string, message: string}|null} The first error found, or null if all fields are valid.
 */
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

/**
 * Checks that a name contains English letters only and is 3-32 characters long.
 *
 * @param {string} value
 * @returns {boolean}
 */
function isValidEnglishName(value) {
  return validator.isAlpha(value, 'en-US') && validator.isLength(value, { min: 3, max: 32 });
}

/**
 * Validates registration step 2 fields.
 *
 * @param {Object} credentials
 * @param {string} credentials.password
 * @param {string} credentials.confirmPassword - Must match `password`.
 * @returns {{field: string, message: string}|undefined} The first error found, or undefined if valid.
 */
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

/**
 * Checks that a password is 6-32 characters and contains at least one lowercase letter,
 * one uppercase letter, one number and one symbol.
 *
 * @param {string} value
 * @returns {boolean}
 */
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

/**
 * Checks that a value is a valid email address of up to 32 characters.
 *
 * @param {string} value
 * @returns {boolean}
 */
function isValidEmail(value) {
  return validator.isEmail(value) && validator.isLength(value, { max: 32 });
}



module.exports = { validatePersonalInfo, validatePassword, isValidEmail};
