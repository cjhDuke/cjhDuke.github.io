export interface Track {
	title: string;
	artist: string;
	src: string;
	cover?: string;
}

export const tracks: Track[] = [];

type PlaylistTrack = Track & { temporary?: boolean };

const state = {
	playlist: [] as PlaylistTrack[],
	objectUrls: new Set<string>(),
	index: 0,
	audio: null as HTMLAudioElement | null,
	dock: null as HTMLElement | null,
	initialized: false,
	activated: false,
	minimized: false,
	message: "",
	playlistVersion: 0,
};

function validSource(source: string) {
	return /^\/[^/\\]/.test(source) || /^https:\/\//i.test(source);
}

function currentTrack() {
	return state.playlist[state.index];
}

function formatTime(seconds: number) {
	if (!Number.isFinite(seconds)) return "0:00";
	const minutes = Math.floor(seconds / 60);
	return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function findDock() {
	state.dock = document.querySelector<HTMLElement>("[data-music-dock]");
	return state.dock;
}

function render() {
	const dock = findDock();
	const track = currentTrack();
	if (dock) {
		dock.hidden = !track;
		dock.classList.toggle("is-minimized", state.minimized);
		if (track) {
			const title = dock.querySelector<HTMLElement>("[data-track-title]");
			const artist = dock.querySelector<HTMLElement>("[data-track-artist]");
			const cover = dock.querySelector<HTMLElement>("[data-track-cover]");
			const progress = dock.querySelector<HTMLInputElement>("[data-progress]");
			if (title) title.textContent = track.title;
			if (artist) artist.textContent = track.artist;
			if (cover) {
				cover.style.backgroundImage =
					track.cover && validSource(track.cover)
						? `url("${track.cover}")`
						: "";
				cover.setAttribute("aria-label", `${track.title} 封面`);
			}
			for (const label of dock.querySelectorAll<HTMLElement>(
				"[data-play-label]",
			))
				label.textContent = state.audio?.paused ? "播放" : "暂停";
			for (const name of dock.querySelectorAll<HTMLElement>(
				"[data-track-title]",
			))
				name.textContent = track.title;
			dock.classList.toggle("is-playing", !!state.audio && !state.audio.paused);
			const duration = dock.querySelector<HTMLElement>("[data-duration]");
			const position = dock.querySelector<HTMLElement>("[data-position]");
			if (duration)
				duration.textContent = formatTime(state.audio?.duration ?? 0);
			if (position)
				position.textContent = formatTime(state.audio?.currentTime ?? 0);
			if (progress && document.activeElement !== progress) {
				const length = state.audio?.duration ?? 0;
				progress.max = String(Number.isFinite(length) ? length : 0);
				progress.value = String(state.audio?.currentTime ?? 0);
			}
		}
		const toggle = dock.querySelector<HTMLButtonElement>(
			"[data-action='minimize']",
		);
		if (toggle)
			toggle.setAttribute(
				"aria-label",
				state.minimized ? "展开播放器" : "收起播放器",
			);
		const dockStatus = dock.querySelector<HTMLElement>("[data-player-status]");
		if (dockStatus) dockStatus.textContent = state.message;
	}
	const page = document.querySelector<HTMLElement>("[data-music-page]");
	if (!page) return;
	const current = page.querySelector<HTMLElement>("[data-current-track]");
	const status = page.querySelector<HTMLElement>("[data-music-status]");
	const list = page.querySelector<HTMLElement>("[data-music-list]");
	if (current)
		current.textContent = track
			? `${track.title} · ${track.artist}`
			: "尚未选择曲目";
	if (status) status.textContent = state.message;
	if (!list) return;
	if (list.dataset.version !== String(state.playlistVersion)) {
		list.replaceChildren();
		state.playlist.forEach((entry, entryIndex) => {
			const item = document.createElement("li");
			const button = document.createElement("button");
			button.type = "button";
			button.dataset.musicSelect = String(entryIndex);
			const name = document.createElement("strong");
			name.textContent = entry.title;
			const byline = document.createElement("span");
			byline.textContent = entry.artist;
			button.append(name, byline);
			item.append(button);
			list.append(item);
		});
		list.dataset.version = String(state.playlistVersion);
	}
	for (const button of list.querySelectorAll<HTMLButtonElement>(
		"[data-music-select]",
	)) {
		const selected =
			Number(button.dataset.musicSelect) === state.index && !!track;
		button.setAttribute("aria-current", selected ? "true" : "false");
		button.classList.toggle("is-current", selected);
	}
	const empty = page.querySelector<HTMLElement>("[data-music-empty]");
	if (empty) empty.hidden = state.playlist.length > 0;
}

function loadTrack(index: number, autoplay = false) {
	if (!state.playlist.length || !state.audio) return;
	state.index = (index + state.playlist.length) % state.playlist.length;
	state.message = "";
	state.audio.src = state.playlist[state.index].src;
	state.audio.load();
	render();
	if (autoplay)
		void state.audio.play().catch(() => {
			state.message = "播放未能开始，请再次点击播放并检查音频文件。";
			render();
		});
}

function bind() {
	if (state.initialized) return;
	state.initialized = true;
	state.audio = new Audio();
	state.audio.preload = "metadata";
	state.audio.volume = 0.8;
	state.audio.addEventListener("timeupdate", render);
	state.audio.addEventListener("durationchange", render);
	state.audio.addEventListener("play", render);
	state.audio.addEventListener("pause", render);
	state.audio.addEventListener("error", () => {
		state.message = "音频无法读取或格式不受支持，请选择其他文件。";
		render();
	});
	state.audio.addEventListener("ended", () => loadTrack(state.index + 1, true));
	document.addEventListener("click", (event) => {
		const target = event.target;
		if (!(target instanceof Element)) return;
		const dock = target.closest<HTMLElement>("[data-music-dock]");
		if (!dock) {
			const selection = target.closest<HTMLButtonElement>(
				"[data-music-select]",
			);
			if (selection?.closest("[data-music-list]"))
				loadTrack(Number(selection.dataset.musicSelect), true);
			return;
		}
		const button = target.closest<HTMLElement>("[data-action]");
		if (!button || !dock.contains(button)) return;
		const action = button.dataset.action;
		if (action === "toggle" && currentTrack()) {
			if (state.audio?.paused) void state.audio.play().catch(render);
			else state.audio?.pause();
		} else if (action === "next") loadTrack(state.index + 1, true);
		else if (action === "previous") loadTrack(state.index - 1, true);
		else if (action === "minimize") {
			state.minimized = !state.minimized;
			render();
		} else if (action === "clear") clearPlaylist();
	});
	document.addEventListener("input", (event) => {
		const target = event.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (
			target.matches("[data-progress]") &&
			target.closest("[data-music-dock]") &&
			state.audio
		) {
			state.audio.currentTime = Number(target.value);
			const position =
				findDock()?.querySelector<HTMLElement>("[data-position]");
			if (position) position.textContent = formatTime(state.audio.currentTime);
		} else if (
			target.matches("[data-volume]") &&
			target.closest("[data-music-dock]") &&
			state.audio
		) {
			state.audio.volume = Number(target.value);
		}
	});
	document.addEventListener("change", (event) => {
		const target = event.target;
		if (
			!(target instanceof HTMLInputElement) ||
			!target.matches("[data-music-page] [data-file-picker]")
		)
			return;
		addLocalFiles(target.files);
		target.value = "";
	});
	const activatePage = () => {
		if (!document.querySelector("[data-music-page]")) return;
		if (!state.activated) {
			state.activated = true;
			state.playlist = tracks.filter((track) => validSource(track.src));
			state.playlistVersion += 1;
			if (state.playlist.length) loadTrack(0, false);
		}
		render();
	};
	document.addEventListener("swup:page:view", activatePage);
	document.addEventListener("astro:page-load", activatePage);
	document.addEventListener("DOMContentLoaded", activatePage, { once: true });
	activatePage();
}

function addLocalFiles(files: FileList | null) {
	if (!files?.length) return;
	const wasEmpty = state.playlist.length === 0;
	for (const file of Array.from(files)) {
		if (!file.type.startsWith("audio/")) continue;
		const source = URL.createObjectURL(file);
		state.objectUrls.add(source);
		state.playlist.push({
			title: file.name.replace(/\.[^.]+$/, "") || "本地音频",
			artist: "本机文件",
			src: source,
			temporary: true,
		});
	}
	state.playlistVersion += 1;
	if (wasEmpty && state.playlist.length) loadTrack(0, false);
	else render();
}

function clearPlaylist() {
	state.audio?.pause();
	if (state.audio) {
		state.audio.removeAttribute("src");
		state.audio.load();
	}
	for (const source of state.objectUrls) URL.revokeObjectURL(source);
	state.objectUrls.clear();
	state.playlist = [];
	state.index = 0;
	state.message = "播放列表已清空，本地临时音频已释放。";
	state.playlistVersion += 1;
	render();
}

export function initializeMusicPlayer() {
	bind();
}

initializeMusicPlayer();
