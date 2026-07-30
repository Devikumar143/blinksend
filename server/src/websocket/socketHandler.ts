import { Server as SocketIOServer, Socket } from 'socket.io';
import { db } from '../database/db.js';
import { FileService } from '../services/file.service.js';
import { SecurityService } from '../services/security.service.js';
import { v4 as uuidv4 } from 'uuid';

export function setupWebSocket(io: SocketIOServer) {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Join room for a specific share ID to receive live updates
    socket.on('join_share_room', (shareId: string) => {
      socket.join(`share_${shareId}`);
      console.log(`[Socket] ${socket.id} joined share_${shareId}`);
    });

    // Notify uploader when someone scans a QR code
    socket.on('notify_scan', (data: { shareId: string; userAgent: string; ip?: string }) => {
      const file = FileService.getFileByShareId(data.shareId);
      if (!file) return;

      FileService.incrementScanCount(file.id);

      const parsedUa = SecurityService.parseUserAgent(data.userAgent || '');
      const clientIp = data.ip || socket.handshake.address || '127.0.0.1';
      const geo = SecurityService.parseGeoIp(clientIp);

      const scanRecord = db.addScan({
        id: `scan_${uuidv4().substring(0, 8)}`,
        fileId: file.id,
        shareId: file.shareId,
        ip: clientIp,
        userAgent: data.userAgent || 'Unknown',
        browser: parsedUa.browser,
        os: parsedUa.os,
        device: parsedUa.device,
        country: geo.country,
        city: geo.city,
        scannedAt: new Date().toISOString(),
      });

      const notification = db.addNotification({
        id: `notif_${uuidv4().substring(0, 8)}`,
        userId: file.uploaderId,
        fileId: file.id,
        shareId: file.shareId,
        type: 'QR_SCANNED',
        title: 'QR Code Scanned',
        message: `Someone from ${geo.city}, ${geo.country} (${parsedUa.os} ${parsedUa.browser}) scanned "${file.originalName}"`,
        read: false,
        metadata: scanRecord,
        createdAt: new Date().toISOString(),
      });

      // Broadcast to room
      io.to(`share_${data.shareId}`).emit('scan_updated', {
        scanRecord,
        notification,
        totalScans: file.scansCount + 1,
      });

      io.emit('global_notification', notification);
    });

    // Handle Private Mode Access Request from scanner/visitor
    socket.on('request_access', (data: { shareId: string; userAgent: string }) => {
      const file = FileService.getFileByShareId(data.shareId);
      if (!file) return;

      const parsedUa = SecurityService.parseUserAgent(data.userAgent || '');
      const clientIp = socket.handshake.address || '127.0.0.1';
      const geo = SecurityService.parseGeoIp(clientIp);

      const request = db.addAccessRequest({
        id: `req_${uuidv4().substring(0, 8)}`,
        fileId: file.id,
        shareId: file.shareId,
        requesterSocketId: socket.id,
        requesterIp: clientIp,
        requesterUserAgent: data.userAgent,
        browser: parsedUa.browser,
        os: parsedUa.os,
        country: geo.country,
        status: 'PENDING',
        requestedAt: new Date().toISOString(),
      });

      const notification = db.addNotification({
        id: `notif_${uuidv4().substring(0, 8)}`,
        userId: file.uploaderId,
        fileId: file.id,
        shareId: file.shareId,
        type: 'DOWNLOAD_REQUESTED',
        title: 'Download Authorization Requested',
        message: `Visitor from ${geo.country} (${parsedUa.os} ${parsedUa.browser}) requests approval to download "${file.originalName}"`,
        read: false,
        metadata: request,
        createdAt: new Date().toISOString(),
      });

      // Notify the uploader in the room
      io.to(`share_${data.shareId}`).emit('download_requested', {
        request,
        notification,
      });
      io.emit('global_notification', notification);
    });

    // Uploader approves or denies access
    socket.on('respond_access_request', (data: { requestId: string; approved: boolean }) => {
      const status = data.approved ? 'APPROVED' : 'DENIED';
      const updatedReq = db.updateAccessRequestStatus(data.requestId, status);

      if (!updatedReq) return;

      const file = db.getFileById(updatedReq.fileId);
      if (!file) return;

      const notifType = data.approved ? 'DOWNLOAD_APPROVED' : 'DOWNLOAD_DENIED';
      const notification = db.addNotification({
        id: `notif_${uuidv4().substring(0, 8)}`,
        userId: file.uploaderId,
        fileId: file.id,
        shareId: file.shareId,
        type: notifType,
        title: data.approved ? 'Download Request Approved' : 'Download Request Denied',
        message: `Uploader ${data.approved ? 'approved' : 'denied'} access for "${file.originalName}"`,
        read: false,
        createdAt: new Date().toISOString(),
      });

      // Send response directly to the requesting visitor's socket
      io.to(updatedReq.requesterSocketId).emit('access_response', {
        requestId: data.requestId,
        status,
        downloadToken: data.approved ? SecurityService.generateToken({ shareId: file.shareId, fileId: file.id }, '15m') : null,
      });

      // Broadcast update to uploader UI
      io.to(`share_${file.shareId}`).emit('access_request_updated', {
        requestId: data.requestId,
        status,
        notification,
      });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });
}
