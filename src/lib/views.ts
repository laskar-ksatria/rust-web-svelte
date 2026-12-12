// Lesson and question-bank pages load on demand (with highlight.js and the panel components),
// so the landing page ships only what it uses. The router loads a view before rendering it.
import type { Component } from 'svelte';
import type { BankData, CourseData } from './content';
import type { PageSlug } from './i18n';

export interface Views {
	course?: Component<{ data: CourseData }>;
	exercises?: Component<{ data: BankData }>;
}

export const views: Views = {};

export async function loadView(page: PageSlug) {
	if (page === 'exercises') views.exercises ??= (await import('../routes/Exercises.svelte')).default;
	else views.course ??= (await import('../routes/Course.svelte')).default;
}
