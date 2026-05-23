let io;

const initSocket = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server, {
    cors: {
      origin: '*', // Allow connections from any frontend location for development
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] New connection established: ${socket.id}`);

    // Join rooms based on user role or interest (e.g., driver rooms, admin trackers, or specific order track ID)
    socket.on('join_room', (roomName) => {
      socket.join(roomName);
      console.log(`[Socket] Client ${socket.id} joined room: ${roomName}`);
    });

    socket.on('leave_room', (roomName) => {
      socket.leave(roomName);
      console.log(`[Socket] Client ${socket.id} left room: ${roomName}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Connection terminated: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    console.warn('[Socket] Attempted to get socket instance before initialization.');
  }
  return io;
};

// Real-time helper utilities
const emitOrderStatus = (orderId, status, details = {}) => {
  if (io) {
    // Broadcast to everyone listening to this specific order's channel
    io.to(`order_${orderId}`).emit('order_status_updated', { orderId, status, ...details });
    // Also notify active admin/sales dashboards of order progress
    io.to('staff_channel').emit('order_list_refresh', { orderId, status });
    console.log(`[Socket] Broadcasted status update for order ${orderId}: ${status}`);
  }
};

const broadcastLowStock = (materialName, quantity, unit, threshold) => {
  if (io) {
    io.to('staff_channel').emit('low_stock_warning', {
      materialName,
      quantity,
      unit,
      threshold,
      message: `Warning: Raw material "${materialName}" is low in stock (${quantity} ${unit} remaining).`
    });
    console.log(`[Socket] Broadcasted low stock warning: ${materialName}`);
  }
};

const emitNotification = (userId, message, type = 'System') => {
  if (io) {
    // Target a specific user's private socket channel
    io.to(`user_${userId}`).emit('new_notification', { message, type, createdAt: new Date() });
    // If it's a general staff warning, send to staff channel
    if (type === 'Stock' || type === 'Order') {
      io.to('staff_channel').emit('new_notification', { message, type, createdAt: new Date() });
    }
  }
};

module.exports = {
  initSocket,
  getIO,
  emitOrderStatus,
  broadcastLowStock,
  emitNotification
};
