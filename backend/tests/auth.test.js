import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

describe('Auth Endpoints', () => {
    // Membuka koneksi database sebelum tes berjalan
    beforeAll(async () => {
        const dbURI = process.env.DB_URI;
        try {
            await mongoose.connect(dbURI);
        } catch (err) {
            console.error('[JEST ERROR Auth] Failed to connect:', err);
        }
    });

    // Menutup koneksi database setelah tes selesai
    afterAll(async () => {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    });

    it('should prevent login without email and password', async () => {
        const res = await request(app)
            .post('/api/web-beras/login')
            .send({});

        // Seharusnya mengembalikan error validasi (biasanya 400 Bad Request)
        expect(res.statusCode).toBeGreaterThanOrEqual(400);
    });

    it('should reject invalid credentials', async () => {
        const res = await request(app)
            .post('/api/web-beras/login')
            .send({
                email: 'invalid@example.com',
                password: 'wrongpassword'
            });

        // Seharusnya unauthorized atau error dari server
        expect(res.statusCode).toBeGreaterThanOrEqual(400);
    });
});
