import { isPermissionGranted, requestPermission } from "@tauri-apps/plugin-notification";
import type { Device } from "./types";
import { invoke } from '@tauri-apps/api/core';
import { closestLiturgy, loadNIds, saveNIds } from "./utils";

export async function updateNotifications(devices: Device[], time: number) {
	if (!await permission()) return "no permission";
	const oldNids = loadNIds();
	const newNids: number[] = [];

	await Promise.allSettled(oldNids.map(cancel));

	const logs: string[] = [
		new Date().toLocaleString()
	];
	let id = 0;
	for (const device of devices)
	for (const ritual of device.rituals) {
		const litime = closestLiturgy(ritual.from, ritual.days, time);
		logs.push(`${device.name}.${ritual.name} @ ${new Date(litime).toLocaleString()}`);
		const nid = id++;
		newNids.push(nid);
		await schedule({
			title: `🕯️${device.name}`,
			body: ritual.name,
			start: litime,
			days: ritual.days,
			id: nid
		});
	}
	saveNIds(newNids);

	return logs.join("\n");
}

async function permission() {
	let permissionGranted = await isPermissionGranted();

	if (!permissionGranted) {
		const permission = await requestPermission();
		permissionGranted = permission === 'granted';
	}

	return permissionGranted;
}

type Args = {
	start: number,
	days: number,
	title: String,
	body: String,
	id: number
}

export async function schedule(value: Args): Promise<void> {
	await invoke<Args>("plugin:litnot|scheduleNotification", value);
}

export async function cancel(id: number): Promise<void> {
	await invoke("plugin:litnot|cancel", { id });
}
