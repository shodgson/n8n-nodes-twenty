## Guide

1. Install nodebuilder
```sh
git clone https://github.com/feelgood-interface/nodebuilder.git
cd nodebuilder
npm i
```

2. Get an API key from Twenty
```sh
set API_KEY <API_key_from_Twenty_settings>
```
3. Use the API key to download the OpenApi spec


```sh
curl --request GET \
        --url $TWENTY_URL/rest/open-api/core \
        --header "Accept: application/json" \
        --header "Authorization: Bearer $API_KEY" > src/input/openApi/twenty-core.json

curl --request GET \
        --url $TWENTY_URL/rest/open-api/metadata \
        --header "Accept: application/json" \
        --header "Authorization: Bearer $API_KEY" > src/input/openApi/twenty-metadata.json
```

E.g. `set TWENTY_URL http://localhost:3000`

Twenty generates OpenAPI per workspace (includes custom objects). Auth is required for the full schema; without a key you only get the empty base document. Fetch **both** `core` and `metadata` and merge them into the node OpenAPI document so the n8n node covers the complete REST API.

After download, rewrite paths so they keep the `/rest` prefix (Twenty serves `servers.url = {domain}/rest/` with paths like `/companies`). This node expects paths such as `/rest/companies` and a credential domain **without** `/rest`.

Modify api:
```sh
# Use Prettier to clean up twenty.json, and then...
jq 'walk(if type == "object" and has("enum") then .enum |= sort else . end)' src/input/openApi/twenty.json > src/input/openApi/twenty.json
```


4. Generate the node properties
```sh
# Put the merged OpenAPI document at openapi/twenty-v2.59.3-openapi.json
npm run generate
```

This rewrites `nodes/Twenty/properties.generated.json`, which is committed so the
published package has no runtime dependency on `@devlikeapro/n8n-openapi-node`.
Keep `GenericFunctions.ts` and the top of `Twenty.node.ts`.

5. Build the node
```sh
npm run build
```


## Testing

```sh
cd ~/.n8n/custom/
npm link ${N8N_NODES_TWENTY FOLDER}
```
