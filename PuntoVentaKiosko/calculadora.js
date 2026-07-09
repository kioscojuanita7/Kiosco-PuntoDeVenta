let display = document.getElementById('calc-display');
let currentInput = '';

function calcular(value) {
    if (value === '=') {
        try {
            currentInput = eval(currentInput).toString();
        } catch {
            currentInput = 'Error';
        }
    } else if (value === 'C') {
        currentInput = '';
    } else {
        currentInput += value;
    }
    display.value = currentInput;
}

document.addEventListener('keydown', function(event) {
    const key = event.key;
    if (/\d|[\+\-\*/\.]/.test(key)) {
        calcular(key);
    } else if (key === 'Enter') {
        calcular('=');
    } else if (key === 'Escape') {
        calcular('C');
    }
});
