import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

describe('Health Endpoint', () => {
    // Membuka koneksi database sebelum tes berjalan
    beforeAll(async () => {
        const dbURI = process.env.DB_URI;
        console.log(`[JEST START] Connecting to DB_URI: ${dbURI ? dbURI.replace(/:([^:@]+)@/, ':***@') : undefined}`);
        try {
            await mongoose.connect(dbURI);
        } catch (err) {
            console.error('[JEST ERROR] Failed to connect:', err);
        }
    });

    // Menutup koneksi database setelah semua tes selesai agar Jest dapat berhenti dengan benar
    afterAll(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });

    it('should return status ok', async () => {
        const res = await request(app).get('/api/web-beras/health');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('status', 'ok');
    });
});
