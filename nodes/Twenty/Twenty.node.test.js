const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { Expression } = require('n8n-workflow');
const { Twenty } = require('../../dist/nodes/Twenty/Twenty.node.js');

/**
 * Mimic how RoutingNode resolves routing.send.value:
 * strip leading `=`, then evaluate `{{ ... }}` with `$value` in scope.
 */
function resolveSendValue(expression, $value) {
	assert.match(expression, /^=\{\{.*\}\}$/);
	return Expression.resolveWithoutWorkflow(expression.slice(1), { $value });
}

function peopleFindManyProps() {
	const node = new Twenty();
	return node.description.properties.filter(
		(p) =>
			p.displayOptions?.show?.resource?.includes('People') &&
			p.displayOptions?.show?.operation?.includes('Find Many People'),
	);
}

describe('Twenty declarative routing', () => {
	test('Find Many people omits blank filter via n8n expression', () => {
		const filter = peopleFindManyProps().find((p) => p.name === 'filter');
		assert.ok(filter, 'expected filter property for Find Many people');
		assert.equal(filter.routing?.send?.type, 'query');
		assert.equal(filter.routing?.send?.value, '={{ $value || undefined }}');

		const empty = resolveSendValue(filter.routing.send.value, '');
		const filled = resolveSendValue(
			filter.routing.send.value,
			'emails.primaryEmail[eq]:test@example.com',
		);

		assert.equal(empty, undefined);
		assert.equal(filled, 'emails.primaryEmail[eq]:test@example.com');

		// Same assignment RoutingNode does; undefined qs values must not serialize.
		const qs = { limit: 60, depth: 1, filter: empty };
		assert.equal(
			JSON.stringify(qs),
			JSON.stringify({ limit: 60, depth: 1 }),
			'blank filter must not appear in the query string payload',
		);
	});

	test('optional string query/body fields use omit-empty expression', () => {
		const node = new Twenty();
		const stringSends = node.description.properties.filter(
			(p) =>
				p.type === 'string' &&
				(p.routing?.send?.type === 'query' || p.routing?.send?.type === 'body') &&
				typeof p.routing?.send?.value === 'string' &&
				!p.routing.send.value.includes('JSON.parse'),
		);

		assert.ok(stringSends.length > 0);
		for (const property of stringSends) {
			assert.equal(
				property.routing.send.value,
				'={{ $value || undefined }}',
				`${property.name} (${property.displayOptions?.show?.operation})`,
			);
		}
	});

	test('limit still sends its numeric value', () => {
		const limit = peopleFindManyProps().find((p) => p.name === 'limit');
		assert.ok(limit);
		assert.equal(limit.routing?.send?.value, '={{ $value }}');
		assert.equal(resolveSendValue(limit.routing.send.value, 60), 60);
	});
});
