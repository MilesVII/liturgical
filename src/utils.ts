import { DAY_MS, DEFAULT_TIME, HOUR_MS, MIN_MS } from "./config";
import { Device, TwistedRitual } from "./types";

const PERSIST_KEY_DEVICES = "devices";
const PERSIST_KEY_TIME = "time";
const PERSIST_KEY_NIDS = "nids";

export function timeToDateString(date: Date): string {
	const murica = date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	});
	const [m, d, y] = murica.split("/");
	return `${y}-${m}-${d}`;
}

export function dateStringToUnixMSTime(raw: string): number {
	const [y, m, d] = raw.split("-").map(e => parseInt(e, 10));
	const date = new Date(y, m - 1, d);
	return date.getTime();
}

export function save(devices: Device[]) {
	window.localStorage.setItem(PERSIST_KEY_DEVICES, JSON.stringify(devices));
}
export function saveTime(time: string) {
	window.localStorage.setItem(PERSIST_KEY_TIME, time);
}
export function saveNIds(ids: number[]) {
	window.localStorage.setItem(PERSIST_KEY_NIDS, JSON.stringify(ids));
}

export function load(): [Device[], string] {
	return [
		JSON.parse(window.localStorage.getItem(PERSIST_KEY_DEVICES) ?? "[]"),
		window.localStorage.getItem(PERSIST_KEY_TIME) ?? "10:00"
	];
}
export function loadNIds(): number[] {
	return JSON.parse(window.localStorage.getItem(PERSIST_KEY_NIDS) ?? "[]");
}

export function closestLiturgy(startMS: number, days: number, time: number) {
	const today = stripTime(new Date()).getTime() + time;
	const step = days * DAY_MS;
	const origin = startMS + time;
	let offset = 0;
	while ((origin + offset) < today) {
		offset += step;
	}
	return origin + offset;
}

export function stripTime(d: Date): Date;
export function stripTime(d: number): Date;

export function stripTime(dRaw: Date | number) {
	const msMode = typeof dRaw === "number";
	const d = msMode ? new Date(dRaw) : dRaw;
	d.setHours(0);
	d.setMinutes(0);
	d.setSeconds(0);
	d.setMilliseconds(0);
	return d;
}

export function allRituals(devices: Device[]) {
	const r: TwistedRitual[] = [];

	for (const device of devices)
	for (const ritual of device.rituals) {
		r.push({
			...ritual,
			device: {
				id: device.id,
				name: device.name
			}
		});
	}

	return r;
}

export function stringToTimeMS(raw: string): number {
	if (!raw.match(/^[0-9]+:[0-9]+$/)) return DEFAULT_TIME;

	const [h, m] = raw.split(":").map(v => parseInt(v, 10));
	const r = h * HOUR_MS + m * MIN_MS;
	return isNaN(r) ? DEFAULT_TIME : r;
}
