import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import defaultImage from '../../assets/tanay-headshot.png';
import { getCoverImage, SOCIAL_IMAGE_HEIGHT as height, SOCIAL_IMAGE_WIDTH as width } from '../../utils/social-image';

export const prerender = true;

/** Astro sets `fsPath` on imported images, but does not include it in the public type. */
const getPath = (image: ImageMetadata) => (image as ImageMetadata & { fsPath: string }).fsPath;

export const getStaticPaths = (async () => {
	const paths: { params: { slug: string }; props: { path: string; isCover: boolean } }[] = [
		{ params: { slug: 'default' }, props: { path: getPath(defaultImage), isCover: false } },
	];
	for (const { id, data } of await getCollection('docs')) {
		const image = getCoverImage(data.cover);
		if (image && typeof image !== 'string') {
			paths.push({ params: { slug: id }, props: { path: getPath(image), isCover: true } });
		}
	}
	return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ path: string; isCover: boolean }> = async ({ props }) => {
	// Astro's own image service never pads or enlarges and stacks the frames of GIFs, so use sharp,
	// which only reads the first frame by default.
	const open = () => sharp(props.path).rotate().flatten({ background: '#ffffff' });

	let result;
	if (props.isCover) {
		// Show the whole cover, so that text in it is not cut off, on top of a blurred copy of itself.
		const foreground = await open().resize(width, height, { fit: 'inside' }).png().toBuffer();
		result = open().resize(width, height, { fit: 'cover' }).blur(40).composite([{ input: foreground }]);
	} else {
		result = open().resize(width, height, { fit: 'cover', position: 'attention' });
	}

	const data = await result.jpeg({ quality: 82 }).toBuffer();
	return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/jpeg' } });
};
