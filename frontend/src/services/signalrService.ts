import * as signalR from '@microsoft/signalr';
import { NotificationItem } from '@/types';
import { API_ORIGIN } from './api';

const rawHubUrl = process.env.NEXT_PUBLIC_SIGNALR_HUB_URL?.trim();
const HUB_URL = (rawHubUrl || `${API_ORIGIN}/hubs/notifications`).replace(/\/+$/, '');

let hubConnection: signalR.HubConnection | null = null;

export function getSignalRConnection(): signalR.HubConnection | null {
  if (typeof window === 'undefined') return null;

  const token = localStorage.getItem('fixmyarea_jwt_token');
  if (!token) return null;

  if (!hubConnection) {
    hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => localStorage.getItem('fixmyarea_jwt_token') || '',
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();
  }

  return hubConnection;
}

export async function startSignalRConnection(
  onNotificationReceived?: (notification: NotificationItem) => void,
  onReconnectedRefresh?: () => void
): Promise<signalR.HubConnection | null> {
  const connection = getSignalRConnection();
  if (!connection) return null;

  // Add automatic reconnection event listener
  if (onReconnectedRefresh) {
    connection.onreconnected(() => {
      onReconnectedRefresh();
    });
  }

  if (connection.state === signalR.HubConnectionState.Disconnected) {
    try {
      await connection.start();
    } catch {
      // Connection attempt handled safely
    }
  }

  if (onNotificationReceived) {
    connection.off('ReceiveNotification');
    connection.on('ReceiveNotification', (data: any) => {
      const formatted: NotificationItem = {
        id: data.id,
        title: data.title,
        message: data.message,
        type: data.type === 1 ? 'success' : data.type === 2 ? 'warning' : data.type === 3 ? 'alert' : 'info',
        isRead: data.isRead ?? false,
        createdAt: 'Just now',
        link: data.targetLink || (data.relatedIssueId ? `/citizen/my-reports/${data.relatedIssueId}` : undefined),
      };
      onNotificationReceived(formatted);
    });
  }

  return connection;
}

export async function stopSignalRConnection(): Promise<void> {
  if (hubConnection) {
    try {
      if (hubConnection.state !== signalR.HubConnectionState.Disconnected) {
        await hubConnection.stop();
      }
    } catch {
      // Ignore stop errors
    } finally {
      hubConnection = null;
    }
  }
}
