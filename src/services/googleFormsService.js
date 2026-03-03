/**
 * Service to submit feedback directly to a Google Form
 * config/googleForms.js should contain the specific IDs
 */

// Extracted from user link: 
// https://docs.google.com/forms/d/e/1FAIpQLSeovJh2iWKrD2s9TFS8zZ40z6Sa0PgDh_1Y91kWUI_p0o4D5g/viewform?usp=pp_url&entry.844843828=Yes&entry.246534274=COMMENT

export const GOOGLE_FORM_CONFIG = {
    FORM_ID: '1FAIpQLSeovJh2iWKrD2s9TFS8zZ40z6Sa0PgDh_1Y91kWUI_p0o4D5g',
    ENTRY_IDS: {
        PROJECT_NAME: null, // User indicated no specific field for this
        IS_HELPFUL: 'entry.844843828',
        COMMENT: 'entry.246534274',
        EMAIL: 'entry.817982970' // Manual "Email" question (Optional)
    }
};

/**
 * Submits feedback to the Google Form
 * @param {Object} data
 * @param {string} data.projectName - Name of the project (or "Generic App Feedback")
 * @param {boolean|null} data.isHelpful - true for thumbs up, false for thumbs down
 * @param {string} data.comment - User comment
 * @param {string} data.email - User email (optional)
 * @returns {Promise<void>}
 */
export const submitFeedbackToGoogleForms = async (data) => {
    const formUrl = `https://docs.google.com/forms/d/e/${GOOGLE_FORM_CONFIG.FORM_ID}/formResponse`;
    const formData = new FormData();

    // 1. Is Helpful?
    if (data.isHelpful !== null && data.isHelpful !== undefined) {
        formData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.IS_HELPFUL, data.isHelpful ? 'Yes' : 'No');
    }

    // 2. Comment & Project Name
    // Since there is no dedicated Project Name field, we append it to the comment
    let finalComment = data.comment || '';
    if (data.projectName) {
        const projectPrefix = `[Project: ${data.projectName}]`;
        // Put project name at the start for visibility
        finalComment = finalComment ? `${projectPrefix}\n\n${finalComment}` : projectPrefix;
    }

    if (GOOGLE_FORM_CONFIG.ENTRY_IDS.COMMENT) {
        formData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.COMMENT, finalComment);
    }

    // 3. Email Address (Manual Field)
    if (data.email && GOOGLE_FORM_CONFIG.ENTRY_IDS.EMAIL) {
        formData.append(GOOGLE_FORM_CONFIG.ENTRY_IDS.EMAIL, data.email);
    }

    try {
        // Mode 'no-cors' is required for Google Forms
        // We won't get a readable response to check success, but it allows the submission
        await fetch(formUrl, {
            method: 'POST',
            mode: 'no-cors',
            body: formData
        });
        console.log('[GoogleForms] Feedback submitted successfully');
        return true;
    } catch (error) {
        console.error('[GoogleForms] Feedback submission failed', error);
        return false;
    }
};
