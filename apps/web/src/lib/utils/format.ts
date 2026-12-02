export function formatNumber(value: number, locale = 'en-US'): string {
	return new Intl.NumberFormat(locale).format(value);
}

export function formatCurrency(value: number, currency = 'USD', locale = 'en-US'): string {
	return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}

export function formatDate(
	value: Date | string | number,
	options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
	locale = 'en-US'
): string {
	return new Intl.DateTimeFormat(locale, options).format(new Date(value));
}

export function truncate(text: string, max: number): string {
	return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function initials(name: string): string {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0].toUpperCase())
		.join('');
}

export function debounce<A extends unknown[]>(fn: (...args: A) => void, wait = 300) {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const debounced = (...args: A) => {
		clearTimeout(timer);
		timer = setTimeout(() => fn(...args), wait);
	};
	debounced.cancel = () => clearTimeout(timer);
	return debounced;
}

let idCounter = 0;
/** Small unique id generator for form controls / aria wiring. */
export function uid(prefix = 'id'): string {
	return `${prefix}-${++idCounter}`;
}
