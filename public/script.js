// ⚙️ UPDATE THIS with your Render backend URL after deployment
const BACKEND_URL = 'https://YOUR-RENDER-APP-NAME.onrender.com';

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const sourceText = document.getElementById('source-text');
    const resultText = document.getElementById('result-text');
    const languageSelect = document.getElementById('language-select');
    const correctBtn = document.getElementById('correct-btn');
    const copyBtn = document.getElementById('copy-btn');
    const charCount = document.getElementById('char-count');
    const statusOverlay = document.getElementById('status-overlay');
    const toast = document.getElementById('toast');

    // --- State ---
    let isCorrecting = false;

    // --- Event Listeners ---

    // Character limit & word count
    sourceText.addEventListener('input', () => {
        const textLength = sourceText.value.length;
        charCount.textContent = `${textLength} characters`;

        if (textLength > 0) {
            correctBtn.disabled = false;
        } else {
            correctBtn.disabled = true;
            resultText.value = '';
            statusOverlay.classList.remove('hidden');
        }
    });

    // Correct Text action
    correctBtn.addEventListener('click', async () => {
        const text = sourceText.value.trim();
        const language = languageSelect.value;

        if (!text || isCorrecting) return;

        // Set Loading State
        setLoadingState(true);

        try {
            // Call Backend API on Render
            const response = await fetch(`${BACKEND_URL}/api/correct`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text, language })
            });


            if (!response.ok) {
                throw new Error(`Server responded with ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error);
            }

            // Display result
            displayResult(data.correctedText);

        } catch (error) {
            console.error('API Error:', error);
            showErrorState(error.message || 'An error occurred while correcting your text.');
        } finally {
            // Reset Loading State
            setLoadingState(false);
        }
    });

    // Copy to Clipboard action
    copyBtn.addEventListener('click', () => {
        if (!resultText.value) return;

        navigator.clipboard.writeText(resultText.value).then(() => {
            showToast();
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    });

    // --- Helper Functions ---

    function setLoadingState(isLoading) {
        isCorrecting = isLoading;
        correctBtn.disabled = isLoading;

        if (isLoading) {
            correctBtn.classList.add('btn-loading');
            statusOverlay.classList.add('hidden');
            resultText.value = '';
        } else {
            correctBtn.classList.remove('btn-loading');
        }
    }

    function displayResult(text) {
        resultText.value = '';
        statusOverlay.classList.add('hidden');

        // Typing effect for the result
        let i = 0;
        const speed = 10; // ms per character

        function typeWriter() {
            if (i < text.length) {
                resultText.value += text.charAt(i);
                i++;
                setTimeout(typeWriter, speed);
            }
        }

        typeWriter();
    }

    function showErrorState(message) {
        // Simple alert for now, could be enhanced with an in-UI error banner
        alert(`Error: ${message}`);
        statusOverlay.classList.remove('hidden');
    }

    function showToast() {
        toast.classList.remove('hidden');
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 300); // Wait for transition to finish
        }, 2000);
    }

    // Initial State Check
    if (sourceText.value.length === 0) {
        correctBtn.disabled = true;
    }
});
