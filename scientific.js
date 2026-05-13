// index.js — attach listeners (no globals needed for inline handlers)
console.log('index.js loaded');

const display = document.getElementById('display');
const buttons = document.getElementById('buttons');

if (!display) console.error('display element not found!');
if (!buttons) console.error('buttons container not found!');

function appendToDisplay(text) {
  display.value += text;
}

function clearDisplay() {
  display.value = '';
}

function deleteLast() {
  display.value = display.value.slice(0, -1);
}

function prepareExpression(input) {
  let expr = input.replace(/÷/g, '/').replace(/×/g, '*').replace(/%/g, '/100');
  expr = expr.replace(/\bpi\b/gi, `(${Math.PI}) `).replace(/\be\b/gi, `(${Math.E}) `);
  // simple function mapping for sin/cos/tan in radians by default
  expr = expr.replace(/\bsin\(/gi, 'Math.sin(')
             .replace(/\bcos\(/gi, 'Math.cos(')
             .replace(/\btan\(/gi, 'Math.tan(')
             .replace(/\bln\(/gi, 'Math.log(')
             .replace(/\blog\(/gi, 'Math.log10(')
             .replace(/\bsqrt\(/gi, 'Math.sqrt(')
             .replace(/\babs\(/gi, 'Math.abs(')
             .replace(/\bexp\(/gi, 'Math.exp(');
  expr = expr.replace(/\^/g, '');
  return expr;
}

function calculate() {
  const raw = display.value.trim();
  if (!raw) return;
  const prepared = prepareExpression(raw);
  try {
    // Use Function instead of eval but still careful
    const result = Function('"use strict"; return (' + prepared + ')')();
    display.value = (typeof result === 'number' && !Number.isInteger(result))
      ? parseFloat(result.toPrecision(12)).toString()
      : String(result);
  } catch (err) {
    console.error('calc error:', err);
    display.value = 'Error';
  }
}

// Attach a single event handler to the container (delegation)
buttons.addEventListener('click', (ev) => {
  const btn = ev.target.closest('button');
  if (!btn) return;
  // Debug log so you can see clicks in Console
  console.log('button clicked:', btn.dataset);

  if (btn.dataset.action === 'clear') {
    clearDisplay();
    return;
  }
  if (btn.dataset.action === 'del') {
    deleteLast();
    return;
  }
  if (btn.dataset.action === 'calc') {
    calculate();
    return;
  }
  if (btn.dataset.value) {
    // value can be numbers, operators, pi, e, etc.
    appendToDisplay(btn.dataset.value);
    return;
  }
  if (btn.dataset.fn) {
    // functions: append function name + '('
    appendToDisplay(btn.dataset.fn + '(');
  }
});

// Basic keyboard support
document.addEventListener('keydown', (e) => {
  if (/^[0-9]$/.test(e.key) || e.key === '.' ) {
    appendToDisplay(e.key);
  } else if (['+','-','*','/','(',')','%','^'].includes(e.key)) {
    appendToDisplay(e.key);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    calculate();
  } else if (e.key === 'Backspace') {
    deleteLast();
  } else if (e.key === 'Escape') {
    clearDisplay();
  }
});