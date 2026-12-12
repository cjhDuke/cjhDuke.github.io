export interface Track {
	title: string;
	artist: string;
	album?: string;
	year?: string;
	genre?: string;
	src: string;
	cover?: string;
}

export const tracks: Track[] = [
	{
		title: "Booty Music",
		artist: "Git Fresh",
		album: "Booty Music",
		year: "2008",
		genre: "R&B",
		src: "/music/booty-music.mp3",
		cover: "/music/booty-music-cover.jpg",
	},
];

type PlaylistTrack = Track & { temporary?: boolean };

type MusicState = {
	playlist: PlaylistTrack[];
	objectUrls: Set<string>;
	index: number;
	audio: HTMLAudioElement | null;
	dock: HTMLElement | null;
	initialized: boolean;
	minimized: boolean;
	message: string;
	playlistVersion: number;
};

const defaultState = (): MusicState => ({
	playlist: [],
	objectUrls: new Set<string>(),
	index: 0,
	audio: null,
	dock: null,
	initialized: false,
	minimized: true,
	message: "",
	playlistVersion: 0,
});

const globalWindow = typeof window !== "undefined" ? (window as Window & { __dukeMusicState?: MusicState }) : null;
const state: MusicState = globalWindow
	? (globalWindow.__dukeMusicState ??= defaultState())
	: defaultState();

