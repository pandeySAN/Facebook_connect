import { useEffect, useState } from "react";
import type { ToastProps, ToastActionElement } from "@/components/ui/toast";

const MAX_TOASTS = 1;
const AUTO_REMOVE_MS = 5000;

interface ToastItem extends ToastProps {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
}

interface ToastState {
  toasts: ToastItem[];
}

let store: ToastState = { toasts: [] };
const subscribers = new Set<(state: ToastState) => void>();

let idCounter = 0;
const nextId = () => (++idCounter).toString();

const timeouts = new Map<string, ReturnType<typeof setTimeout>>();

function scheduleRemoval(id: string) {
  if (timeouts.has(id)) return;

  const timer = setTimeout(() => {
    timeouts.delete(id);
    dispatch({ type: "remove", id });
  }, AUTO_REMOVE_MS);

  timeouts.set(id, timer);
}

type ToastAction =
  | { type: "add"; toast: ToastItem }
  | { type: "update"; id: string; patch: Partial<ToastItem> }
  | { type: "dismiss"; id?: string }
  | { type: "remove"; id?: string };

function reducer(state: ToastState, action: ToastAction): ToastState {
  switch (action.type) {
    case "add":
      return {
        toasts: [action.toast, ...state.toasts].slice(0, MAX_TOASTS),
      };

    case "update":
      return {
        toasts: state.toasts.map((t) =>
          t.id === action.id ? { ...t, ...action.patch } : t
        ),
      };

    case "dismiss": {
      const targetId = action.id;

      // schedule removal
      if (targetId) scheduleRemoval(targetId);
      else state.toasts.forEach((t) => scheduleRemoval(t.id));

      return {
        toasts: state.toasts.map((t) =>
          !targetId || t.id === targetId ? { ...t, open: false } : t
        ),
      };
    }

    case "remove":
      if (!action.id) return { toasts: [] };
      return { toasts: state.toasts.filter((t) => t.id !== action.id) };
  }
}

function dispatch(action: ToastAction) {
  store = reducer(store, action);
  subscribers.forEach((fn) => fn(store));
}

// -----------------------------------------------------
// Toast API
// -----------------------------------------------------
type SimpleToast = Omit<ToastItem, "id">;

export function toast(props: SimpleToast) {
  const id = nextId();

  dispatch({
    type: "add",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dispatch({ type: "dismiss", id });
      },
    },
  });

  return {
    id,
    dismiss: () => dispatch({ type: "dismiss", id }),
    update: (patch: Partial<ToastItem>) =>
      dispatch({ type: "update", id, patch }),
  };
}

// -----------------------------------------------------
// Hook
// -----------------------------------------------------
export function useToast() {
  const [state, setState] = useState(store);

  useEffect(() => {
    subscribers.add(setState);
    return () => subscribers.delete(setState);
  }, []);

  return {
    ...state,
    toast,
    dismiss: (id?: string) => dispatch({ type: "dismiss", id }),
  };
}
