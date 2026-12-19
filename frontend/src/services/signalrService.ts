import * as signalR from '@microsoft/signalr';
import { NotificationItem } from '@/types';
import { API_ORIGIN } from './api';
import { mapNotificationDto } from './notificationService';

const rawHubUrl = process.env.NEXT_PUBLIC_SIGNALR_HUB_URL?.trim();
const HUB_URL = (rawHubUrl || `${API_ORIGIN}/hubs/notifications`).replace(/\/+$/, '');

type NotificationListener = (notification: NotificationItem) => void;
type ReconnectListener = () => void;

let hubConnection: signalR.HubConnection | null = null;
let handlersBound = false;
const notificationListeners = new Set<NotificationListener>();
const reconnectedListeners = new Set<ReconnectListener>();

function dispatchNotification(data: any) {
  const formatted = mapNotificationDto(data);
  notificationListeners.forEach((listener) => {
    listener(formatted);
  });
}

function dispatchReconnect() {
  reconnectedListeners.forEach((listener) => {
    listener();
  });
}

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
    handlersBound = false;
  }

  return hubConnection;
}

export function getActiveSignalRListenerCount(): number {
  return notificationListeners.size + reconnectedListeners.size;
}

export async function startSignalRConnection(
  onNotificationReceived?: NotificationListener,
  onReconnectedRefresh?: ReconnectListener
): Promise<() => Promise<void>> {
  const connection = getSignalRConnection();
  if (!connection) {
    return async () => {};
  }

  if (onNotificationReceived) {
    notificationListeners.add(onNotificationReceived);
  }
  if (onReconnectedRefresh) {
    reconnectedListeners.add(onReconnectedRefresh);
  }

  if (!handlersBound) {
    connection.off('ReceiveNotification', dispatchNotification);
    connection.on('ReceiveNotification', dispatchNotification);
    connection.onreconnected(dispatchReconnect);
    handlersBound = true;
  }

  if (connection.state === signalR.HubConnectionState.Disconnected) {
    try {
      await connection.start();
    } catch {
      // Connection attempt handled safely; automatic reconnect handles transient startup issues
    }
  }

  return async () => {
    if (onNotificationReceived) {
      notificationListeners.delete(onNotificationReceived);
    }
    if (onReconnectedRefresh) {
      reconnectedListeners.delete(onReconnectedRefresh);
    }

    if (notificationListeners.size === 0 && reconnectedListeners.size === 0) {
      await stopSignalRConnection();
    }
  };
}

export async function stopSignalRConnection(): Promise<void> {
  notificationListeners.clear();
  reconnectedListeners.clear();

  if (hubConnection) {
    try {
      hubConnection.off('ReceiveNotification', dispatchNotification);
      if (hubConnection.state !== signalR.HubConnectionState.Disconnected) {
        await hubConnection.stop();
      }
    } catch {
      // Ignore stop errors during teardown
    } finally {
      handlersBound = false;
      hubConnection = null;
    }
  }
}
