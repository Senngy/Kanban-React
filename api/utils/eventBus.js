import EventEmitter from 'events';

class AppEventBus extends EventEmitter {}

// Singleton pour centraliser les événements internes côté backend
export const EventBus = new AppEventBus();
