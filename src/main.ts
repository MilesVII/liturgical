import { addDevice } from "./devicecard";
import { updateNotifications } from "./notify";
import { updateScheduleGrid } from "./schedule";
import { define as defineTabs, RampikeTabs } from "./tabs";
import type { Device } from "./types";
import { load, save, saveTime, stringToTimeMS } from "./utils";

window.addEventListener("DOMContentLoaded", main);

async function main() {
	defineTabs();
	const [devices, notificationTime] = load();

	const notificationTimeInput = document.querySelector<HTMLInputElement>("#notification-time")!;
	notificationTimeInput.value = notificationTime;

	const container = document.querySelector<HTMLElement>(".devices-list");
	if (!container) return;

	const notificationsHandler = async () => {
		const time = stringToTimeMS(notificationTimeInput.value);
		const log = await updateNotifications(devices, time);
		document.querySelector("#scheduling-log")!.textContent = log;
	}
	const updateAndSaveAll = () => {
		save(devices);
		updateScheduleGrid(devices);
		notificationsHandler();
	}

	devices.forEach(d => addDevice(container, d, devices, updateAndSaveAll));
	updateScheduleGrid(devices);

	const addDeviceButton = document.querySelector("#add-device-button")!;
	const addDeviceInput = document.querySelector<HTMLInputElement>("#add-device-name")!;
	addDeviceButton.addEventListener("click", () => {
		const name = addDeviceInput.value.trim();
		if (!name) return;

		addDeviceInput.value = "";
		const newDevice: Device = {
			id: Math.max(-1, ...devices.map(d => d.id)) + 1,
			name,
			rituals: []
		};
		devices.push(newDevice);
		addDevice(container, newDevice, devices, updateAndSaveAll);
		updateAndSaveAll();
	});

	const tabs = document.querySelector<RampikeTabs>("#rp-tabs-side")!;
	if (devices.length === 0) tabs.tab = "manage";
	document
		.querySelectorAll<HTMLButtonElement>(".tabs-selector button")
		.forEach(button => {
			const buttonTab = button.dataset.tab;
			if (!buttonTab) return;
			button.addEventListener("click", () => {
				tabs.tab = buttonTab;
			});
		});


	document
		.querySelector("#reschedule-button")
		?.addEventListener("click", () => {
			notificationsHandler();
			saveTime(notificationTimeInput.value);
		});
}
