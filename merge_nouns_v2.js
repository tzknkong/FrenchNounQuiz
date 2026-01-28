const fs = require('fs');

const tsPath = 'src/data/frenchNouns.ts';
const jsonPath = 'new_nouns.json';

const tsContent = fs.readFileSync(tsPath, 'utf8');
const jsonContent = fs.readFileSync(jsonPath, 'utf8');

const newNouns = JSON.parse(jsonContent);

const newNounsString = newNouns.map(n => {
    return `  { id: '${n.id}', french: "${n.french}", english: "${n.english}", gender: '${n.gender}', number: '${n.number}', category: '${n.category}' }`;
}).join(',\n');

// Find the start of the array
const arrayStartMarker = 'export const frenchNouns: FrenchNoun[] = [';
const arrayStartIndex = tsContent.indexOf(arrayStartMarker);

if (arrayStartIndex === -1) {
    console.error('Could not find start of frenchNouns array');
    process.exit(1);
}

// Find the first '];' AFTER the array start
const insertionIndex = tsContent.indexOf('];', arrayStartIndex);

if (insertionIndex === -1) {
    console.error('Could not find closing bracket of frenchNouns array');
    process.exit(1);
}

const newContent = tsContent.slice(0, insertionIndex) + 
    ',\n  // Imported from frequency list\n' + 
    newNounsString + 
    '\n' + 
    tsContent.slice(insertionIndex);

fs.writeFileSync(tsPath, newContent);
console.log('Successfully merged ' + newNouns.length + ' nouns.');
