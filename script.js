const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('from-currency');
const toSelect = document.getElementById('to-currency');
const swapBtn = document.getElementById('swap-btn');
const rateInfo = document.getElementById('rate-info');
const resultText = document.getElementById('result-text');

// Змінна для анімації обертання
let isRotated = false;

// Завантаження переліку валют
async function loadCurrencies() {
  try {
    rateInfo.textContent = 'Завантаження валют...';
    
    const response = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await response.json();
    const currencies = Object.keys(data.rates);

    fromSelect.innerHTML = '';
    toSelect.innerHTML = '';

    // Отримуємо і назви валют, і назви країн (регіонів)
    const currencyNames = new Intl.DisplayNames(['uk'], { type: 'currency' });
    const regionNames = new Intl.DisplayNames(['uk'], { type: 'region' });

    currencies.forEach(code => {
      let cName = '';
      let rName = '';

      // 1. Пробуємо назву валюти
      try {
        cName = currencyNames.of(code);
      } catch (e) {}

      // 2. Пробуємо назву країни за першими двома літерами коду (напр. CA -> Канада)
      try {
        rName = regionNames.of(code.slice(0, 2));
      } catch (e) {}

      let labelText = code;

      // Формуємо найповніший варіант, який вдалося знайти
      if (cName && cName.toLowerCase() !== code.toLowerCase()) {
        const formattedCurrency = cName.charAt(0).toUpperCase() + cName.slice(1);
        labelText = `${code} - ${formattedCurrency}`;
      } else if (rName) {
        labelText = `${code} - ${rName}`;
      }

      const option1 = document.createElement('option');
      option1.value = code;
      option1.textContent = labelText;
      if (code === 'USD') option1.selected = true;
      fromSelect.appendChild(option1);

      const option2 = document.createElement('option');
      option2.value = code;
      option2.textContent = labelText;
      if (code === 'UAH') option2.selected = true;
      toSelect.appendChild(option2);
    });

    convertCurrency();

  } catch (error) {
    rateInfo.textContent = 'Помилка завантаження списку валют';
    resultText.textContent = '---';
    console.error(error);
  }
}
// Конвертація
async function convertCurrency() {
  const amount = amountInput.value;
  const from = fromSelect.value;
  const to = toSelect.value;

  if (amount === '' || amount < 0) {
    resultText.textContent = '0.00';
    rateInfo.textContent = 'Введіть коректну суму';
    return;
  }

  try {
    rateInfo.textContent = 'Оновлення курсу...';

    const response = await fetch(`https://open.er-api.com/v6/latest/${from}`);
    const data = await response.json();
    const rate = data.rates[to];

    const convertedAmount = amount * rate;
    resultText.textContent = `${convertedAmount.toFixed(2)} ${to}`;
    rateInfo.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;

  } catch (error) {
    rateInfo.textContent = 'Помилка завантаження курсів';
    resultText.textContent = '---';
    console.error(error);
  }
}

// Кнопка SWAP (зараз повністю робоча та плавна)
swapBtn.addEventListener('click', () => {
  // 1. Анімація повороту
  isRotated = !isRotated;
  if (isRotated) {
    swapBtn.classList.add('rotated');
  } else {
    swapBtn.classList.remove('rotated');
  }

  // 2. Обмін значеннями
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;

  // 3. Перерахунок
  convertCurrency();
});

// Події зміни полів
amountInput.addEventListener('input', convertCurrency);
fromSelect.addEventListener('change', convertCurrency);
toSelect.addEventListener('change', convertCurrency);

// Старт проєкту
loadCurrencies();