(() => {
  'use strict';

  const heightInput = document.getElementById('user-height');
  const chestInput = document.getElementById('user-chest');
  const fitSelect = document.getElementById('fit-preference');
  const shrinkageCheckbox = document.getElementById('shrinkage-opt');
  const resultOutput = document.getElementById('recommended-size');
  const heightError = document.getElementById('error-height');
  const chestError = document.getElementById('error-chest');

  // Захист від відсутності DOM-елементів на сторінці
  if (!heightInput || !chestInput || !fitSelect || !shrinkageCheckbox || !resultOutput) {
    return;
  }

  const VALID_FITS = {
    slim: { offset: -2, label: 'Приталена посадка' },
    regular: { offset: 0, label: 'Класична посадка' },
    oversize: { offset: 6, label: 'Вільна посадка Oversize' }
  };

  function setFieldError(inputEl, errorEl, message) {
    if (!errorEl) return;
    if (message) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      inputEl.classList.add('border-red-500', 'focus:ring-red-500');
      inputEl.classList.remove('border-stone-300');
      inputEl.setAttribute('aria-invalid', 'true');
    } else {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      inputEl.classList.remove('border-red-500', 'focus:ring-red-500');
      inputEl.classList.add('border-stone-300');
      inputEl.setAttribute('aria-invalid', 'false');
    }
  }

  function validateNumber(rawValue, min, max, fieldName) {
    const trimmed = String(rawValue ?? '').trim();
    if (trimmed === '') {
      return { valid: false, error: `Введіть ${fieldName} від ${min} до ${max} см.` };
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || Number.isNaN(num)) {
      return { valid: false, error: `Некоректне значення для поля «${fieldName}».` };
    }
    if (!Number.isInteger(num)) {
      return { valid: false, error: `Вкажіть ціле число від ${min} до ${max} см.` };
    }
    if (num < min || num > max) {
      return { valid: false, error: `Допустимий діапазон: ${min}–${max} см.` };
    }
    return { valid: true, value: num };
  }

  function getSizeLabel(effectiveChest, height) {
    let size = 'M (48)';
    if (effectiveChest < 88) size = 'XS (44)';
    else if (effectiveChest < 94) size = 'S (46)';
    else if (effectiveChest < 100) size = 'M (48)';
    else if (effectiveChest < 106) size = 'L (50)';
    else if (effectiveChest < 114) size = 'XL (52)';
    else size = 'XXL (54)';

    // Корекція на високий зріст (від 188 см)
    if (height >= 188 && size === 'XS (44)') size = 'S (46)';
    if (height >= 192 && size === 'S (46)') size = 'M (48)';

    return size;
  }

  function calculateSize() {
    const heightCheck = validateNumber(heightInput.value, 140, 220, 'зріст');
    const chestCheck = validateNumber(chestInput.value, 70, 150, 'обхват грудей');

    setFieldError(heightInput, heightError, heightCheck.valid ? '' : heightCheck.error);
    setFieldError(chestInput, chestError, chestCheck.valid ? '' : chestCheck.error);

    if (!heightCheck.valid || !chestCheck.valid) {
      resultOutput.textContent = 'Перевірте коректність введених параметрів';
      return;
    }

    const fitKey = Object.prototype.hasOwnProperty.call(VALID_FITS, fitSelect.value)
      ? fitSelect.value
      : 'regular';
    const fitConfig = VALID_FITS[fitKey];
    const shrinkageBonus = shrinkageCheckbox.checked ? 2 : 0;

    const effectiveChest = chestCheck.value + fitConfig.offset + shrinkageBonus;
    const size = getSizeLabel(effectiveChest, heightCheck.value);

    resultOutput.textContent = `${size} — ${fitConfig.label}`;
  }

  heightInput.addEventListener('input', calculateSize);
  chestInput.addEventListener('input', calculateSize);
  fitSelect.addEventListener('change', calculateSize);
  shrinkageCheckbox.addEventListener('change', calculateSize);

  calculateSize();
})();