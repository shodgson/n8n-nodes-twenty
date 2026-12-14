import {
	INodeProperties,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { N8NPropertiesBuilder, N8NPropertiesBuilderConfig } from '@devlikeapro/n8n-openapi-node';
import * as doc from './twenty-v2.59.3-openapi.json';

const config: N8NPropertiesBuilderConfig = {};
const parser = new N8NPropertiesBuilder(doc, config);

/**
 * OpenAPI-generated fields always send `={{ $value }}`, so blank optional
 * strings become `filter=` / `order_by=` / etc. Twenty then wraps an empty
 * filter as `and()` and returns 400. Omit empty optional strings instead.
 */
function omitEmptyOptionalStrings(properties: INodeProperties[]): INodeProperties[] {
	return properties.map((property) => {
		const send = property.routing?.send;
		if (
			property.type !== 'string' ||
			!send ||
			(send.type !== 'query' && send.type !== 'body') ||
			send.value !== '={{ $value }}'
		) {
			return property;
		}

		return {
			...property,
			routing: {
				...property.routing,
				send: {
					...send,
					value: '={{ $value || undefined }}',
				},
			},
		};
	});
}

const properties = omitEmptyOptionalStrings(parser.build());
const credentialName = 'twentyApi';

export class Twenty implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'TwentyDEV',
		name: 'twenty',
		icon: 'file:twenty.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Consume the Twenty API',
		defaults: {
			name: 'Twenty',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: credentialName,
				required: true,
			},
		],
		requestDefaults: {
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			baseURL: '={{$credentials.domain}}',
		},

		properties: properties,
		usableAsTool: true,
	};
}
