
require('dotenv').config({ path: '.env.local' });
const express = require('express');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const KEYS_FILE = path.join(__dirname, 'keys.json');

// --- Key Manager ---
// Manages API keys, including loading, storing, and rotating them.
const KeyManager = {
    keys: { tmdb: [], omdb: [] },
    indices: { tmdb: 0, omdb: 0 },

    async initialize() {
        this.loadKeysFromEnv();
        if (this.keys.tmdb.length === 0 || this.keys.omdb.length === 0) {
            console.log('Keys not found in environment variables, trying to load from keys.json...');
            await this.loadKeysFromFile();
        }

        if (this.keys.tmdb.length === 0 || this.keys.omdb.length === 0) {
            console.error('FATAL: No API keys found. Please provide them in a .env.local file or a keys.json file.');
            console.error('Refer to .env.example for guidance.');
            // Exit if no keys are available, as the server is useless without them.
            process.exit(1);
        } else {
            console.log(`Loaded ${this.keys.tmdb.length} TMDB key(s) and ${this.keys.omdb.length} OMDB key(s).`);
        }
    },

    loadKeysFromEnv() {
        const tmdbKeys = process.env.TMDB_API_KEYS;
        const omdbKeys = process.env.OMDB_API_KEYS;

        if (tmdbKeys) {
            this.keys.tmdb = tmdbKeys.split(',').map(k => k.trim()).filter(k => k);
        }
        if (omdbKeys) {
            this.keys.omdb = omdbKeys.split(',').map(k => k.trim()).filter(k => k);
        }

        if (this.keys.tmdb.length > 0 || this.keys.omdb.length > 0) {
            console.log('Loaded keys from environment variables.');
            this.saveKeysToFile(); // Save to file as a fallback
        }
    },

    async loadKeysFromFile() {
        try {
            const data = await fs.readFile(KEYS_FILE, 'utf-8');
            const fileKeys = JSON.parse(data);
            if (fileKeys.tmdb) this.keys.tmdb = fileKeys.tmdb;
            if (fileKeys.omdb) this.keys.omdb = fileKeys.omdb;
            this.indices = { tmdb: 0, omdb: 0 };
            console.log('Loaded keys from keys.json.');
        } catch (error) {
            console.log('keys.json not found or invalid. Please provide keys via .env.local');
        }
    },

    async saveKeysToFile() {
        try {
            await fs.writeFile(KEYS_FILE, JSON.stringify(this.keys, null, 2));
        } catch (error) {
            console.error('Could not write keys to keys.json:', error);
        }
    },

    getCurrentKey(api) {
        if (!this.keys[api] || this.keys[api].length === 0) return null;
        return this.keys[api][this.indices[api]];
    },

    rotateKey(api) {
        if (!this.keys[api] || this.keys[api].length === 0) return;
        this.indices[api] = (this.indices[api] + 1) % this.keys[api].length;
        console.log(`Rotated ${api} key. New index: ${this.indices[api]}`);
    },
};

// --- API Service ---
const ApiService = {
    async makeRequest(api, url, params) {
        const keyCount = KeyManager.keys[api] ? KeyManager.keys[api].length : 0;
        if (keyCount === 0) throw new Error(`No keys available for ${api}.`);

        for (let i = 0; i < keyCount; i++) {
            const key = KeyManager.getCurrentKey(api);
            if (!key) {
                KeyManager.rotateKey(api);
                continue;
            }

            const authParam = api === 'tmdb' ? { api_key: key } : { apikey: key };

            try {
                const response = await axios.get(url, { params: { ...params, ...authParam } });
                return response.data;
            } catch (error) {
                if (error.response && [401, 429].includes(error.response.status)) {
                    console.warn(`Key for ${api} failed with status ${error.response.status}. Rotating key.`);
                    KeyManager.rotateKey(api);
                } else {
                    console.error(`API request to ${api} failed:`, error.message);
                    throw error;
                }
            }
        }
        throw new Error(`All available keys for ${api} failed. Please add new keys or check their validity.`);
    }
};

// --- API Routes ---
app.get('/api/search', async (req, res) => {
    const { q: query } = req.query;
    if (!query) {
        return res.status(400).json({ error: 'Query parameter "q" is required.' });
    }

    try {
        const searchResults = await ApiService.makeRequest('tmdb', 'https://api.themoviedb.org/3/search/movie', { query });
        if (!searchResults || searchResults.results.length === 0) {
            return res.status(404).json({ error: 'Movie not found.' });
        }
        const tmdbMovie = searchResults.results[0];

        const movieDetails = await ApiService.makeRequest('tmdb', `https://api.themoviedb.org/3/movie/${tmdbMovie.id}`);
        const imdbId = movieDetails.imdb_id;

        let imdbRating = 'N/A';
        if (imdbId) {
            try {
                const omdbData = await ApiService.makeRequest('omdb', 'http://www.omdbapi.com/', { i: imdbId });
                if (omdbData && omdbData.imdbRating) imdbRating = omdbData.imdbRating;
            } catch (omdbError) {
                console.error("Could not fetch rating from OMDb, proceeding without it.", omdbError.message);
            }
        }

        res.json({
            title: tmdbMovie.title,
            year: tmdbMovie.release_date ? tmdbMovie.release_date.substring(0, 4) : 'N/A',
            overview: tmdbMovie.overview,
            poster: tmdbMovie.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbMovie.poster_path}` : null,
            imdbRating: imdbRating,
        });

    } catch (error) {
        console.error(`Search for "${query}" failed:`, error.message);
        res.status(503).json({ error: 'Service temporarily unavailable.', details: error.message });
    }
});

// --- Server Initialization ---
(async () => {
    await KeyManager.initialize();
    app.listen(PORT, () => {
        console.log(`\nServer is running on http://localhost:${PORT}`);
        console.log('API is ready to use.');
        console.log(`Example usage: http://localhost:${PORT}/api/search?q=Inception`);
    });
})();
