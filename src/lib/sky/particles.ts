export type SkyScene = "dawn" | "day" | "dusk" | "night";

type Particle = {
	normalizedX: number;
	normalizedY: number;
	size: number;
	phase: number;
	speed: number;
	hue: number;
	drift: number;
};

type SeasonalKind = "spring" | "summer" | "autumn" | "winter";

const maximumDpr = 2;
const maximumPixels = 4_000_000;
const maximumStars = 160;
const maximumDayLights = 24;
const maximumSeasonal = 24;

export function createParticles(canvas: HTMLCanvasElement): {
	resize(): void;
	draw(scene: SkyScene, seasonal: boolean, elapsedMs: number): void;
	clear(): void;
} {
	let context: CanvasRenderingContext2D | null = null;
	let width = 0;
	let height = 0;
	let ratio = 1;
	let stars: Particle[] = [];
	let dayLights: Particle[] = [];
	let seasonalParticles: Particle[] = [];
	let meteors: Particle[] = [];

	try {
		context = canvas.getContext("2d");
	} catch {
		context = null;
	}

	function createSet(count: number, seasonalSet = false): Particle[] {
		return Array.from({ length: count }, () => ({
			normalizedX: Math.random(),
			normalizedY: Math.random(),
			size: seasonalSet
				? 0.7 + Math.random() * 2.2
				: 0.45 + Math.random() * 1.5,
			phase: Math.random() * Math.PI * 2,
			speed: 0.35 + Math.random() * 1.4,
			hue: Math.random(),
			drift: (Math.random() - 0.5) * 0.2,
		}));
	}

	function resize(): void {
		if (!context) return;
		const nextWidth = canvas.clientWidth;
		const nextHeight = canvas.clientHeight;
		const deviceRatio = Number.isFinite(window.devicePixelRatio)
			? window.devicePixelRatio
			: 1;
		const pixelRatio = Math.min(
			maximumDpr,
			Math.max(1, deviceRatio),
			Math.sqrt(maximumPixels / Math.max(1, nextWidth * nextHeight)),
		);
		if (width === nextWidth && height === nextHeight && ratio === pixelRatio)
			return;
		width = nextWidth;
		height = nextHeight;
		ratio = pixelRatio;
		canvas.width = Math.floor(width * ratio);
		canvas.height = Math.floor(height * ratio);
		context.setTransform(ratio, 0, 0, ratio, 0, 0);
		const areaScale = Math.sqrt((width * height) / (1366 * 768));
		stars = createSet(Math.min(maximumStars, Math.round(95 * areaScale)));
		dayLights = createSet(
			Math.min(maximumDayLights, Math.round(12 * areaScale)),
		);
		seasonalParticles = createSet(
			Math.min(maximumSeasonal, Math.round(15 * areaScale)),
			true,
		);
		meteors = createSet(2);
	}

	function drawStar(particle: Particle, elapsed: number, alpha: number): void {
		if (!context) return;
		const shimmer =
			0.38 + (Math.sin(elapsed * particle.speed + particle.phase) + 1) * 0.31;
		const opacity = alpha * shimmer;
		const pointX = particle.normalizedX * width;
		const pointY = particle.normalizedY * height;
		context.fillStyle = `rgba(220, 239, 255, ${opacity})`;
		context.beginPath();
		context.arc(pointX, pointY, particle.size, 0, Math.PI * 2);
		context.fill();
		if (particle.size > 1.45 && opacity > 0.5) {
			context.strokeStyle = `rgba(185, 222, 255, ${opacity * 0.45})`;
			context.lineWidth = 0.65;
			context.beginPath();
			context.moveTo(pointX - particle.size * 2.4, pointY);
			context.lineTo(pointX + particle.size * 2.4, pointY);
			context.moveTo(pointX, pointY - particle.size * 2.4);
			context.lineTo(pointX, pointY + particle.size * 2.4);
			context.stroke();
		}
	}

	function drawMeteor(
		particle: Particle,
		elapsed: number,
		opacity: number,
	): void {
		if (!context) return;
		const cycle = 11 + particle.speed * 7;
		const progress = ((elapsed + particle.phase) % cycle) / cycle;
		if (progress > 0.13) return;
		const travel = progress / 0.13;
		const startX = particle.normalizedX * width;
		const startY = particle.normalizedY * height * 0.62;
		const endX = startX + width * 0.2 * travel;
		const endY = startY + height * 0.16 * travel;
		const gradient = context.createLinearGradient(
			endX,
			endY,
			endX - width * 0.09,
			endY - height * 0.07,
		);
		gradient.addColorStop(0, `rgba(255,255,255,${opacity * (1 - travel)})`);
		gradient.addColorStop(1, "rgba(190,220,255,0)");
		context.strokeStyle = gradient;
		context.lineWidth = 1.4;
		context.beginPath();
		context.moveTo(endX - width * 0.09, endY - height * 0.07);
		context.lineTo(endX, endY);
		context.stroke();
		context.fillStyle = `rgba(255,255,255,${opacity * (1 - travel)})`;
		context.beginPath();
		context.arc(endX, endY, 1.2, 0, Math.PI * 2);
		context.fill();
	}

	function drawSeasonal(
		particle: Particle,
		elapsed: number,
		season: SeasonalKind,
	): void {
		if (!context) return;
		const positionX =
			((((particle.normalizedX + elapsed * particle.drift * 0.12) % 1) + 1) %
				1) *
				width +
			Math.sin(elapsed * 0.55 + particle.phase) * 10;
		const positionY =
			((particle.normalizedY + elapsed * particle.speed * 0.025) % 1) * height;
		const sway = Math.sin(elapsed * particle.speed + particle.phase);
		const size = particle.size;

		if (season === "summer") {
			context.fillStyle = `rgba(255, 226, 146, ${0.22 + (Math.sin(elapsed * 2 + particle.phase) + 1) * 0.2})`;
			context.beginPath();
			context.arc(positionX, positionY, size * 0.62, 0, Math.PI * 2);
			context.fill();
			return;
		}

		if (season === "winter") {
			context.fillStyle = `rgba(255,255,255,${0.2 + particle.hue * 0.28})`;
			context.beginPath();
			context.arc(positionX, positionY, size * 0.42, 0, Math.PI * 2);
			context.fill();
			return;
		}

		context.save();
		context.translate(positionX, positionY);
		context.rotate(sway * 0.7);
		context.globalAlpha = 0.28 + particle.hue * 0.32;
		if (season === "spring")
			context.fillStyle = particle.hue < 0.65 ? "#ffd4df" : "#fff0f4";
		else if (particle.hue < 0.35) context.fillStyle = "#d8793a";
		else if (particle.hue < 0.7) context.fillStyle = "#e9a844";
		else context.fillStyle = "#bd573e";
		context.beginPath();
		context.ellipse(0, 0, size * 0.55, size, 0, 0, Math.PI * 2);
		context.fill();
		context.restore();
	}

	function draw(scene: SkyScene, seasonal: boolean, elapsedMs: number): void {
		if (!context || width <= 0 || height <= 0) return;
		const elapsed = Number.isFinite(elapsedMs)
			? Math.max(0, elapsedMs) / 1000
			: 0;
		context.clearRect(0, 0, width, height);
		const month = new Date().getMonth();
		const season: SeasonalKind =
			month < 2 || month === 11
				? "winter"
				: month < 5
					? "spring"
					: month < 8
						? "summer"
						: month < 11
							? "autumn"
							: "winter";

		const nightAlpha =
			scene === "night"
				? 1
				: scene === "dusk"
					? 0.34
					: scene === "dawn"
						? 0.18
						: 0;
		if (nightAlpha > 0) {
			for (const star of stars) drawStar(star, elapsed, nightAlpha);
			for (const meteor of meteors)
				drawMeteor(meteor, elapsed, nightAlpha * 0.9);
		}

		if (scene === "day" || scene === "dawn" || scene === "dusk") {
			const lightAlpha = scene === "day" ? 0.75 : 0.28;
			for (const light of dayLights)
				drawStar(light, elapsed * 0.45, lightAlpha);
		}

		if (seasonal) {
			for (const particle of seasonalParticles)
				drawSeasonal(particle, elapsed, season);
		}
	}

	function clear(): void {
		if (context) context.clearRect(0, 0, width, height);
	}

	return { resize, draw, clear };
}
