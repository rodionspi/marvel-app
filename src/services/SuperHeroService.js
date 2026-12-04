import { useCallback } from "react";
import { useHttp } from "../hooks/http.hook";
import { _apiBase } from "../resources/apiKey";

const _baseOffset = 1;

export const PLACEHOLDER_IMAGE = "https://placehold.co/300x300?text=No+Image";

const normalizeValue = (value) => {
	if (Array.isArray(value)) {
		return value.map(normalizeValue).filter(Boolean).join(", ");
	}

	if (!value || value === "-" || value === "null") {
		return "";
	}

	return value;
};

const trimText = (text, maxLength = 210) => {
	if (!text) {
		return "There is no description for this character";
	}

	return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
};

const titleCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const createDetails = (char) => {
	const biography = char.biography || {};
	const appearance = char.appearance || {};
	const work = char.work || {};

	return [
		["Full name", biography.fullName],
		["Publisher", biography.publisher],
		["Alignment", biography.alignment],
		["First appearance", biography.firstAppearance],
		["Place of birth", biography.placeOfBirth],
		["Race", appearance.race],
		["Height", appearance.height],
		["Weight", appearance.weight],
		["Occupation", work.occupation],
		["Base", work.base],
	]
		.map(([name, value]) => ({ name, value: normalizeValue(value) }))
		.filter(item => item.value);
};

const createPowerstats = (char) => Object.entries(char.powerstats || {})
	.map(([name, value]) => ({ name: titleCase(name), value: Number(value) }))
	.filter(stat => Number.isFinite(stat.value));

const createDescription = (char) => {
	const biography = char.biography || {};
	const fullName = normalizeValue(biography.fullName);
	const firstAppearance = normalizeValue(biography.firstAppearance);
	const publisher = normalizeValue(biography.publisher);

	return [
		fullName && `${char.name}'s full name is ${fullName}`,
		firstAppearance && `First appeared in ${firstAppearance}`,
		publisher && `Publisher: ${publisher}`,
	].filter(Boolean).join(". ");
};

// Wikipedia jumps straight to the article when the title matches, e.g. "Thor (Marvel Comics)",
// and shows search results otherwise.
const createWikiUrl = (name, publisher) => {
	const query = publisher ? `${name} (${publisher})` : name;
	return `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`;
};

export const transformCharacter = (char) => {
	const fullDescription = createDescription(char);
	const images = char.images || {};
	const imageUrl = images.md || images.lg || images.sm || images.xs;

	return {
		id: Number(char.id),
		name: char.name,
		description: trimText(fullDescription),
		fullDescription: fullDescription || "There is no biography information for this character",
		thumbnail: imageUrl || PLACEHOLDER_IMAGE,
		wiki: createWikiUrl(char.name, normalizeValue(char.biography?.publisher)),
		details: createDetails(char),
		powerstats: createPowerstats(char),
	};
};

const isValidId = (id) => /^[1-9]\d*$/.test(String(id));

const useSuperHeroService = () => {
	const { loading, request, error, clearError } = useHttp();

	const getAllCharacters = useCallback(async (offset = _baseOffset, { signal } = {}) => {
		const page = await request(`${_apiBase}/page/${offset}`, { signal });

		return {
			characters: page.characters.map(transformCharacter),
			nextOffset: page.nextOffset,
			ended: page.ended,
		};
	}, [request]);

	// Resolves to { characters, total }: the best matches first, total counts every match.
	const getCharacterByName = useCallback(async (name, { signal } = {}) => {
		const res = await request(`${_apiBase}/search/${encodeURIComponent(name.trim())}`, { signal });
		const results = Array.isArray(res.results) ? res.results : [];

		return {
			characters: results.map(transformCharacter),
			total: Number.isInteger(res.total) ? res.total : results.length,
		};
	}, [request]);

	// Resolves to null when no character has this id.
	const getCharacter = useCallback(async (id, { signal } = {}) => {
		if (!isValidId(id)) {
			return null;
		}

		const char = await request(`${_apiBase}/${id}`, { signal, allowNotFound: true });
		return char ? transformCharacter(char) : null;
	}, [request]);

	const getRandomCharacter = useCallback(async ({ signal } = {}) => {
		const char = await request(`${_apiBase}/random`, { signal });
		return transformCharacter(char);
	}, [request]);

	return {
		loading,
		error,
		clearError,
		getAllCharacters,
		getCharacterByName,
		getCharacter,
		getRandomCharacter,
	};
};

export default useSuperHeroService;
