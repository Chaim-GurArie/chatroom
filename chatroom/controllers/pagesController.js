/**
 * @file Controller for static informational pages (e.g. the accessibility statement).
 * @module controllers/pagesController
 */

/**
 * Renders the accessibility statement page.
 * Public page: available to both guests and logged-in users.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @returns {void}
 */
function showAccessibility(req, res) {
    res.render('accessibility', { title: 'Accessibility Statement' });
}

module.exports = { showAccessibility };
