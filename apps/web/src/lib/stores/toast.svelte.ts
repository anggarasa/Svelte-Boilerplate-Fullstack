export type ToastVariant = 'info' | 'success' | 'warning' | 'danger';

export interface Toast {
	id: number;
	title: string;
	description?: string;
	variant: ToastVariant;
	duration: number;
}

type ToastInput = Omit<Partial<Toast>, 'id'> & { title: string };

class ToastStore {
	items = $state<Toast[]>([]);
	#nextId = 1;
	#timers = new Map<number, ReturnType<typeof setTimeout>>();

	add({ title, description, variant = 'info', duration = 4000 }: ToastInput): number {
		const id = this.#nextId++;
		this.items.push({ id, title, description, variant, duration });
		if (duration > 0)
			this.#timers.set(
				id,
				setTimeout(() => this.dismiss(id), duration)
			);
		return id;
	}

	dismiss(id: number) {
		clearTimeout(this.#timers.get(id));
		this.#timers.delete(id);
		this.items = this.items.filter((t) => t.id !== id);
	}

	clear() {
		this.#timers.forEach(clearTimeout);
		this.#timers.clear();
		this.items = [];
	}

	info = (title: string, description?: string) => this.add({ title, description, variant: 'info' });
	success = (title: string, description?: string) =>
		this.add({ title, description, variant: 'success' });
	warning = (title: string, description?: string) =>
		this.add({ title, description, variant: 'warning' });
	error = (title: string, description?: string) =>
		this.add({ title, description, variant: 'danger' });
}

export const toast = new ToastStore();
