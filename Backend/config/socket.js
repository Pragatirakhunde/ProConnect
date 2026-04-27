export const configureSocket = (io) => {
  // Store online users
  const onlineUsers = new Map();
  
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    
    // User joins with their ID
    socket.on('user_online', (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.join(userId); // Join room with user ID
      
      // Broadcast online status
      socket.broadcast.emit('user_status', {
        userId,
        status: 'online'
      });
      
      console.log(`User ${userId} is online`);
    });
    
    // Typing indicator
    socket.on('typing_start', ({ receiverId }) => {
      io.to(receiverId).emit('user_typing', {
        userId: socket.userId,
        isTyping: true
      });
    });
    
    socket.on('typing_stop', ({ receiverId }) => {
      io.to(receiverId).emit('user_typing', {
        userId: socket.userId,
        isTyping: false
      });
    });
    
    // Handle disconnect
    socket.on('disconnect', () => {
      // Find and remove user from online list
      for (let [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          
          // Broadcast offline status
          socket.broadcast.emit('user_status', {
            userId,
            status: 'offline'
          });
          
          console.log(`User ${userId} is offline`);
          break;
        }
      }
      
      console.log('User disconnected:', socket.id);
    });
  });
  
  return { onlineUsers };
};