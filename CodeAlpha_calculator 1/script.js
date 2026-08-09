document.addEventListener('DOMContentLoaded', () => {
    const expressionDisplay = document.getElementById('expression');
    const resultDisplay = document.getElementById('result');
    const buttons = document.querySelectorAll('.btn');

    let currentInput = '';

    // Handle Button Clicks
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const value = button.getAttribute('data-value');
            const action = button.getAttribute('data-action');

            if (action === 'clear') {
                clearAll();
            } else if (action === 'delete') {
                deleteLastChar();
            } else if (action === 'calculate') {
                evaluateResult(true);
            } else if (value) {
                appendCharacter(value);
            }
        });
    });

    // Handle Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
            appendCharacter(e.key);
        } else if (['+', '-', '*', '/', '%'].includes(e.key)) {
            appendCharacter(e.key);
        } else if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            evaluateResult(true);
        } else if (e.key === 'Backspace') {
            deleteLastChar();
        } else if (e.key === 'Escape') {
            clearAll();
        }
    });

    function appendCharacter(char) {
        const operators = ['+', '-', '*', '/', '%'];
        const lastChar = currentInput.slice(-1);

        // Prevent consecutive operators
        if (operators.includes(char) && operators.includes(lastChar)) {
            currentInput = currentInput.slice(0, -1) + char;
        } else {
            currentInput += char;
        }

        expressionDisplay.textContent = formatDisplay(currentInput);
        evaluateRealtime();
    }

    function clearAll() {
        currentInput = '';
        expressionDisplay.textContent = '';
        resultDisplay.textContent = '0';
    }

    function deleteLastChar() {
        currentInput = currentInput.slice(0, -1);
        expressionDisplay.textContent = formatDisplay(currentInput);
        evaluateRealtime();
    }

    function evaluateRealtime() {
        if (!currentInput) {
            resultDisplay.textContent = '0';
            return;
        }

        try {
            // Safe evaluation without standard direct dynamic execution
            const sanitized = sanitizeInput(currentInput);
            if (sanitized && !isNaN(sanitized.slice(-1))) {
                const val = Function(`'use strict'; return (${sanitized})`)();
                resultDisplay.textContent = Number.isFinite(val) ? cleanNumber(val) : 'Error';
            }
        } catch {
            // Silently wait for user to finish complete math expression
        }
    }

    function evaluateResult(isFinal = false) {
        try {
            const sanitized = sanitizeInput(currentInput);
            if (!sanitized) return;

            const val = Function(`'use strict'; return (${sanitized})`)();

            if (!Number.isFinite(val)) {
                resultDisplay.textContent = 'Cannot divide by 0';
                return;
            }

            const formattedResult = cleanNumber(val);
            resultDisplay.textContent = formattedResult;

            if (isFinal) {
                currentInput = formattedResult.toString();
                expressionDisplay.textContent = '';
            }
        } catch {
            resultDisplay.textContent = 'Error';
        }
    }

    function sanitizeInput(str) {
        // Replaces screen operators with valid JS math syntax
        return str.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    }

    function formatDisplay(str) {
        return str.replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/\+/g, ' + ').replace(/-/g, ' − ');
    }

    function cleanNumber(num) {
        // Avoid floating point precision issues (e.g., 0.1 + 0.2 = 0.30000000000000004)
        return Math.round(num * 1e10) / 1e10;
    }
});