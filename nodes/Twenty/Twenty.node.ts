import {
	INodeProperties,
	INodeType,
	INodeTypeDescription,
	NodeConnectionTypes,
} from 'n8n-workflow';
import generatedProperties from './properties.generated.json';

const credentialName = 'twentyApi';

/**
 * The OpenAPI-generated fields always send `={{ $value }}`, so blank optional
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

const properties = omitEmptyOptionalStrings(generatedProperties as INodeProperties[]);

export class Twenty implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'TwentyDEV',
		name: 'twenty',
		icon: {
			light: 'file:twenty.svg',
			dark: 'file:twenty.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Consume the Twenty API',
		defaults: {
			name: 'Twenty',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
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
