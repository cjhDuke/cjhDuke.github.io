export type SkyTime = "auto" | "dawn" | "day" | "dusk" | "night";
export type Motion = "auto" | "full" | "light" | "static";

export type SkyPreferences = {
	skyTime: SkyTime;
	motion: Motion;
	seasonal: boolean;
	clicks: boolean;
	parallax: boolean;
};

const storageKey = "duke-blog:sky";
const schemaVersion = 1;

const defaultPreferences: SkyPreferences = {
	skyTime: "auto",
	motion: "auto",
	seasonal: true,
	clicks: false,
	parallax: true,
};

let memoryPreferences: SkyPreferences = { ...defaultPreferences };
let preserveUnknownVersion = false;
let hasLocalPreferenceChanges = false;

function isSkyTime(value: unknown): value is SkyTime {
	return (
		value === "auto" ||
		value === "dawn" ||
		value === "day" ||
		value === "dusk" ||
		value === "night"
	);
}

function isMotion(value: unknown): value is Motion {
	return (
		value === "auto" ||
		value === "full" ||
		value === "light" ||
		value === "static"
	);
}

function isPreferences(value: unknown): value is SkyPreferences {
	if (typeof value !== "object" || value === null) return false;

	const preferences = value as Record<string, unknown>;
	return (
		isSkyTime(preferences.skyTime) &&
		isMotion(preferences.motion) &&
		typeof preferences.seasonal === "boolean" &&
		typeof preferences.clicks === "boolean" &&
		typeof preferences.parallax === "boolean"
	);
}

function getStorage(): Storage | undefined {
	try {
		return typeof localStorage === "undefined" ? undefined : localStorage;
	} catch {
		return undefined;
	}
}

function copyPreferences(preferences: SkyPreferences): SkyPreferences {
	return { ...preferences };
}

export function readSky(): SkyPreferences {
	if (hasLocalPreferenceChanges) return copyPreferences(memoryPreferences);

	const storage = getStorage();
	if (!storage) return copyPreferences(memoryPreferences);

	try {
		const storedValue = storage.getItem(storageKey);
		if (storedValue === null) {
			preserveUnknownVersion = false;
			return copyPreferences(memoryPreferences);
		}

		const envelope: unknown = JSON.parse(storedValue);
		if (typeof envelope !== "object" || envelope === null) {
			preserveUnknownVersion = false;
			return copyPreferences(memoryPreferences);
		}

		const record = envelope as Record<string, unknown>;
		if (
			typeof record.schemaVersion === "number" &&
			record.schemaVersion > schemaVersion
		) {
			preserveUnknownVersion = true;
			return copyPreferences(memoryPreferences);
		}

		preserveUnknownVersion = false;
		if (record.schemaVersion !== schemaVersion || !isPreferences(record.data)) {
			return copyPreferences(memoryPreferences);
		}

		memoryPreferences = copyPreferences(record.data);
		return copyPreferences(memoryPreferences);
	} catch {
		return copyPreferences(memoryPreferences);
	}
}

export function saveSky(value: SkyPreferences): void {
	if (!isPreferences(value)) return;

	memoryPreferences = copyPreferences(value);
	hasLocalPreferenceChanges = true;
	if (preserveUnknownVersion) return;

	const storage = getStorage();
	if (!storage) return;

	try {
		const storedValue = storage.getItem(storageKey);
		if (storedValue !== null) {
			let envelope: unknown;
			try {
				envelope = JSON.parse(storedValue);
			} catch {
				envelope = undefined;
			}
			if (typeof envelope === "object" && envelope !== null) {
				const record = envelope as Record<string, unknown>;
				if (
					typeof record.schemaVersion === "number" &&
					record.schemaVersion > schemaVersion
				) {
					preserveUnknownVersion = true;
					return;
				}
			}
		}

		storage.setItem(
			storageKey,
			JSON.stringify({ schemaVersion, data: memoryPreferences }),
		);
	} catch {
		return;
	}
}

export function resolveTime(
	time: SkyTime,
	date: Date,
): Exclude<SkyTime, "auto"> {
	if (time !== "auto") return time;

	const hour = date.getHours();
	if (hour >= 5 && hour < 7) return "dawn";
	if (hour >= 7 && hour < 17) return "day";
	if (hour >= 17 && hour < 19) return "dusk";
	return "night";
}

export function resolveMotion(
	mode: Motion,
	reduced: boolean,
	limited: boolean,
): Exclude<Motion, "auto"> {
	if (reduced) return "static";
	if (mode !== "auto") return mode;
	return limited ? "light" : "full";
}
