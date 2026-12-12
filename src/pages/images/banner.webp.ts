import type { APIRoute } from "astro";
import sharp from "sharp";

// Keep the full-resolution JPEG available to gallery visitors.
export const GET: APIRoute = async () => {
	const image = await sharp("public/images/banner.jpg")
		.webp({ quality: 90 })
		.toBuffer();
	return new Response(new Uint8Array(image), {
		headers: { "Content-Type": "image/webp" },
	});
};
