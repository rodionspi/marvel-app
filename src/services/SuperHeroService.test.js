import { transformCharacter, PLACEHOLDER_IMAGE } from './SuperHeroService';

const thor = {
    id: 659,
    name: 'Thor',
    powerstats: {intelligence: 69, strength: 100, speed: 83, durability: 100, power: 100, combat: 100},
    appearance: {race: 'Asgardian', height: ["6'6", '198 cm'], weight: ['640 lb', '288 kg']},
    biography: {
        fullName: 'Thor Odinson',
        publisher: 'Marvel Comics',
        alignment: 'good',
        firstAppearance: 'Journey into Mystery #83 (August, 1962)',
        placeOfBirth: '-',
    },
    work: {occupation: 'King of Asgard', base: 'null'},
    images: {xs: 'xs.jpg', sm: 'sm.jpg', md: 'md.jpg', lg: 'lg.jpg'},
};

describe('transformCharacter', () => {
    it('keeps the id and name', () => {
        const char = transformCharacter({...thor, id: '659'});

        expect(char.id).toBe(659);
        expect(char.name).toBe('Thor');
    });

    it('lists biography details and skips placeholder values', () => {
        const {details} = transformCharacter(thor);

        expect(details).toEqual([
            {name: 'Full name', value: 'Thor Odinson'},
            {name: 'Publisher', value: 'Marvel Comics'},
            {name: 'Alignment', value: 'good'},
            {name: 'First appearance', value: 'Journey into Mystery #83 (August, 1962)'},
            {name: 'Race', value: 'Asgardian'},
            {name: 'Height', value: "6'6, 198 cm"},
            {name: 'Weight', value: '640 lb, 288 kg'},
            {name: 'Occupation', value: 'King of Asgard'},
        ]);
    });

    it('turns power stats into named numbers', () => {
        const {powerstats} = transformCharacter({...thor, powerstats: {intelligence: 69, speed: 'n/a'}});

        expect(powerstats).toEqual([{name: 'Intelligence', value: 69}]);
    });

    it('builds a description from the biography', () => {
        const {description, fullDescription} = transformCharacter(thor);

        expect(fullDescription).toBe(
            "Thor's full name is Thor Odinson. First appeared in Journey into Mystery #83 (August, 1962). Publisher: Marvel Comics"
        );
        expect(description).toBe(fullDescription);
    });

    it('shortens long descriptions for the cards', () => {
        const longName = 'X'.repeat(300);
        const {description, fullDescription} = transformCharacter({...thor, biography: {fullName: longName}});

        expect(fullDescription).toContain(longName);
        expect(description).toHaveLength(213);
        expect(description.endsWith('...')).toBe(true);
    });

    it('falls back to placeholder texts without a biography', () => {
        const char = transformCharacter({id: 1, name: 'Nobody'});

        expect(char.description).toBe('There is no description for this character');
        expect(char.fullDescription).toBe('There is no biography information for this character');
        expect(char.details).toEqual([]);
        expect(char.powerstats).toEqual([]);
    });

    it('prefers the medium image and falls back to a placeholder', () => {
        expect(transformCharacter(thor).thumbnail).toBe('md.jpg');
        expect(transformCharacter({...thor, images: {sm: 'sm.jpg'}}).thumbnail).toBe('sm.jpg');
        expect(transformCharacter({...thor, images: undefined}).thumbnail).toBe(PLACEHOLDER_IMAGE);
    });

    it('links to a Wikipedia search for the character', () => {
        expect(transformCharacter(thor).wiki).toBe(
            'https://en.wikipedia.org/wiki/Special:Search?search=Thor%20(Marvel%20Comics)'
        );
        expect(transformCharacter({id: 2, name: 'Spider-Man'}).wiki).toBe(
            'https://en.wikipedia.org/wiki/Special:Search?search=Spider-Man'
        );
    });
});
