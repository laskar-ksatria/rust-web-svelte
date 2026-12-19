/** Who makes this site; shown in the credit popup on the landing page and in the footer. */
export const AUTHOR = {
	name: 'Laskar KS',
	socials: [
		{ name: 'LinkedIn', handle: 'Laskar KS', url: 'https://www.linkedin.com/in/laskar-k-953169190/' },
		{ name: 'Threads', handle: '@laskar_ks', url: 'https://www.threads.com/@laskar_ks' },
	],
} as const;
export type SocialName = (typeof AUTHOR.socials)[number]['name'];
