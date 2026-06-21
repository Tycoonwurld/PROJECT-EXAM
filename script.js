let currentUnit = "C";
let currentWeatherData = null;
function convertTemperature(temp) {
  if (currentUnit === "C") {
    return `${Math.round(temp)}°C`;
  }

  return `${Math.round((temp * 9) / 5 + 32)}°F`;
}

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

const weatherIcon = document.getElementById("weatherIcon");

const forecastContainer = document.getElementById("forecastContainer");

const errorBox = document.getElementById("error");
const loading = document.getElementById("loading");

const historyButtons = document.getElementById("historyButtons");

/*
Get coordinates from city name
*/
async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;

  const response = await fetch(url);

  const data = await response.json();

  if (!data.results) {
    throw new Error("City not found");
  }

  return data.results[0];
}

/*
Fetch weather data
*/
async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

  const response = await fetch(url);

  return await response.json();
}

/*
Convert weather code
*/
function getWeatherDescription(code) {
  if (code === 0) {
    return ["Clear Sky", "☀️"];
  }

  if ([1, 2, 3].includes(code)) {
    return ["Partly Cloudy", "⛅"];
  }

  if ([45, 48].includes(code)) {
    return ["Foggy", "🌫️"];
  }

  if ([51, 53, 55].includes(code)) {
    return ["Drizzle", "🌦️"];
  }

  if ([61, 63, 65].includes(code)) {
    return ["Rain", "🌧️"];
  }

  if ([71, 73, 75].includes(code)) {
    return ["Snow", "❄️"];
  }

  if ([80, 81, 82].includes(code)) {
    return ["Rain Showers", "🌦️"];
  }

  if (code === 95) {
    return ["Thunderstorm", "⛈️"];
  }

  return ["Unknown", "🌤️"];
}

/*
Display current weather
*/
function displayCurrentWeather(data, city, country) {
  const weather = getWeatherDescription(data.current.weather_code);

  cityName.textContent = `${city}, ${country}`;

  temperature.textContent = convertTemperature(data.current.temperature_2m);

  description.textContent = weather[0];

  weatherIcon.textContent = weather[1];

  humidity.textContent = `${data.current.relative_humidity_2m}%`;

  wind.textContent = `${data.current.wind_speed_10m} km/h`;
}

/*
Display forecast
*/
function displayForecast(data) {
  forecastContainer.innerHTML = "";

  data.daily.time.forEach((day, index) => {
    const weather = getWeatherDescription(data.daily.weather_code[index]);

    const item = document.createElement("div");

    item.classList.add("forecast-item");

    const dayName = new Date(day).toLocaleDateString("en-US", {
      weekday: "long",
    });

    item.innerHTML = `
            <span>${dayName}</span>
            <span>${weather[1]}</span>
            <span>
                ${Math.round(data.daily.temperature_2m_max[index])}°
                /
                ${Math.round(data.daily.temperature_2m_min[index])}°
            </span>
        `;

    forecastContainer.appendChild(item);
  });
}

/*
Show error
*/
function showError(message) {
  errorBox.textContent = message;

  errorBox.classList.remove("hidden");
}

/*
Hide error
*/
function hideError() {
  errorBox.classList.add("hidden");
}

/*
Save search history
*/
function saveHistory(city) {
  let history = JSON.parse(localStorage.getItem("cities")) || [];

  history = history.filter((item) => item !== city);

  history.unshift(city);

  history = history.slice(0, 5);

  localStorage.setItem("cities", JSON.stringify(history));

  displayHistory();
}

/*
Display search history
*/
function displayHistory() {
  const history = JSON.parse(localStorage.getItem("cities")) || [];

  historyButtons.innerHTML = "";

  history.forEach((city) => {
    const btn = document.createElement("button");

    btn.className = "history-btn";

    btn.textContent = city;

    btn.addEventListener("click", () => {
      cityInput.value = city;

      handleSearch();
    });

    historyButtons.appendChild(btn);
  });
}

/*
Main search function
*/
async function handleSearch() {
  const city = cityInput.value.trim();

  if (!city) {
    return;
  }

  hideError();

  loading.classList.remove("hidden");

  try {
    const location = await getCoordinates(city);

    const weather = await getWeather(location.latitude, location.longitude);

    displayCurrentWeather(weather, location.name, location.country);

    displayForecast(weather);

    saveHistory(location.name);
  } catch (error) {
    showError(error.message);
  }

  loading.classList.add("hidden");
}

/*
Get user's location
*/
function getCurrentLocation() {
  if (!navigator.geolocation) {
    return;
  }

  navigator.geolocation.getCurrentPosition(async (position) => {
    const lat = position.coords.latitude;

    const lon = position.coords.longitude;

    const weather = await getWeather(lat, lon);

    cityName.textContent = "Current Location";

    displayCurrentWeather(weather, "Current Location", "");

    displayForecast(weather);
  });
}

searchBtn.addEventListener("click", handleSearch);

cityInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

displayHistory();
getCurrentLocation();
