const {
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
} = require("@aws-sdk/lib-dynamodb");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { randomUUID } = require("node:crypto");

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const tableName = process.env.TABLE_NAME || "navetabla";
const ordersTableName = process.env.ORDERS_TABLE_NAME || tableName;
const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Accept",
};

function numberOrDefault(value, defaultValue = 0) {
  const parsed = Number(value);
  return value == null || value === "" || !Number.isFinite(parsed)
    ? defaultValue
    : parsed;
}

function matchesText(value, query) {
  return !query || String(value || "").toLowerCase().includes(String(query).toLowerCase());
}

function response(statusCode, payload) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(payload),
  };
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

function normalizeOrder(event) {
  if (!event.body || event.body.length > 100_000) {
    return { error: "El contenido de la compra no es válido." };
  }

  let payload;
  try {
    const body = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body;
    payload = JSON.parse(body);
  } catch {
    return { error: "El contenido de la compra no es JSON válido." };
  }

  if (!payload || !Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > 50) {
    return { error: "La compra debe contener entre 1 y 50 naves." };
  }

  const items = [];
  for (const item of payload.items) {
    if (
      !item ||
      typeof item.shipId !== "string" ||
      item.shipId.length < 1 ||
      item.shipId.length > 100 ||
      typeof item.model !== "string" ||
      item.model.length < 1 ||
      item.model.length > 150 ||
      typeof item.brand !== "string" ||
      item.brand.length > 150 ||
      typeof item.category !== "string" ||
      item.category.length > 100 ||
      typeof item.price !== "number" ||
      !Number.isFinite(item.price) ||
      item.price < 0 ||
      !item.options ||
      typeof item.options !== "object" ||
      Array.isArray(item.options)
    ) {
      return { error: "Hay una nave con datos incompletos o no válidos." };
    }

    const options = item.options;
    if (
      typeof options.color !== "string" ||
      typeof options.engine !== "string" ||
      typeof options.fuel !== "string" ||
      typeof options.interior !== "string" ||
      !Number.isInteger(options.seats) ||
      typeof options.navigation !== "string" ||
      typeof options.lighting !== "string" ||
      !Array.isArray(options.accessories) ||
      options.accessories.some((accessory) => typeof accessory !== "string")
    ) {
      return { error: "La configuración de una nave no es válida." };
    }

    items.push({
      shipId: item.shipId,
      brand: item.brand,
      model: item.model,
      category: item.category,
      price: item.price,
      options: {
        color: options.color,
        engine: options.engine,
        fuel: options.fuel,
        interior: options.interior,
        seats: options.seats,
        navigation: options.navigation,
        lighting: options.lighting,
        accessories: options.accessories,
      },
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const promoCode = payload.promoCode || null;
  const expectedDiscount =
    promoCode === "ORBITA2150"
      ? Math.round(subtotal * 0.1)
      : promoCode === "FIRSTFLIGHT"
        ? Math.round(subtotal * 0.05)
        : promoCode === null
          ? 0
          : null;

  if (
    expectedDiscount === null ||
    payload.subtotal !== subtotal ||
    payload.discount !== expectedDiscount ||
    payload.total !== subtotal - expectedDiscount
  ) {
    return { error: "El subtotal, descuento o total de la compra no coincide." };
  }

  return {
    order: {
      id: randomUUID(),
      entityType: "ORDER",
      createdAt: new Date().toISOString(),
      status: "SIMULATED",
      items,
      subtotal,
      discount: expectedDiscount,
      total: subtotal - expectedDiscount,
      promoCode,
    },
  };
}

async function saveOrder(event) {
  if (!ordersTableName) {
    throw new Error("La variable ORDERS_TABLE_NAME no está configurada.");
  }

  const result = normalizeOrder(event);
  if (result.error) return response(400, { message: result.error });

  await client.send(
    new PutCommand({
      TableName: ordersTableName,
      Item: result.order,
      ConditionExpression: "attribute_not_exists(id)",
    }),
  );

  const reference = `ORB-${new Date().getFullYear()}-${result.order.id.slice(0, 8).toUpperCase()}`;
  return response(201, {
    orderId: result.order.id,
    reference,
    createdAt: result.order.createdAt,
  });
}

exports.handler = async (event) => {
  const method = event.httpMethod || event.requestContext?.http?.method;
  if (method === "POST") return saveOrder(event);
  if (method !== "GET") return response(405, { message: "Método no permitido." });

  const params = event.queryStringParameters || {};
  const brand = params.brand || params.manufacturer;
  const items = await getAllItems();

  const filteredItems = items.filter(
    (item) =>
      item.entityType !== "ORDER" &&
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

  return response(200, filteredItems);
};
