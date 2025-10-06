import express from 'express';
import axios from 'axios';
import cors from 'cors';

const app = express();
app.use(express.json());

app.use(cors());

app.get('/api/weather', async (req, res) => {
    try {
        const city = req.query.city as string;
        if (!city) {
            return res.status(400).json({ error: 'Missing "city" query parameter.' });
        }

        // Find locations by city name
        const geoResponse = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
            params: { name: city }
        });

        const results = geoResponse.data.results;
        if (!results || results.length === 0) {
            return res.status(404).json({ error: `City "${city}" not found.` });
        }

        // Take first 3 matching places
        const topThree = results.slice(0, 3);

        // For each location, get tomorrow’s forecast
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        const tomorrowDate = tomorrow.toISOString().split('T')[0]; // yyyy-mm-dd

        const weatherPromises = topThree.map(async (place: any) => {
            const { latitude, longitude, name, country } = place;

            const forecastRes = await axios.get('https://api.open-meteo.com/v1/forecast', {
                params: {
                    latitude,
                    longitude,
                    hourly: 'temperature_2m',
                    timezone: 'auto',
                    start_date: tomorrowDate,
                    end_date: tomorrowDate
                }
            });

            const temps = forecastRes.data?.hourly?.temperature_2m || [];
            const minTemp = temps.length ? Math.min(...temps) : null;
            const maxTemp = temps.length ? Math.max(...temps) : null;

            return {
                city: name,
                country,
                minTemp,
                maxTemp
            };
        });

        const weatherData = await Promise.all(weatherPromises);

        // Send the data back
        res.json(weatherData);

    } catch (error) {
        console.error('Error fetching weather data:', error);
        res.status(500).json({ error: 'Failed to fetch weather data.' });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Backend is running on http://localhost:${PORT}`));
