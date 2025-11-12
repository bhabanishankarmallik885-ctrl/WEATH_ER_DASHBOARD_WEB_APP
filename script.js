const apiKey = 'fca770517af3a98fade706d648901a98'; 

const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const errorMessage = document.getElementById('error-message');
const weatherData = document.getElementById('weather-data');
const forecastSection = document.getElementById('forecast-section');


async function getCityWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Error fetching ${city}`);
  const data = await response.json();
  return {
    name: data.name,
    temp: data.main.temp,
    humidity: data.main.humidity,
    condition: data.weather[0].description
  };
}



searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (!city) return;

  getWeather(city);
});

function getWeather(city) {
  const currentURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  fetch(currentURL)
    .then(res => {
      if (!res.ok) throw new Error('City not found');
      return res.json();
    })
    .then(data => {
      displayCurrentWeather(data);
      errorMessage.classList.add('hidden');
      return fetch(forecastURL);
    })
    .then(res => res.json())
    .then(data => displayForecast(data))
    .catch(() => {
      errorMessage.classList.remove('hidden');
      weatherData.classList.add('hidden');
      forecastSection.classList.add('hidden');
    });
}

function displayCurrentWeather(data) {
  document.getElementById('city-name').textContent = data.name;
  document.getElementById('date').textContent = new Date().toLocaleDateString();
  document.getElementById('temp').textContent = Math.round(data.main.temp);
  document.getElementById('condition').textContent = data.weather[0].description;
  document.getElementById('humidity').textContent = data.main.humidity;
  document.getElementById('wind-speed').textContent = data.wind.speed;
  document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  weatherData.classList.remove('hidden');
}

function displayForecast(data) {
  const forecastCards = document.getElementById('forecast-cards');
  forecastCards.innerHTML = '';

  const dailyData = {};

  data.list.forEach(item => {
    const date = item.dt_txt.split(' ')[0];
    if (!dailyData[date] && item.dt_txt.includes('12:00:00')) {
      dailyData[date] = item;
    }
  });

  Object.values(dailyData).slice(0, 5).forEach(day => {
    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
      <h4>${new Date(day.dt_txt).toLocaleDateString()}</h4>
      <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="icon" />
      <p>${Math.round(day.main.temp)}°C</p>
      <p>${day.weather[0].main}</p>
    `;
    forecastCards.appendChild(card);
  });

  forecastSection.classList.remove('hidden');
}

document.getElementById("compareBtn").addEventListener("click", async () => {
  const city1 = document.getElementById("city1").value.trim();
  const city2 = document.getElementById("city2").value.trim();
  const city3 = document.getElementById("city3").value.trim();

  const cities = [city1, city2, city3].filter(Boolean);
  const resultsContainer = document.getElementById("comparisonResults");
  resultsContainer.innerHTML = "<p>Loading...</p>";

  try {
    const weatherData = await Promise.all(cities.map(getCityWeather));

    let tableHTML = `
      <table border="1" cellspacing="0" cellpadding="8">
        <tr><th>City</th><th>Temperature (°C)</th><th>Humidity (%)</th><th>Condition</th></tr>
    `;
    weatherData.forEach(city => {
      tableHTML += `
        <tr>
          <td>${city.name}</td>
          <td>${city.temp}</td>
          <td>${city.humidity}</td>
          <td>${city.condition}</td>
        </tr>
      `;
    });
    tableHTML += `</table>`;
    resultsContainer.innerHTML = tableHTML;

  } catch (error) {
    resultsContainer.innerHTML = `<p style="color:red;">${error.message}</p>`;
  }
});
const ctx = document.getElementById('comparisonChart');
const temps = weatherData.map(city => city.temp);
const labels = weatherData.map(city => city.name);

new Chart(ctx, {
  type: 'bar',
  data: {
    labels,
    datasets: [{
      label: 'Temperature (°C)',
      data: temps,
      backgroundColor: 'rgba(75, 192, 192, 0.6)'
    }]
  }
});