function validSource(source: string) {
	return /^\/[^/\\]/.test(source) || /^https:\/\//i.test(source) || /^blob:/i.test(source);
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

function decodeText(buffer: ArrayBuffer, encoding: number): string {
	try {
		if (encoding === 1 || encoding === 2) {
			const decoder = new TextDecoder(encoding === 2 ? "utf-16be" : "utf-16");
			return decoder.decode(buffer).replace(/\0/g, "").trim();
		}
		if (encoding === 3) {
			const decoder = new TextDecoder("utf-8");
			return decoder.decode(buffer).replace(/\0/g, "").trim();
		}
		const decoder = new TextDecoder("iso-8859-1");
		return decoder.decode(buffer).replace(/\0/g, "").trim();
	} catch {
		try {
			return new TextDecoder("utf-8").decode(buffer).replace(/\0/g, "").trim();
		} catch {
			return "";
		}
	}
}

async function parseAudioMetadata(file: File): Promise<Partial<Track>> {
	const partial: Partial<Track> = {};
	try {
		const headBuffer = await file.slice(0, 512 * 1024).arrayBuffer();
		const view = new DataView(headBuffer);
		if (headBuffer.byteLength > 10 && view.getUint8(0) === 0x49 && view.getUint8(1) === 0x44 && view.getUint8(2) === 0x33) {
			const version = view.getUint8(3);
			const size = (view.getUint8(6) & 0x7F) << 21 |
			           (view.getUint8(7) & 0x7F) << 14 |
			           (view.getUint8(8) & 0x7F) << 7 |
			           (view.getUint8(9) & 0x7F);
			let offset = 10;
			const end = Math.min(headBuffer.byteLength, size + 10);

			while (offset < end - 10) {
				const frameIdBytes = new Uint8Array(headBuffer, offset, 4);
				const frameId = String.fromCharCode(...frameIdBytes);
				if (!frameId.match(/^[A-Z0-9]{4}$/)) break;

				let frameSize = 0;
				if (version === 4) {
					frameSize = (view.getUint8(offset + 4) & 0x7F) << 21 |
					            (view.getUint8(offset + 5) & 0x7F) << 14 |
					            (view.getUint8(offset + 6) & 0x7F) << 7 |
					            (view.getUint8(offset + 7) & 0x7F);
				} else {
					frameSize = view.getUint32(offset + 4);
				}

				if (frameSize <= 0 || offset + 10 + frameSize > headBuffer.byteLength) break;
				const frameData = headBuffer.slice(offset + 10, offset + 10 + frameSize);

				if (frameId === "TIT2" && frameSize > 1) {
					const enc = new Uint8Array(frameData)[0];
					partial.title = decodeText(frameData.slice(1), enc);
				} else if ((frameId === "TPE1" || frameId === "TPE2") && frameSize > 1 && !partial.artist) {
					const enc = new Uint8Array(frameData)[0];
					partial.artist = decodeText(frameData.slice(1), enc);
				} else if (frameId === "TALB" && frameSize > 1) {
					const enc = new Uint8Array(frameData)[0];
					partial.album = decodeText(frameData.slice(1), enc);
				} else if ((frameId === "TDRC" || frameId === "TYER") && frameSize > 1) {
					const enc = new Uint8Array(frameData)[0];
					const text = decodeText(frameData.slice(1), enc);
					if (text) partial.year = text.slice(0, 4);
				} else if (frameId === "TCON" && frameSize > 1) {
					const enc = new Uint8Array(frameData)[0];
					partial.genre = decodeText(frameData.slice(1), enc);
				} else if (frameId === "APIC" && frameSize > 1) {
					const dataBytes = new Uint8Array(frameData);
					const enc = dataBytes[0];
					let mimeEnd = 1;
					while (mimeEnd < dataBytes.length && dataBytes[mimeEnd] !== 0) mimeEnd++;
					const mime = new TextDecoder("ascii").decode(dataBytes.slice(1, mimeEnd)).trim() || "image/jpeg";
					let pIdx = mimeEnd + 1;
					pIdx++;
					if (enc === 1 || enc === 2) {
						while (pIdx + 1 < dataBytes.length && !(dataBytes[pIdx] === 0 && dataBytes[pIdx + 1] === 0)) pIdx += 2;
						pIdx += 2;
					} else {
						while (pIdx < dataBytes.length && dataBytes[pIdx] !== 0) pIdx++;
						pIdx++;
					}
					if (pIdx < dataBytes.length) {
						const imgBytes = frameData.slice(pIdx);
						const blob = new Blob([imgBytes], { type: mime });
						const coverUrl = URL.createObjectURL(blob);
						state.objectUrls.add(coverUrl);
						partial.cover = coverUrl;
					}
				}

				offset += 10 + frameSize;
			}
		}
	} catch (err) {
		console.warn("Failed to parse ID3v2", err);
	}

	let fallbackName = file.name.replace(/\.[^/.]+$/, "");
	let artist = "未知歌手";
	let title = fallbackName;

	if (fallbackName.includes(" - ")) {
		const parts = fallbackName.split(" - ");
		if (parts.length >= 2) {
			artist = parts[0].trim();
			title = parts.slice(1).join(" - ").trim();
		}
	}

	if (!partial.title) partial.title = title;
	if (!partial.artist) partial.artist = artist;

	return partial;
}

function render() {
	const track = currentTrack();
	const dock = findDock();
	const isPlaying = !!state.audio && !state.audio.paused;
	const statusText = isPlaying ? "正在播放" : "已暂停";

	// 1. Update Dock
	if (dock) {
		dock.hidden = !track;
		dock.classList.toggle("is-minimized", state.minimized);
		dock.classList.toggle("is-playing", isPlaying);
		if (track) {
			const titleEls = dock.querySelectorAll<HTMLElement>("[data-track-title]");
			const artistEls = dock.querySelectorAll<HTMLElement>("[data-track-artist]");
			const covers = dock.querySelectorAll<HTMLElement>("[data-track-cover]");
			const progress = dock.querySelector<HTMLInputElement>("[data-progress]");

			for (const el of titleEls) el.textContent = track.title;
			for (const el of artistEls) el.textContent = track.artist;

			for (const cover of covers) {
				const hasCover = !!track.cover && validSource(track.cover);
				cover.style.backgroundImage = hasCover ? `url("${track.cover}")` : "";
				cover.setAttribute("aria-label", `${track.title} 封面`);
				cover.classList.toggle("has-cover", hasCover);
			}

			for (const label of dock.querySelectorAll<HTMLElement>("[data-play-status-text]")) {
				label.textContent = statusText;
			}

			const duration = dock.querySelector<HTMLElement>("[data-duration]");
			const position = dock.querySelector<HTMLElement>("[data-position]");
			if (duration) duration.textContent = formatTime(state.audio?.duration ?? 0);
			if (position) position.textContent = formatTime(state.audio?.currentTime ?? 0);

			if (progress && document.activeElement !== progress) {
				const length = state.audio?.duration ?? 0;
				progress.max = String(Number.isFinite(length) ? length : 0);
				progress.value = String(state.audio?.currentTime ?? 0);
				const pct = length > 0 ? Math.min(100, Math.max(0, (state.audio!.currentTime / length) * 100)) : 0;
				progress.style.setProperty("--progress-pct", `${pct}%`);
			}
		}

		const minimizeBtn = dock.querySelector<HTMLButtonElement>("[data-action='minimize']");
		if (minimizeBtn) minimizeBtn.setAttribute("aria-label", state.minimized ? "展开播放器" : "收起播放器");

		const toggleBtns = dock.querySelectorAll<HTMLButtonElement>("[data-action='toggle']");
		for (const btn of toggleBtns) {
			btn.setAttribute("aria-label", isPlaying ? "暂停" : "播放");
		}

		const dockStatus = dock.querySelector<HTMLElement>("[data-player-status]");
		if (dockStatus) dockStatus.textContent = state.message;
	}

	// 2. Update Page
	const page = document.querySelector<HTMLElement>("[data-music-page]");
	if (!page) return;

	page.classList.toggle("is-playing", isPlaying);

	const currentTitle = page.querySelector<HTMLElement>("[data-track-title]");
	const currentArtist = page.querySelector<HTMLElement>("[data-track-artist]");
	const currentAlbum = page.querySelector<HTMLElement>("[data-track-album]");
	const currentMeta = page.querySelector<HTMLElement>("[data-track-meta]");
	const currentCover = page.querySelector<HTMLElement>("[data-track-cover]");
	const stageBackdrop = page.querySelector<HTMLElement>("[data-stage-backdrop]");
	const status = page.querySelector<HTMLElement>("[data-music-status]");
	const list = page.querySelector<HTMLElement>("[data-music-list]");
	const count = page.querySelector<HTMLElement>("[data-playlist-count]");

	if (count) {
		count.textContent = `${state.playlist.length} 首`;
	}

	if (track) {
		if (currentTitle) currentTitle.textContent = track.title;
		if (currentArtist) currentArtist.textContent = track.artist;
		if (currentAlbum) {
			currentAlbum.textContent = track.album ? track.album : "Booty Music";
			currentAlbum.hidden = false;
		}
		if (currentMeta) {
			const parts = [track.genre, track.year].filter(Boolean);
			currentMeta.textContent = parts.length > 0 ? parts.join(" · ") : "R&B · 2008";
			currentMeta.hidden = false;
		}
		const hasCover = !!track.cover && validSource(track.cover);
		if (currentCover) {
			currentCover.style.backgroundImage = hasCover ? `url("${track.cover}")` : "";
			currentCover.classList.toggle("has-cover", hasCover);
		}
		if (stageBackdrop) {
			stageBackdrop.style.backgroundImage = hasCover ? `url("${track.cover}")` : "";
		}
	}

	for (const label of page.querySelectorAll<HTMLElement>("[data-play-status-text]")) {
		label.textContent = statusText;
	}

	if (status) status.textContent = state.message;

	const durationPage = page.querySelector<HTMLElement>("[data-duration]");
	const positionPage = page.querySelector<HTMLElement>("[data-position]");
	const progressPage = page.querySelector<HTMLInputElement>("[data-progress]");
	if (durationPage) durationPage.textContent = formatTime(state.audio?.duration ?? 0);
	if (positionPage) positionPage.textContent = formatTime(state.audio?.currentTime ?? 0);
	if (progressPage && document.activeElement !== progressPage) {
		const length = state.audio?.duration ?? 0;
		progressPage.max = String(Number.isFinite(length) ? length : 0);
		progressPage.value = String(state.audio?.currentTime ?? 0);
		const pct = length > 0 ? Math.min(100, Math.max(0, (state.audio!.currentTime / length) * 100)) : 0;
		progressPage.style.setProperty("--progress-pct", `${pct}%`);
	}

	const toggleBtnPage = page.querySelector<HTMLButtonElement>("[data-action='toggle']");
	if (toggleBtnPage) {
		toggleBtnPage.setAttribute("aria-label", isPlaying ? "暂停" : "播放");
	}

	if (list && list.dataset.version !== String(state.playlistVersion)) {
		list.replaceChildren();
		state.playlist.forEach((entry, entryIndex) => {
			const item = document.createElement("li");
			const button = document.createElement("button");
			button.type = "button";
			button.dataset.musicSelect = String(entryIndex);

			const number = document.createElement("span");
			number.className = "music-page__list-num";
			number.textContent = String(entryIndex + 1);

			const thumb = document.createElement("span");
			thumb.className = "music-page__list-thumb";
			if (entry.cover && validSource(entry.cover)) {
				thumb.style.backgroundImage = `url("${entry.cover}")`;
			}

			const info = document.createElement("div");
			info.className = "music-page__list-info";

			const name = document.createElement("strong");
			name.textContent = entry.title;

			const byline = document.createElement("span");
			byline.textContent = `${entry.artist} · ${entry.album || "专辑"}`;

			const badge = document.createElement("span");
			badge.className = "music-page__list-tag";
			const tagParts = [entry.genre, entry.year].filter(Boolean);
			badge.textContent = tagParts.join(" · ") || "音频";

			info.append(name, byline);
			button.append(number, thumb, info, badge);
			item.append(button);
			list.append(item);
		});
		list.dataset.version = String(state.playlistVersion);
	}

	if (list) {
		for (const button of list.querySelectorAll<HTMLButtonElement>("[data-music-select]")) {
			const selected = Number(button.dataset.musicSelect) === state.index && !!track;
			button.setAttribute("aria-current", selected ? "true" : "false");
			button.classList.toggle("is-current", selected);
		}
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
	if (autoplay) {
		void state.audio.play().catch(() => {
			state.message = "播放未能开始，请再次点击播放。";
			render();
		});
	}
}

async function addLocalFiles(files: FileList | File[]) {
	const added: PlaylistTrack[] = [];
	for (const file of files) {
		if (!file.type.startsWith("audio/") && !file.name.match(/\.(mp3|wav|m4a|flac|aac)$/i)) continue;
		const src = URL.createObjectURL(file);
		state.objectUrls.add(src);
		const meta = await parseAudioMetadata(file);
		added.push({
			title: meta.title || file.name.replace(/\.[^/.]+$/, ""),
			artist: meta.artist || "未知歌手",
			album: meta.album || "本地音频",
			year: meta.year,
			genre: meta.genre,
			src,
			cover: meta.cover,
			temporary: true,
		});
	}
	if (added.length > 0) {
		state.playlist.push(...added);
		state.playlistVersion++;
		if (state.playlist.length === added.length) {
			loadTrack(0, false);
		} else {
			render();
		}
	}
}

function clearPlaylist() {
	state.audio?.pause();
	state.objectUrls.forEach((url) => URL.revokeObjectURL(url));
	state.objectUrls.clear();
	state.playlist = [...tracks];
	state.index = 0;
	state.playlistVersion++;
	if (state.audio && state.playlist.length > 0) {
		state.audio.src = state.playlist[0].src;
		state.audio.load();
	}
	render();
}

export function initMusic() {
	if (typeof window === "undefined") return;
	const win = window as Window & { __dukeMusicInit?: boolean };
	if (state.initialized || win.__dukeMusicInit) {
		render();
		return;
	}
	win.__dukeMusicInit = true;
	state.initialized = true;
	state.minimized = true;
	state.playlist = [...tracks];
	state.playlistVersion++;

	state.audio = new Audio();
	state.audio.preload = "metadata";
	state.audio.volume = 0.8;
	state.audio.addEventListener("timeupdate", render);
	state.audio.addEventListener("durationchange", render);
	state.audio.addEventListener("play", render);
	state.audio.addEventListener("pause", render);
	state.audio.addEventListener("error", () => {
		state.message = "音频无法播放或格式不支持。";
		render();
	});
	state.audio.addEventListener("ended", () => loadTrack(state.index + 1, true));

	if (state.playlist.length > 0) {
		state.audio.src = state.playlist[0].src;
		state.audio.load();
	}

	document.addEventListener("click", (event) => {
		const target = event.target;
		if (!(target instanceof Element)) return;

		const selection = target.closest<HTMLButtonElement>("[data-music-select]");
		if (selection?.closest("[data-music-list]")) {
			loadTrack(Number(selection.dataset.musicSelect), true);
			return;
		}

		const actionBtn = target.closest<HTMLElement>("[data-action]");
		if (actionBtn) {
			const action = actionBtn.dataset.action;
			if (action === "toggle" && currentTrack()) {
				if (state.audio?.paused) {
					void state.audio.play().catch(render);
				} else {
					state.audio?.pause();
				}
			} else if (action === "next") {
				loadTrack(state.index + 1, true);
			} else if (action === "previous") {
				loadTrack(state.index - 1, true);
			} else if (action === "minimize") {
				state.minimized = !state.minimized;
				render();
			} else if (action === "clear") {
				clearPlaylist();
			}
		}
	});

	document.addEventListener("input", (event) => {
		const target = event.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (target.matches("[data-progress]") && state.audio) {
			state.audio.currentTime = Number(target.value);
			render();
		} else if (target.matches("[data-volume]") && state.audio) {
			state.audio.volume = Number(target.value);
		}
	});

	document.addEventListener("change", (event) => {
		const target = event.target;
		if (!(target instanceof HTMLInputElement)) return;
		if (target.matches("[data-file-picker]") && target.files) {
			void addLocalFiles(target.files);
			target.value = "";
		}
	});

	const syncOnRoute = () => {
		render();
	};
	document.addEventListener("swup:page:view", syncOnRoute);
	document.addEventListener("astro:page-load", syncOnRoute);
	document.addEventListener("DOMContentLoaded", syncOnRoute, { once: true });

	render();
}

if (typeof document !== "undefined") {
	initMusic();
}
