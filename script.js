document.addEventListener('DOMContentLoaded', () => {
    const paymentForm = document.getElementById('paymentForm');
    const paymentStatusDiv = document.getElementById('paymentStatus');

    // IMPORTANT: REPLACE WITH YOUR ACTUAL PAYSTACK PUBLIC KEY
    // This key is safe to include in the front-end code.
    const PAYSTACK_PUBLIC_KEY = 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxx'; // <--- *** REPLACE THIS ***

    paymentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Basic Client-Side Validation
        if (!validateForm()) {
            return;
        }

        // 1. Collect form data
        const studentID = document.getElementById('studentID').value.trim();
        const studentName = document.getElementById('studentName').value.trim();
        const feeType = document.getElementById('feeType').value;
        const amount = document.getElementById('amount').value;
        const email = document.getElementById('email').value.trim();
        
        // Convert Naira (₦) amount to Kobo (for Paystack)
        const amountInKobo = amount * 100;

        // 2. Prepare metadata for transaction tracking
        // This metadata is CRUCIAL for T*i*p*F* to reconcile the payment
        const metadata = {
            custom_fields: [
                {
                    display_name: "Student ID",
                    variable_name: "student_id",
                    value: studentID
                },
                {
                    display_name: "Student Name",
                    variable_name: "student_name",
                    value: studentName
                },
                {
                    display_name: "Fee Type",
                    variable_name: "fee_type",
                    value: feeType
                }
            ],
            // Use your server endpoint for verification
            custom_reference: generateUniqueReference(studentID) 
        };

        // 3. Initialize Paystack Payment Handler
        const handler = PaystackPop.setup({
            key: PAYSTACK_PUBLIC_KEY,
            email: email,
            amount: amountInKobo,
            ref: metadata.custom_reference, 
            currency: 'NGN',
            metadata: metadata,
            callback: function(response){
                // Payment was successful (transaction is authorized)
                // NOW CALL YOUR SECURE SERVER-SIDE ENDPOINT FOR VERIFICATION
                verifyPaymentOnServer(response.reference);
            },
            onClose: function(){
                // User closed the payment modal
                displayStatus('Payment cancelled. Please try again.', 'error');
            }
        });

        handler.openIframe(); // Launch the payment modal
    });

    // --- Helper Functions ---

    function validateForm() {
        // Simple check for required fields and basic email validation
        if (!document.getElementById('email').checkValidity()) {
            displayStatus('Please enter a valid email address.', 'error');
            return false;
        }
        if (document.getElementById('feeType').value === "") {
             displayStatus('Please select a fee type.', 'error');
            return false;
        }
        if (document.getElementById('amount').value < 1000) {
             displayStatus('Please enter a valid amount (minimum ₦1,000).', 'error');
            return false;
        }
        displayStatus('', ''); // Clear previous status
        return true;
    }

    function generateUniqueReference(studentID) {
        // Generates a reference like: TIPF-1001-1703673600
        const timestamp = new Date().getTime();
        return `TIPF-${studentID.replace(/[^a-zA-Z0-9]/g, '')}-${timestamp}`;
    }

    function verifyPaymentOnServer(reference) {
        // !!! IMPORTANT: THIS SECTION MUST BE IMPLEMENTED ON A SECURE SERVER !!!

        displayStatus('Verifying payment... Please wait.', '');
        
        // This is a placeholder for an AJAX call to your backend server:
        // fetch('/api/verify-payment', { method: 'POST', body: JSON.stringify({ reference: reference }) })
        // .then(response => response.json())
        // .then(data => { ... })

        // SIMULATED successful verification for front-end demonstration:
        setTimeout(() => {
            // Your server confirms the payment key is valid and the amount is correct.
            displayStatus('Payment successful! Your fees have been credited. A receipt has been sent to your email.', 'success');
            // Optionally, reset the form: paymentForm.reset();
        }, 3000); 
    }

    function displayStatus(message, type) {
        paymentStatusDiv.textContent = message;
        paymentStatusDiv.className = 'status-message'; // Reset classes
        if (message) {
            paymentStatusDiv.style.display = 'block';
            if (type === 'success') {
                paymentStatusDiv.classList.add('success');
            } else if (type === 'error') {
                paymentStatusDiv.classList.add('error');
            }
        } else {
            paymentStatusDiv.style.display = 'none';
        }
    }
});