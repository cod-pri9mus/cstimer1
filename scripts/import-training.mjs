// Usage: node scripts/import-training.mjs <Alg Trainer checkout>
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const revision = '63288ade10515dcd3e2fbcf54ee3c8994e240de3';
const sets = ['cs','eo','co','ep','cp','obl','3-f2l','3-oll','3-pll','3-zbll','3-zbls',
	'fto-l2c','fto-lbt','fto-1l3t','fto-2l3t','fto-3l3t'];
let output = '// Alg Trainer ' + revision + '\n// id, name, group, setup, solution, optional pattern\nvar trainingCases = {\n';
for (const set of sets) {
	const path = 'data/' + (set==='cs'?'':set+'/') + 'algorithms.json';
	const file = join(process.argv[2],path);
	const git = (...args)=>execFileSync('git',['-C',process.argv[2],...args],{encoding:'utf8'}).trim();
	if (git('hash-object',path)!==git('rev-parse',revision+':'+path)) throw Error('Wrong revision: '+path);
	const key = set.startsWith('3-') ? '333'+set.slice(2) : set.startsWith('fto-') ? set.replace('-','') : 'sq'+set;
	const rows = JSON.parse(readFileSync(file,'utf8')).cases.map(c=>{
		const setup = c.base_setup ?? c.setup ?? null;
		if (!c.solution || (!setup && !['3-f2l','3-oll','3-pll'].includes(set))) throw Error(c.id);
		const row = [c.id,c.name,c.group || '',setup,c.solution];
		if (c.obl_pattern || c.signature) row.push(c.obl_pattern || c.signature);
		if (set === 'cs') row.push(c.orientation);
		return '\t\t'+JSON.stringify(row);
	});
	output += '\t'+JSON.stringify(key)+': [\n'+rows.join(',\n')+'\n\t],\n';
	console.log(set,rows.length);
}
writeFileSync('src/js/scramble/training_cases.js',output+'};\n');
