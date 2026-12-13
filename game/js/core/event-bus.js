// Publish and subscribe for plain-data events between systems.
export function createEventBus() {
  const listeners = new Map();
  const logged = new Set();
  return {
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, []);
      listeners.get(event).push(fn);
      return () => {
        const list = listeners.get(event);
        const i = list.indexOf(fn);
        if (i >= 0) list.splice(i, 1);
      };
    },
    emit(event, data) {
      for (const fn of [...(listeners.get(event) || [])]) {
        try {
          fn(data);
        } catch (err) {
          if (!logged.has(event)) {
            logged.add(event);
            console.error(`WRENWATER listener for ${event} failed`, err);
          }
        }
      }
    },
  };
}
