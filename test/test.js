import polylabel from '../polylabel.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import water1 from './fixtures/water1.json' with {type: 'json'};
import water2 from './fixtures/water2.json' with {type: 'json'};

test('finds pole of inaccessibility for water1 and precision 1', () => {
    const p = polylabel(water1, 1);
    assert.deepEqual(p, Object.assign([3865.85009765625, 2124.87841796875], {
        distance: 288.8493574779127
    }));
});

test('finds pole of inaccessibility for water1 and precision 50', () => {
    const p = polylabel(water1, 50);
    assert.deepEqual(p, Object.assign([3854.296875, 2123.828125], {
        distance: 278.5795872381558
    }));
});

test('finds pole of inaccessibility for water2 and default precision 1', () => {
    const p = polylabel(water2);
    assert.deepEqual(p, Object.assign([3263.5, 3263.5], {
        distance: 960.5
    }));
});

test('works on degenerate polygons', () => {
    let p = polylabel([[[0, 0], [1, 0], [2, 0], [0, 0]]]);
    assert.deepEqual(p, Object.assign([0, 0], {
        distance: 0
    }));

    p = polylabel([[[0, 0], [1, 0], [1, 1], [1, 0], [0, 0]]]);
    assert.deepEqual(p, Object.assign([0, 0], {
        distance: 0
    }));
});

test('returns a boundary point at coarse precision', () => {
    const ring = [[1, 0], [2, 1], [1, 2], [0, 1]];
    for (const precision of [2, 3]) {
        const p = polylabel([ring], precision);
        assert.ok(ring.some(([x, y]) => x === p[0] && y === p[1]));
        assert.equal(p.distance, 0);
    }

    const box = [[[2, 2], [0, 2], [0, 0], [2, 0]]];
    assert.deepEqual(polylabel(box, 2), Object.assign([0, 0], {distance: 0}));
});

test('keeps the centroid seed accurate for polygons far from the origin', () => {
    const ring = [[0, 0], [4, 0], [0, 2], [0, 0]];
    const offset = 1e9;
    const local = polylabel([ring], 1);
    const translated = polylabel([ring.map(([x, y]) => [x + offset, y + offset])], 1);

    assert.ok(Math.abs(translated[0] - offset - local[0]) < 1e-6);
    assert.ok(Math.abs(translated[1] - offset - local[1]) < 1e-6);
    assert.ok(Math.abs(translated.distance - local.distance) < 1e-6);
});
