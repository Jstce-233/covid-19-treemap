
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contact-form');
    const messageDiv = document.getElementById('message');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();  // Stop the form from refreshing the page

        // Get form data
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const message = document.getElementById('message-text').value;

        try {
            // Send data to Flask
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    message: message
                })
            });

            const result = await response.json();

            if (result.success) {
                // Show success message
                messageDiv.textContent = result.message;
                messageDiv.className = 'success';
                
                // Clear the form
                form.reset();
                
                // Hide the message after 5 seconds
                setTimeout(() => {
                    messageDiv.className = '';
                }, 5000);
            } else {
                // Show error message
                messageDiv.textContent = result.message;
                messageDiv.className = 'error';
            }
        } catch (error) {
            messageDiv.textContent = 'Error sending message: ' + error.message;
            messageDiv.className = 'error';
        }
    });
});