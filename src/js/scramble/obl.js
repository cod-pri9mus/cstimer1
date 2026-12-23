// Square-1 OBL. Adapted from Alg Trainer v2.0.0 (obl.py and visualization.js).
var oblTrainer = ISCSTIMER && execMain(function() {
	var type = 'nocache_sqobl';
	var phases = [0, 3, 6, -3];
	var issued = new Map();

	// A 90 degree turn preserves the corner/edge phase and both slice boundaries.
	// Combine adjacent turns so other csTimer consumers see one pair per slice.
	function variant(index, phase) {
		var row = oblCases[index];
		var top = phases[phase >> 2], bottom = phases[phase & 3];
		function adjust(sign) {
			return function(_, a, b) {
				return '(' + ((+a + sign * top + 17) % 12 - 5) + ',' +
					((+b + sign * bottom + 17) % 12 - 5) + ')';
			};
		}
		return {
			index: index,
			scramble: row[2].replace(/\((-?\d+),(-?\d+)\)$/, adjust(1)),
			solution: row[3].replace(/^\((-?\d+),(-?\d+)\)/, adjust(-1))
		};
	}

	function generate(index) {
		var item = variant(index, kernel.getProp('oblAUF', false) ? mathlib.rn(16) : 0);
		issued.set(item.scramble, item);
		return item.scramble;
	}

	scrMgr.reg(type, function(_, len, state) {
		return generate(state == null ? mathlib.rn(oblCases.length) : state);
	}, [oblCases.map(function(row) { return row[1]; }), mathlib.valuedArray(oblCases.length, 1), thumbnail]);

	function apply(text, sc) {
		sc = sc || new sq1.SqCubie();
		text.split('/').forEach(function(pair, i) {
			if (i) {
				for (var p = 0; p < 24; p += 6) {
					if (sc.pieceAt(p) == sc.pieceAt(p % 12 ? p - 1 : p + 11)) {
						throw Error('Illegal Square-1 slice: ' + text);
					}
				}
				sc.doMove(0);
			}
			if (!pair.trim()) return;
			var m = /^\s*\((-?\d+),(-?\d+)\)\s*$/.exec(pair);
			if (!m) throw Error('Invalid Square-1 turn: ' + pair);
			var u = (+m[1] + 12) % 12, d = (+m[2] + 12) % 12;
			if (u) sc.doMove(u);
			if (d) sc.doMove(-d);
		});
		return sc;
	}

	function snapshot(sc) {
		// Alg Trainer swaps the first six units of both layers. SqCubie swaps UR and DL.
		return [0, 12].map(function(offset) {
			var pieces = [];
			function at(i) { return sc.pieceAt(offset + (i + (offset ? 12 : 6)) % 12); }
			for (var i = 0; i < 12; i++) {
				if (at(i) != at(i - 1)) pieces.push([i, at(i) < 8 ? 0 : 1]);
			}
			return pieces;
		});
	}

	function draw(layer) {
		function point(unit, radius) {
			var angle = -Math.PI / 2 - unit * Math.PI / 6;
			return [90 + radius * Math.cos(angle), 90 + radius * Math.sin(angle)];
		}
		var svg = '<svg viewBox="0 0 180 180" aria-hidden="true"><g transform="rotate(180 90 90)" stroke="#737989" stroke-width="2" stroke-linejoin="round">';
		layer.forEach(function(piece, i) {
			var start = piece[0], end = i + 1 < layer.length ? layer[i + 1][0] : layer[0][0] + 12;
			var points = [[90, 90], point(start, 62)];
			if (end - start == 2) points.push(point(start + 1, 62 * (Math.cos(Math.PI / 6) + .5)));
			points.push(point(end, 62));
			svg += '<polygon points="' + points.join(' ') + '" fill="' + (piece[1] ? '#fff' : '#0a0a0a') + '"/>';
		});
		return svg + '</g></svg>';
	}

	function thumbnail(index, img) {
		var layers = snapshot(apply(oblCases[index][2]));
		var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180">' +
			layers.map(function(layer, i) {
				return draw(layer).replace('<svg ', '<svg x="' + i * 180 + '" width="180" height="180" ');
			}).join('') + '</svg>';
		img.attr('src', 'data:image/svg+xml;base64,' + btoa(svg));
	}

	function mount(div, replace) {
		var ru = LANG_CUR == 'ru-ru';
		var panel = $('<div id="oblTrainer">').hide().appendTo(div);
		var diagrams = $('<div class="oblLayers">').appendTo(panel);
		var controls = $('<div>').appendTo(panel);
		var name = $('<strong>').appendTo(controls);
		var auf = $('<input type="checkbox">');
		$('<label>').append(auf, ' AUF').appendTo(controls);
		var reveal = $('<button type="button">').appendTo(controls);
		var answer = $('<div class="oblAnswer">').appendTo(controls);
		var current;
		function toggle(show) {
			answer.toggle(show);
			reveal.text(show ? (ru ? 'Скрыть' : 'Hide') : (ru ? 'Решение' : 'Solution'));
		}
		reveal.click(function() {
			toggle(!answer.is(':visible'));
			kernel.blur();
		});
		auf.change(function() {
			kernel.setProp('oblAUF', this.checked);
			replace(generate(current.index));
			kernel.blur();
		});
		function render(signal, value) {
			current = value[0] == type && issued.get(value[1]);
			div.toggleClass('oblActive', !!current);
			panel.toggle(!!current);
			if (!current) return;
			name.text(oblCases[current.index][1]);
			auf.prop('checked', kernel.getProp('oblAUF', false)).prop('disabled', kernel.getProp('scrType') != type);
			answer.text(current.solution);
			toggle(false);
			diagrams.empty();
			snapshot(apply(value[1])).forEach(function(layer, i) {
				var label = (ru ? ['Верх', 'Низ'] : ['Top', 'Bottom'])[i];
				diagrams.append($('<div>').html(draw(layer)).append($('<small>').text(label)));
			});
		}
		kernel.regListener('obl', 'scramble', render);
		kernel.regListener('obl', 'scrambleX', render);
	}
	return {mount: mount, variant: variant, apply: apply, snapshot: snapshot, draw: draw};
});
