import {verifyOBL} from './verify-obl.mjs';
import {server} from './serve.mjs';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium} = createRequire(import.meta.url)('playwright-core');
const browser = await chromium.launch({channel: process.platform === 'win32' ? 'msedge' : 'chrome'});
try {
	server.listen(0,'127.0.0.1');
	await new Promise(resolve=>server.once('listening',resolve));
	const url = process.argv[2] || 'http://localhost:' + server.address().port + '/cstimer1/';
	const page = await browser.newPage();
	const errors = [];
	page.on('pageerror', e=>errors.push(e.message));
	if (!process.argv[2]) {
		// Prime the old cache-first worker with stale HTML and JS before deploying.
		const [serve] = server.listeners('request');
		function legacy(req,res) {
			if (req.url.endsWith('/sw.js')) return res.writeHead(200,{'Content-Type':'text/javascript'}).end(readFileSync('dist/sw.js'));
			if (req.url.endsWith('/')) return res.end('<title>Legacy</title>');
			if (req.url.endsWith('/js/cstimer.js')) return res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'max-age=600'}).end('window.legacy=true');
			return serve(req,res);
		}
		server.off('request',serve).on('request',legacy);
		await page.goto(url);
		await page.evaluate(async ()=>{
			await navigator.serviceWorker.register('sw.js');
			await navigator.serviceWorker.ready;
		});
		server.off('request',legacy).on('request',serve);
		await page.reload();
		assert.equal(await page.title(),'Legacy');
	}
	await page.goto(url+'?lang=ru-ru');
	await page.waitForFunction(()=>window.tools?.getCurScramble()?.[0]==='333');
	await page.evaluate(()=>extLoader.load());
	assert(await page.evaluate(()=>[...document.styleSheets].some(s=>s.href?.includes('/css/style.css?v=') && s.cssRules.length)));
	const menu = page.locator('select.twolv1').first();
	const standard = await menu.inputValue();
	const modes = page.locator('#scrambleDiv select.twolv2');
	async function selectOBL() {
		await menu.selectOption({label:'Скваер'});
		const labels = await modes.locator('option').allTextContents();
		assert.deepEqual(labels.slice(1,4), ['CSP','PLL','OBL']);
		await modes.selectOption({label:'OBL'});
	}
	async function solve() {
		const text = await page.evaluate(()=>tools.getCurScramble()[1]);
		await page.evaluate(()=>document.activeElement.blur());
		await page.keyboard.press('Space',{delay:700});
		await page.waitForTimeout(500);
		await page.keyboard.press('Space');
		await page.waitForFunction(async s=>(await storage.get(1)).some(t=>t[1]===s),text);
		return text;
	}
	const ordinary = await solve();
	await selectOBL();
	const panel = page.locator('#oblTrainer');
	await panel.waitFor();
	assert.deepEqual(await page.evaluate(verifyOBL),[185,2960]);
	const auf = panel.locator('input');
	assert.equal(await auf.isChecked(),false);
	const base = await page.evaluate(()=>tools.getCurScramble()[1]);
	assert(await page.evaluate(s=>oblCases.some(row=>row[2]===s),base));
	await auf.check();
	await auf.uncheck();
	assert.equal(await page.evaluate(()=>tools.getCurScramble()[1]),base);
	await auf.check();
	await panel.locator('button').click();
	await panel.locator('.oblAnswer').waitFor();
	await page.locator('.mybutton.c6').click();
	await page.waitForFunction(()=>[...document.querySelectorAll('#toolsDiv img')].some(img=>
		img.naturalWidth && img.src==='data:image/svg+xml;base64,'+btoa(image.draw(tools.getCurScramble()).render())));
	assert(await page.evaluate(()=>{
		const text = tools.getCurScramble()[1];
		const state = oblTrainer.apply(text);
		const standard = image.draw(['sqrs',text,0]).render();
		const obl = image.draw(tools.getCurScramble()).render();
		const solution = document.querySelector('.oblAnswer').textContent;
		const solved = oblTrainer.snapshot(oblTrainer.apply(solution,state));
		return !document.querySelector('#oblTrainer svg') && standard.includes('#ff0') &&
			(obl.match(/fill:#(?:000|fff);stroke:#737989;/g) || []).length === 16 &&
			!obl.includes('#ff0') && !standard.includes('#737989') &&
			solved.every((layer,i)=>layer.every(p=>p[1]===i));
	}));
	const scramble = await solve();
	await page.reload();
	await page.waitForFunction(()=>window.tools?.getCurScramble()?.[0]==='nocache_sqobl');
	assert(await auf.isChecked());
	await menu.selectOption(standard);
	await page.waitForFunction(()=>tools.getCurScramble()[0]==='333');
	assert(await panel.isHidden());
	const saved = await page.evaluate(()=>storage.exportAll());
	await page.evaluate(data=>storage.importAll(data),saved);
	const imported = await page.evaluate(()=>storage.exportAll());
	assert.deepEqual(imported.session1,saved.session1);
	assert.deepEqual(imported.session1.map(time=>time[1]),[ordinary,scramble]);
	await selectOBL();
	await panel.waitFor();
	await page.locator("#scrambleDiv .title input").click();
	await page.waitForFunction(()=>{
		const images = [...document.querySelectorAll(".sflt img")];
		return images.length===185 && images.every(img=>img.naturalWidth);
	});
	assert.deepEqual(errors,[]);
	console.log('Passed: 185 base cases, 2960 AUF variants, 3x3 and OBL solves, reload and import',url);
} finally {
	await browser.close();
	server.close();
}
