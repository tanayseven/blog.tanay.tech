import type { CollectionEntry } from 'astro:content';

/** The size that link previews (WhatsApp, LinkedIn, X, Slack, ...) expect. */
export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;

/** The cover of a post: a local image, the URL of a remote one, or `undefined` if there is none. */
export function getCoverImage(cover: CollectionEntry<'docs'>['data']['cover']) {
	if (!cover) return undefined;
	return 'image' in cover ? cover.image : cover.light;
}
