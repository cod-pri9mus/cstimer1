// Run inside the browser. Reference model follows Alg Trainer's sq1_engine.py.
export function verifyOBL() {
	function play(text, layers = [[0,1,1,2,3,3,4,5,5,6,7,7],[8,8,9,10,10,11,12,12,13,14,14,15]]) {
		for (const token of text.split(/\s+/)) {
			if (token === '/') {
				if (layers.some(a=>a[0]===a[11] || a[5]===a[6])) throw Error('Blocked slice '+text);
				layers = layers.map((a,i)=>layers[1-i].slice(0,6).concat(a.slice(6)));
			} else {
				const turns = JSON.parse('['+token.slice(1,-1)+']');
				layers = layers.map((a,i)=>a.map((_,j)=>a[(j+turns[i]+12)%12]));
			}
		}
		return layers;
	}
	function snapshot(layers) {
		return layers.map(a=>a.flatMap((p,i)=>p===a[(i+11)%12] ? [] : [[i,Number(p>=8)]]));
	}
	function pattern(shape) {
		return [0,1].map(invert=>shape.map(layer=>{
			const pairs = layer.map(([start,c],i)=>[(layer[(i+1)%layer.length][0]+12-start)%12,c^invert]);
			const rotations = pairs.map((_,i)=>pairs.slice(i).concat(pairs.slice(0,i)));
			return rotations.sort()[0].map(p=>p.join('')).join('');
		}).join('/')).sort()[0].replace(/[12]([01])/g,'$1');
	}
	const trainer = oblTrainer;
	const issued = new Set();
	for (const [index,row] of oblCases.entries()) {
		const [id,,setup,solution,expected] = row;
		for (let phase=-1; phase<16; phase++) {
			const item = trainer.variant(index,Math.max(phase,0));
			if (phase<0 && (item.scramble!==setup || item.solution!==solution)) throw Error('Base '+id);
			if (phase>=0) issued.add(item.scramble);
			const state = play(item.scramble);
			const shape = snapshot(state);
			const sc = trainer.apply(item.scramble);
			if (JSON.stringify(shape)!==JSON.stringify(trainer.snapshot(sc))) throw Error('Shape '+id);
			if (pattern(shape)!==expected) throw Error('Pattern '+id+' '+pattern(shape)+' '+expected);
			for (const layer of shape) {
				const colors = [...trainer.draw(layer).matchAll(/fill="(.*?)"/g)].map(m=>m[1]);
				if (colors.join()!==layer.map(p=>p[1]?'#fff':'#0a0a0a').join()) throw Error('SVG '+id);
			}
			const result = play(item.solution,state);
			const solved = trainer.snapshot(trainer.apply(item.solution,sc));
			if (JSON.stringify(snapshot(result))!==JSON.stringify(solved) ||
				solved.some((layer,i)=>layer.length!==8 || layer.some(([start,c],j)=>
					c!==i || (layer[(j+2)%8][0]-start+12)%12!==3))) throw Error('Solution '+id);
		}
	}
	return [oblCases.length,issued.size];
}
