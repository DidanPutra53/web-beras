import mongoose from 'mongoose';

export const connectDatabase = () => {
    const dbURI = process.env.NODE_ENV === 'DEVELOPMENT' ? process.env.DB_LOCAL_URI : process.env.DB_URI;

    mongoose.connect(dbURI).then(con => {
        console.log(`MongoDB Database connected with HOST: ${con.connection.host}`);
    }).catch(err => {
        console.error('Database connection error:', err.message);
        process.exit(1);
    });
}