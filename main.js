const cities = {
    barcelona: { name: "Barcelona", country: "Espanya", lat: 41.3874, lon: 2.1686, currency: "EUR" },
    london: { name: "London", country: "Regne Unit", lat: 51.5085, lon: -0.1257, currency: "GBP" },
    paris: { name: "Paris", country: "França", lat: 48.8534, lon: 2.3488, currency: "EUR" },
    new_york: { name: "New York", country: "EUA", lat: 40.7143, lon: -74.006, currency: "USD" },
    tokyo: { name: "Tokyo", country: "Japó", lat: 35.6895, lon: 139.6917, currency: "JPY" }
};

const fallbackRates = { "GBP": 0.84, "USD": 1.09, "JPY": 164.50, "EUR": 1 };

const selector = document.getElementById('city-selector');
const dashboard = document.getElementById('dashboard');

selector.addEventListener('change', async () => {
    const city = cities[selector.value];
    if (!city) return;

    dashboard.classList.remove('hidden');
    document.getElementById('summary-temp').textContent = "--";
    document.getElementById('weather-temp').textContent = "--";
    document.getElementById('weather-rain-prob').textContent = "Carregant...";
    document.getElementById('travel-message').textContent = "Actualitzant recomanacions...";

    document.getElementById('summary-city').textContent = city.name;
    document.getElementById('summary-country').textContent = city.country;
    document.getElementById('summary-currency').textContent = city.currency;
    if(document.getElementById('target-currency')) {
        document.getElementById('target-currency').textContent = city.currency;
    }

    updateWeatherData(city);
});

async function updateWeatherData(city) {
    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&hourly=precipitation_probability`);
        if (!response.ok) throw new Error("Error API Temps");
        
        const data = await response.json();
        const temp = data.current_weather.temperature;
        const rainProb = data.hourly.precipitation_probability[0] || 0;

        document.getElementById('summary-temp').textContent = temp;
        document.getElementById('weather-temp').textContent = temp;

        let rainEmoji = "☀️";
        let rainStatus = "Sense pluja";
        if (rainProb > 20 && rainProb <= 50) { rainEmoji = "⛅"; rainStatus = "Possible pluja"; }
        if (rainProb > 50) { rainEmoji = "🌧️"; rainStatus = "Probable pluja"; }
        
        document.getElementById('weather-rain-prob').textContent = `${rainEmoji} ${rainProb}% - ${rainStatus}`;

        const msg = (temp < 15) ? `Fa fred a ${city.name}, agafa una jaqueta!` : `Fa bon temps a ${city.name} per passejar.`;
        document.getElementById('travel-message').textContent = `💡 Consell: ${msg}`;

    } catch (error) {
        console.error("Error al carregar el temps:", error);
        document.getElementById('weather-rain-prob').textContent = "⚠️ Error al carregar el temps.";
    }
}

document.getElementById('convert-btn').addEventListener('click', async () => {
    const input = document.getElementById('eur-input');
    const amount = input.value;
    const city = cities[selector.value];
    const resultBox = document.getElementById('conversion-result');

    if (!amount || amount <= 0 || !city) return;

    if (city.currency === "EUR") {
        resultBox.innerHTML = `<strong>${amount} EUR</strong> equivalen a <strong>${amount} EUR</strong>`;
        return;
    }

    try {
        resultBox.textContent = "⏳ Consultant...";
        const response = await fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=EUR&to=${city.currency}`);
        
        if (!response.ok) throw new Error("API Moneda Offline");

        const data = await response.json();
        const converted = data.rates[city.currency];
        resultBox.innerHTML = `<strong>${amount} EUR</strong> = <strong>${converted.toFixed(2)} ${city.currency}</strong>`;

    } catch (err) {
        const rate = fallbackRates[city.currency] || 1;
        const fallbackValue = (amount * rate).toFixed(2);
        resultBox.innerHTML = `<strong>${amount} EUR</strong> ≈ <strong>${fallbackValue} ${city.currency}</strong> (Mode offline)`;
    }
});