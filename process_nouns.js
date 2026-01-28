
const fs = require('fs');
const rawData = fs.readFileSync('temp_nouns.txt', 'utf8');
const lines = rawData.split('\n');

const categories = {
    people: ['man', 'woman', 'boy', 'girl', 'father', 'mother', 'brother', 'sister', 'son', 'daughter', 'uncle', 'aunt', 'doctor', 'teacher', 'police', 'king', 'queen', 'president', 'soldier', 'friend', 'enemy', 'family', 'person', 'people', 'baby', 'child', 'guy', 'lady', 'husband', 'wife', 'dad', 'mom'],
    animals: ['animal', 'cat', 'dog', 'horse', 'bird', 'fish', 'lion', 'tiger', 'bear', 'chicken', 'pig', 'cow', 'sheep', 'monkey'],
    food: ['food', 'bread', 'water', 'wine', 'beer', 'apple', 'fruit', 'meat', 'chicken', 'fish', 'tea', 'coffee', 'breakfast', 'lunch', 'dinner'],
    places: ['place', 'house', 'home', 'school', 'city', 'town', 'country', 'room', 'office', 'street', 'road', 'hospital', 'bank', 'store', 'shop'],
    body: ['body', 'head', 'hand', 'face', 'eye', 'mouth', 'arm', 'leg', 'foot', 'hair', 'heart', 'blood'],
    time: ['time', 'day', 'year', 'week', 'month', 'hour', 'minute', 'night', 'morning', 'evening', 'moment', 'life', 'age'],
    nature: ['nature', 'sun', 'moon', 'star', 'sky', 'water', 'fire', 'rain', 'wind', 'snow', 'tree', 'flower', 'sea', 'ocean', 'river'],
    objects: ['object', 'thing', 'car', 'book', 'table', 'chair', 'door', 'window', 'bed', 'phone', 'computer', 'pen', 'bag', 'money', 'box']
};

function getCategory(english) {
    const word = english.toLowerCase();
    for (const [cat, keywords] of Object.entries(categories)) {
        if (keywords.some(k => word.includes(k))) {
            return cat;
        }
    }
    return 'general';
}

let nouns = [];
let startId = 50;

lines.forEach(line => {
    const match = line.match(/^\d+\.\s+(.+)\s+-\s+(.+)\s+-\s+(.+)$/);
    if (match) {
        let english = match[1].trim();
        let french = match[2].trim();
        let genderStr = match[3].trim().toLowerCase();
        
        let gender = null;
        let number = 'singular';

        if (genderStr.startsWith('masculine')) {
            gender = 'masculine';
            if (genderStr.includes('plural')) number = 'plural';
        } else if (genderStr.startsWith('feminine')) {
            gender = 'feminine';
            if (genderStr.includes('plural')) number = 'plural';
        }

        if (gender) {
            let article = '';
            if (number === 'plural') {
                article = 'les ';
            } else {
                const firstChar = french.charAt(0).toLowerCase();
                const vowels = ['a', 'e', 'i', 'o', 'u', 'y', 'h', 'é', 'è', 'ê', 'à', 'â'];
                if (vowels.includes(firstChar)) {
                    article = "l'";
                } else {
                    article = gender === 'masculine' ? 'le ' : 'la ';
                }
            }
            
            // Clean parens
             let fullFrench = article + french.replace(/\s*\(.*\)/, '');
             let fullEnglish = english.replace(/\s*\(.*\)/, '');

            nouns.push({
                id: (startId++).toString(),
                french: fullFrench,
                english: 'the ' + fullEnglish,
                gender: gender,
                number: number,
                category: getCategory(english)
            });
        }
    }
});

console.log(JSON.stringify(nouns, null, 2));
