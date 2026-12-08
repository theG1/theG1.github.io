import { type CollectionEntry, getCollection } from "astro:content";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getCategoryUrl } from "@utils/url-utils.ts";

// // Retrieve posts and sort them by publication date
async function getRawSortedPosts() {
	const allBlogPosts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const sorted = allBlogPosts.sort((a, b) => {
		const dateA = new Date(a.data.published);
		const dateB = new Date(b.data.published);
		return dateA > dateB ? -1 : 1;
	});
	return sorted;
}

// 파일명 앞 번호를 읽는다. 예: "openshift/08-cli" -> 8
function postNumber(slug: string): number | null {
	const m = slug.split("/").pop()?.match(/^(\d+)-/);
	return m ? Number(m[1]) : null;
}

export async function getSortedPosts() {
	const sorted = await getRawSortedPosts();

	// 이전/다음 글은 같은 카테고리 안에서만 연결한다.
	// 카테고리가 없는 글끼리는 "미분류" 그룹으로 묶는다.
	const byCategory = new Map<string, typeof sorted>();
	for (const post of sorted) {
		const key = (post.data.category || "").trim();
		const group = byCategory.get(key);
		if (group) group.push(post);
		else byCategory.set(key, [post]);
	}

	for (const group of byCategory.values()) {
		// 카테고리 안의 모든 글 파일명이 번호(01-, 02- ...)로 시작하면 번호 순서를 따른다.
		// 그렇지 않으면 발행일 순서(이미 최신순 정렬됨)를 그대로 쓴다.
		const numbers = group.map((post) => postNumber(post.slug));
		if (numbers.every((n) => n !== null)) {
			group.sort((a, b) => (postNumber(b.slug) ?? 0) - (postNumber(a.slug) ?? 0));
		}
		// group은 뒤쪽 글(번호가 크거나 최신)이 앞에 오도록 정렬돼 있다.
		// 글 하단 왼쪽(‹) 버튼(nextSlug)은 앞 번호 글, 오른쪽(›) 버튼(prevSlug)은 다음 번호 글로 연결해
		// 왼쪽에서 오른쪽으로 읽는 순서가 되게 한다.
		for (let i = 0; i < group.length; i++) {
			const later = group[i - 1];
			const earlier = group[i + 1];
			group[i].data.nextSlug = earlier ? earlier.slug : "";
			group[i].data.nextTitle = earlier ? earlier.data.title : "";
			group[i].data.prevSlug = later ? later.slug : "";
			group[i].data.prevTitle = later ? later.data.title : "";
		}
	}

	return sorted;
}
export type PostForList = {
	slug: string;
	data: CollectionEntry<"posts">["data"];
};
export async function getSortedPostsList(): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts();

	// delete post.body
	const sortedPostsList = sortedFullPosts.map((post) => ({
		slug: post.slug,
		data: post.data,
	}));

	return sortedPostsList;
}
export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(): Promise<Tag[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const countMap: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { tags: string[] } }) => {
		post.data.tags.forEach((tag: string) => {
			if (!countMap[tag]) countMap[tag] = 0;
			countMap[tag]++;
		});
	});

	// sort tags
	const keys: string[] = Object.keys(countMap).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	return keys.map((key) => ({ name: key, count: countMap[key] }));
}

export type Category = {
	name: string;
	count: number;
	url: string;
};

export async function getCategoryList(): Promise<Category[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});
	const count: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { category: string | null } }) => {
		if (!post.data.category) {
			const ucKey = i18n(I18nKey.uncategorized);
			count[ucKey] = count[ucKey] ? count[ucKey] + 1 : 1;
			return;
		}

		const categoryName =
			typeof post.data.category === "string"
				? post.data.category.trim()
				: String(post.data.category).trim();

		count[categoryName] = count[categoryName] ? count[categoryName] + 1 : 1;
	});

	const lst = Object.keys(count).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	const ret: Category[] = [];
	for (const c of lst) {
		ret.push({
			name: c,
			count: count[c],
			url: getCategoryUrl(c),
		});
	}
	return ret;
}
