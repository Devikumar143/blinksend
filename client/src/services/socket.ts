import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const socketUrl =
      import.meta.env.VITE_API_URL ||
      (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
        ? 'https://blinksend-1.onrender.com'
        : window.location.origin);

    socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
    });
  }
  return socket;
}
