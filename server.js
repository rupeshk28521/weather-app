
const cityInput = document.getElementById("city");
const message = document.getElementById("message");

function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code))
    return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌡️";
}

function getDescription(code) {
  if (code === 0) return "Clear Sky";
  if (code <= 2) return "Partly Cloudy";
  if (code === 3) return "Cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if (code >= 51 && code <= 67) return "Rainy";
  if (code >= 71 && code <= 86) return "Snowy";
  if (code >= 95) return "Thunderstorm";
  return "Weather Update";
}

async function getWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    message.textContent = "Please enter a city name.";
    return;
  }

  message.textContent = "Loading weather...";
  document.getElementById("weather").hidden = true;

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    if (!geoResponse.ok) throw new Error("Location service error");

    const geoData = await geoResponse.json();

    if (!geoData.results || !geoData.results.length) {
      throw new Error("City not found!");
    }

    const place = geoData.results[0];
    const { latitude, longitude, name, country } = place;

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
    );

    if (!weatherResponse.ok) throw new Error("Weather service error");

    const data = await weatherResponse.json();
    const current = data.current;

    document.getElementById("cityName").textContent =
      `${name}, ${country}`;

    document.getElementById("icon").textContent =
      getWeatherIcon(current.weather_code);

    document.getElementById("temperature").textContent =
      `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("description").textContent =
      getDescription(current.weather_code);

    document.getElementById("humidity").textContent =
      `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
      `${current.wind_speed_10m} km/h`;

    const forecast = document.getElementById("forecast");
    forecast.innerHTML = "";

    data.daily.time.forEach((date, index) => {
      const card = document.createElement("div");
      card.className = "forecast-card";

      const day = new Date(date + "T12:00:00")
        .toLocaleDateString("en", { weekday: "short" });

      const icon = getWeatherIcon(
        data.daily.weather_code[index]
      );

      card.innerHTML = `
        <p>${day}</p>
        <div class="icon">${icon}</div>
        <p>${Math.round(data.daily.temperature_2m_max[index])}°</p>
        <p>${Math.round(data.daily.temperature_2m_min[index])}°</p>
      `;

      forecast.appendChild(card);
    });

    document.getElementById("weather").hidden = false;
    message.textContent = "";

  } catch (error) {
    message.textContent = error.message ||
      "Unable to fetch weather. Try again.";
  }
}

cityInput.addEventListener("keydown", event => {
  if (event.key === "Enter") getWeather();
});
