const {
  DynamoDBDocumentClient,
  ScanCommand,
} = require("@aws-sdk/lib-dynamodb");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const tableName = process.env.TABLE_NAME;

function numberOrDefault(value, defaultValue = 0) {
  const parsed = Number(value);
  return value == null || value === "" || !Number.isFinite(parsed)
    ? defaultValue
    : parsed;
}

function matchesText(value, query) {
  return !query || String(value || "").toLowerCase().includes(String(query).toLowerCase());
}

async function getAllItems() {
  const items = [];
  let lastKey;

  do {
    const result = await client.send(
      new ScanCommand({
        TableName: tableName,
        ExclusiveStartKey: lastKey,
      }),
    );
    items.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;
  } while (lastKey);

  return items;
}

exports.handler = async (event) => {
  const params = event.queryStringParameters || {};
  const brand = params.brand || params.manufacturer;
  const items = await getAllItems();

  const filteredItems = items.filter(
    (item) =>
      matchesText(item.brand, brand) &&
      matchesText(item.model, params.model) &&
      matchesText(item.country, params.country) &&
      matchesText(item.category, params.category) &&
      (!params.maxPrice ||
        numberOrDefault(item.price) <= numberOrDefault(params.maxPrice)) &&
      (!params.minSpeed ||
        numberOrDefault(item.maxSpeed ?? item.speed) >=
          numberOrDefault(params.minSpeed)) &&
      (!params.minCapacity ||
        numberOrDefault(item.capacityCount ?? item.capacity) >=
          numberOrDefault(params.minCapacity)),
  );

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Accept",
    },
    body: JSON.stringify(filteredItems),
  };
};
