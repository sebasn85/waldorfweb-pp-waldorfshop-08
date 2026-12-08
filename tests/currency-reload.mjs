import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const template = fs.readFileSync(new URL('../resources/views/PageDesign/Partials/Header/Header.twig', import.meta.url), 'utf8');
const guard = template.split('<script>')[1].split('    function mountCurrency(){')[0] + '})();';
function navigate(href) {
    const calls = [];
    vm.runInNewContext(guard, {URL, window: {location: {href, replace: url => calls.push(url)}}});
    return calls;
}
const before = 'https://www.waldorfshop.eu/nl/p/artikel_123?pluginSetPreview=preview&currency=CHF&ShipToCountry=4&wsCurrencyReload=1&variationId=123#details';
const calls = navigate(before);
assert.equal(calls.length, 1);
assert.equal(calls[0], 'https://www.waldorfshop.eu/nl/p/artikel_123?pluginSetPreview=preview&variationId=123#details');
assert.deepEqual(navigate(calls[0]), []);
assert.deepEqual(navigate('https://www.waldorfshop.eu/?currency=CHF&ShipToCountry=4'), []);
assert.deepEqual(navigate('https://www.waldorfshop.eu/?wsCurrencyReload=0'), []);
assert.equal(new URL(navigate('https://www.waldorfshop.eu/?currency=EUR&ShipToCountry=1&wsCurrencyReload=1')[0]).search, '');
assert.match(template, /queryString\(\{[^\n]*'wsCurrencyReload': '1'/);
console.log('PASS: one clean currency reload, no loop, preview/query/hash retained');
