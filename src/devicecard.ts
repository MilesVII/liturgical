import { fromTemplateFirst, mudcrack, rampike } from "rampike";
import { strings } from "./config";
import type { Device, Ritual } from "./types";
import { dateStringToUnixMSTime, timeToDateString } from "./utils";

export function addDevice(container: HTMLElement, device: Device, devices: Device[], updateAll: () => void) {
	const rename = (name: string) => {
		device.name = name;
		updateAll();
	};
	const remove = () => {
		const index = devices.findIndex(d => d.id === device.id);
		if (index === -1) return;
		devices.splice(index, 1);
		updateAll();
	};
	const addRitual = (ritual: Ritual) => {
		device.rituals.push(ritual);
		updateAll();
	};
	const removeRitual = (r: number) => {
		device.rituals.splice(r, 1);
		updateAll();
	};
	const upDateRitual = (r: number, date: number) => {
		device.rituals[r].from = date;
		updateAll();
	};
	const root = renderDevice(device, rename, remove, addRitual, removeRitual, upDateRitual)
	container.append(root)
}

function renderDevice(
	device: Device,
	rename: (name: string) => void,
	remove: () => void,
	addRitual: (ritual: Ritual) => void,
	removeRitual: (ritualIndex: number) => void,
	upDateRitual: (r: number, date: number) => void
) {
	const template = document.querySelector<HTMLTemplateElement>("#template-device")!;
	const node = fromTemplateFirst(template)!;
	const title = node.querySelector("h2")!;
	const startDate = node.querySelector<HTMLInputElement>(".date-input")!;
	const titleEdible = () => !(!title.contentEditable || title.contentEditable === "false" || title.contentEditable === "inherit");
	const root = rampike(node, device, (params, root) => {
		title.textContent = params.name;

		const ritualsList = root.querySelector(".device-rituals-list")!;
		ritualsList.innerHTML = "";
		if (params.rituals.length) {
			params.rituals.forEach((ritual, i) => {
				const r = ritualView(
					ritual,
					() => {
						removeRitual(i);
						root.rampike.render();
					},
					(date: number) => {
						upDateRitual(i, date)
					}
				);
				ritualsList.append(r);
			})
		} else {
			const template = document.querySelector<HTMLTemplateElement>("template#template-rituals-placeholder")!;
			const placeholder = fromTemplateFirst(template)!;
			ritualsList.append(placeholder);
		}
	});
	const today = timeToDateString(new Date());

	const [renameButton, removeButton] = root.querySelectorAll("button");
	const saveName = () => {
		title.contentEditable = "false";
		rename(title.textContent!);
		root.rampike.render();
	};
	renameButton.addEventListener("click", () => {
		if (titleEdible()) {
			saveName();
		} else {
			title.contentEditable = "plaintext-only";
			title.focus();
		}
	});
	title.addEventListener("blur", () => {
		if (titleEdible()) saveName();
	});
	removeButton.addEventListener("click", () => {
		if (!confirm(strings.removeDeviceConfirm(device.name))) return;
		root.remove();
		remove();
	});
	const ritualButton = node.querySelector("#device-rituals-form button")!;
	ritualButton.addEventListener("click", () => {
		const form = node.querySelector("#device-rituals-form")!;
		const name = form.querySelector<HTMLInputElement>   (`[data-id="name"]`)!;
		const desc = form.querySelector<HTMLTextAreaElement>(`[data-id="desc"]`)!;
		const time = form.querySelector<HTMLInputElement>   (`[data-id="time"]`)!;
		const from = form.querySelector<HTMLInputElement>   (`[data-id="from"]`)!;
		const values = {
			name: name.value,
			desc: desc.value,
			days: parseInt(time.value, 10),
			from: dateStringToUnixMSTime(from.value)
		}
		if (!values.name || isNaN(values.days)) {
			alert(strings.ritualValidationError)
			return;
		}

		addRitual(values);
		name.value = "";
		desc.value = "";
		time.value = "10";
		from.value = today;

		root.rampike.render();
	});

	startDate.value = today;

	return root;
}

function ritualView(ritual: Ritual, removeCB: () => void, upDate: (date: number) => void) {
	const resetTimePicker = mudcrack({
		tagName: "input",
		className: "strip-defaults input-outline date-input",
		attributes: {
			type: "date",
			value: timeToDateString(new Date())
		}
	});
	return mudcrack({
		tagName: "details",
		contents: [
			mudcrack({
				tagName: "summary",
				contents: ritual.name
			}),
			mudcrack({
				tagName: "div",
				contents: [
					mudcrack({
						tagName: "div",
						className: "device-ritual-description",
						contents: ritual.desc
					}),
					mudcrack({
						tagName: "div",
						contents: strings.ritualInterval(`${ritual.days}`)
					}),
					mudcrack({
						tagName: "div",
						className: "row",
						contents: [
							resetTimePicker,
							mudcrack({
								tagName: "button",
								className: "strip-defaults butt-on",
								contents: "обновить",
								events: {
									"click": () => {
										upDate(dateStringToUnixMSTime(resetTimePicker.value));
									}
								}
							})
						]
					}),
					mudcrack({
						tagName: "button",
						className: "strip-defaults butt-on",
						contents: "удалить",
						events: {
							"click": removeCB
						}
					})
				]
			})
		]
	});
}
