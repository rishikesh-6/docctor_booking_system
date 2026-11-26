let ioInstance = null;

const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    // User joins a room based on their userId
    socket.on('join_user_room', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`Socket ${socket.id} joined user_${userId}`);
      }
    });

    // Doctor joins a room based on doctorId
    socket.on('join_doctor_room', (doctorId) => {
      if (doctorId) {
        socket.join(`doctor_${doctorId}`);
        console.log(`Socket ${socket.id} joined doctor_${doctorId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
};

const notifyUser = (userId, event, data) => {
  if (ioInstance && userId) {
    ioInstance.to(`user_${userId}`).emit(event, data);
  }
};

const notifyDoctor = (doctorId, event, data) => {
  if (ioInstance && doctorId) {
    ioInstance.to(`doctor_${doctorId}`).emit(event, data);
  }
};

const broadcastEvent = (event, data) => {
  if (ioInstance) {
    ioInstance.emit(event, data);
  }
};

module.exports = {
  initSocket,
  notifyUser,
  notifyDoctor,
  broadcastEvent,
};
