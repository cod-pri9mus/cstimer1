import {server} from './serve.mjs';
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
	await page.goto(url+'?lang=ru-ru');
	await page.waitForFunction(()=>window.tools?.getCurScramble()?.[0]==='333');
	await page.evaluate(()=>extLoader.load());
	assert(await page.evaluate(()=>[...document.styleSheets].some(s=>s.href?.endsWith('/css/style.css') && s.cssRules.length)));
	const menu = page.locator('select.twolv1').first();
	const value = await menu.locator('option').filter({hasText:/^FTO/}).getAttribute('value');
	await menu.selectOption(value);
	await page.waitForFunction(()=>tools.getCurScramble()[0]==='ftoso' && tools.getCurScramble()[1]);
	const scramble = await page.evaluate(()=>tools.getCurScramble()[1]);
	console.log(scramble);
	assert(scramble.trim().split(/\s+/).length > 1);
	assert(scramble.trim().split(/\s+/).every(m=>/^(U|D|L|R|F|B|BL|BR)'?$/.test(m)));
	await page.locator(".mybutton.c6").click();
	await page.waitForFunction(()=>{
		const svg = image.draw(tools.getCurScramble()).render();
		return (svg.match(/<polygon /g) || []).length === 72 &&
			[...document.images].some(img=>img.naturalWidth && img.src==='data:image/svg+xml;base64,'+btoa(svg));
	});
	await page.evaluate(()=>document.activeElement.blur());
	await page.keyboard.press('Space',{delay:700});
	await page.waitForTimeout(500);
	await page.keyboard.press('Space');
	await page.waitForFunction(async s=>(await storage.get(1)).some(t=>t[1]===s),scramble);
	await page.reload();
	await page.waitForFunction(()=>window.tools?.getCurScramble()?.[0]==='ftoso');
	const saved = await page.evaluate(()=>storage.exportAll());
	await page.evaluate(data=>storage.importAll(data),saved);
	const imported = await page.evaluate(()=>storage.exportAll());
	assert.deepEqual(imported.session1,saved.session1);
	assert.equal(Object.values(imported).flat().length,1);
	assert(JSON.stringify(saved).includes(scramble));
	assert.deepEqual(errors,[]);
	console.log('FTO passed',url);
} finally {
	await browser.close();
	server.close();
}
