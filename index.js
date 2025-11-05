import express from 'express';
import axios from 'axios';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

const app = express();
const port = 3000;

dotenv.config();

app.use(bodyParser.json());
app.use(express.static('public'));

app.set('view engine', 'ejs');

app.get('/', async (req, res) => {
    try {
        // Binance public API (no authentication needed)
        // Fetch 24hr ticker stats for BTCUSDT and ETHUSDT in a single request
        const response = await axios.get('https://data-api.binance.vision/api/v3/ticker/24hr', {
            params: { symbols: JSON.stringify(["BTCUSDT", "ETHUSDT"]) }
        });
        const stats = Array.isArray(response.data) ? response.data : [];

        const btcTicker = stats.find((t) => t.symbol === 'BTCUSDT') || null;
        const ethTicker = stats.find((t) => t.symbol === 'ETHUSDT') || null;

        const btc = btcTicker ? {
            symbol: btcTicker.symbol,
            price: btcTicker.lastPrice,          // map to your view's price field
            volume: btcTicker.volume,            // 24h volume (base asset) // closest equivalent
        } : null;

        const eth = ethTicker ? {
            symbol: ethTicker.symbol,
            price: ethTicker.lastPrice,
            volume: ethTicker.volume,
        } : null;

        res.render('index.ejs', { btc, eth });
    } catch (error) {
        console.error('Error fetching data:', error);
        res.status(500).send('Error fetching data');
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});