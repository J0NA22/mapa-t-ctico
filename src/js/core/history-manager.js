/**
 * Gestiona el historial de acciones (Deshacer / Rehacer) para todas las herramientas tácticas.
 * Cada acción tiene { undo: () => void, redo: () => void, label?: string }.
 */
export class HistoryManager {
    constructor(maxHistory = 100) {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistory = maxHistory;
        this._listeners = [];
    }

    push(action) {
        this.undoStack.push(action);
        if (this.undoStack.length > this.maxHistory) {
            this.undoStack.shift();
        }
        this.redoStack = [];
        this._notify();
    }

    undo() {
        const action = this.undoStack.pop();
        if (!action) return false;
        action.undo();
        this.redoStack.push(action);
        this._notify();
        return true;
    }

    redo() {
        const action = this.redoStack.pop();
        if (!action) return false;
        action.redo();
        this.undoStack.push(action);
        this._notify();
        return true;
    }

    clear() {
        this.undoStack = [];
        this.redoStack = [];
        this._notify();
    }

    canUndo() {
        return this.undoStack.length > 0;
    }

    canRedo() {
        return this.redoStack.length > 0;
    }

    onChange(cb) {
        this._listeners.push(cb);
    }

    _notify() {
        this._listeners.forEach(cb => cb(this));
    }
}
