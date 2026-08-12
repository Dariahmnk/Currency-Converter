// 1. Отримуємо елементи з DOM
const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('from-currency');
const toSelect = document.getElementById('to-currency');
const swapBtn = document.getElementById('swap-btn');
const rateInfo = document.getElementById('rate-info');
const resultText = document.getElementById('result-text');

// Функція для завантаження всіх доступних валют із сервера
async function loadCurrencies() {
  try {
    rateInfo.textContent = 'Завантаження валют...';
    
    const response = await fetch('https://open.er-api.com/v6/latest/USD');
    const data = await response.json();
    const currencies = Object.keys(data.rates);

    fromSelect.innerHTML = '';
    toSelect.innerHTML = '';

    const currencyNames = new Intl.DisplayNames(['uk'], { type: 'currency' });

    currencies.forEach(code => {

      let name = '';
      try {
        name = currencyNames.of(code);
      } catch (e) {
        name = ''; 
      }

    
      const labelText = name ? `${code} - ${name}` : code;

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

loadCurrencies();

// 2. Функція для отримання курсу та розрахунку
async function convertCurrency() {
  const amount = amountInput.value;
  const from = fromSelect.value;
  const to = toSelect.value;

  // Якщо сума порожня або від'ємна
  if (amount === '' || amount < 0) {
    resultText.textContent = '0.00';
    rateInfo.textContent = 'Введіть коректну суму';
    return;
  }

  try {
    rateInfo.textContent = 'Оновлення курсу...';

    // Робимо запит до API залежно від обраної базової валюти (from)
    const response = await fetch(`https://open.er-api.com/v6/latest/${from}`);
    const data = await response.json();

    // Запитане API повертає об'єкт data.rates із всіма курсами
    const rate = data.rates[to];

    
    const convertedAmount = amount * rate ;
    resultText.textContent = `${convertedAmount.toFixed(2)} ${to}` ;   


    // Виводимо інформацію про 1 одиницю валюти
    rateInfo.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;

  } catch (error) {
    rateInfo.textContent = 'Помилка завантаження курсів';
    resultText.textContent = '---';
    console.error(error);
  }
}

swapBtn.addEventListener('click', () => {
  // 1. Додаємо клас анімації
  swapBtn.classList.add('rotating');

  // 2. Робимо саму логіку обміну (тимчасова змінна)
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;
  convertCurrency();

  // 3. ХАК: Прибираємо клас анімації через 400мс (коли анімація закінчиться),
  // щоб наступного разу її можна було запустити знову.
  setTimeout(() => {
    swapBtn.classList.remove('rotating');
  }, 400); // 400мс = 0.4s (як у CSS)
});


// 3. Слухачі подій для автоматичного перерахунку при зміні даних
amountInput.addEventListener('input', convertCurrency);
fromSelect.addEventListener('change', convertCurrency);
toSelect.addEventListener('change', convertCurrency);

// Перший автоматичний виклик при завантаженні сторінки
loadCurrencies();