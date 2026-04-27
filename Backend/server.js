import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';

// Config
import connectDB from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';

// Routes (will create these)
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import postRoutes from './routes/post.routes.js';
import connectionRoutes from './routes/connection.routes.js';
import messageRoutes from './routes/message.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import { configureSocket } from './config/socket.js';
import searchRoutes from './routes/search.routes.js';
import adminRoutes from './routes/admin.routes.js';
import profileOptimizerRoutes from './routes/profileOptimizer.routes.js';
import projectRoutes from './routes/project.routes.js';


// Middleware
import errorHandler from './middleware/error.middleware.js';

import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const httpServer = createServer(app);

// Connect to MongoDB
connectDB();

// Configure Cloudinary
configureCloudinary();


// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(compression());

// Logging in development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true
  }
});

// Socket.io configuration
const { onlineUsers } = configureSocket(io);
// Make onlineUsers accessible
app.set('onlineUsers', onlineUsers);

// Make io accessible to routes
app.set('io', io);


// Health check route
app.get('/', (req, res) => {
  res.json({ 
    message: 'ProConnect API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile-optimizer', profileOptimizerRoutes);
app.use('/api/projects', projectRoutes);


// Error handler (must be last)
app.use(errorHandler);

// Socket.io connection (will implement later)
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

export default app;

// import express from "express";
// import { createServer } from "http";

// const app=express();
// const httpServer= createServer(app);

// app.get('/',(req,res)=>{
//     res.send("Connected !!");
// })

// const PORT=5000;
// httpServer.listen(PORT,()=>{
//     console.log(`Server running on port ${PORT}`);
// })