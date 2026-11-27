
// ==========================================
// WildGuard - Donation Form Validation
// ==========================================


// Reuse Existing Validation Functions

import {
    validateName,
    validateEmail
} from "./validation.js";


// ==========================================
// Validate Donor Name
// ==========================================

export function validateDonorName(name) {

    if (name.trim().length > 80) {

        return "Name cannot exceed 80 characters.";

    }

    return validateName(name);

}


// ==========================================
// Validate Donor Mobile Number
// ==========================================

export function validateDonorMobile(mobile) {

    const value = mobile.trim();

    if (!value) {

        return "Please enter a sample mobile number.";

    }

    if (!/^[6-9]\d{9}$/.test(value)) {

        return "Enter a valid 10-digit Indian mobile number.";

    }

    return "";

}


// ==========================================
// Validate Donor Email
// ==========================================

export function validateDonorEmail(email) {

    if (email.trim().length > 120) {

        return "Email cannot exceed 120 characters.";

    }

    return validateEmail(email);

}


// ==========================================
// Validate Donation Category
// ==========================================

export function validateDonationCategory(
    categoryId,
    categories
) {

    const validCategory = categories.some(

        category => category.id === categoryId

    );

    if (!validCategory) {

        return "Please select a donation cause.";

    }

    return "";

}


// ==========================================
// Validate Payment Method
// ==========================================

export function validateDonationPayment(
    payment,
    paymentMethods
) {

    if (!Object.hasOwn(paymentMethods, payment)) {

        return "Please select a payment method.";

    }

    return "";

}
