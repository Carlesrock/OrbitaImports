import json
import os
from decimal import Decimal

import boto3


table = boto3.resource('dynamodb').Table(os.environ['TABLE_NAME'])


def _number(value, default=0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _matches_text(value, query):
    return not query or query.casefold() in str(value or '').casefold()


def handler(event, context):
    params = event.get('queryStringParameters') or {}
    brand = params.get('brand') or params.get('manufacturer')

    scan_args = {}
    items = []
    while True:
        page = table.scan(**scan_args)
        items.extend(page.get('Items', []))
        last_key = page.get('LastEvaluatedKey')
        if not last_key:
            break
        scan_args['ExclusiveStartKey'] = last_key

    items = [item for item in items if
        _matches_text(item.get('brand'), brand) and
        _matches_text(item.get('model'), params.get('model')) and
        _matches_text(item.get('country'), params.get('country')) and
        _matches_text(item.get('category'), params.get('category')) and
        (not params.get('maxPrice') or _number(item.get('price')) <= _number(params.get('maxPrice'))) and
        (not params.get('minSpeed') or _number(item.get('maxSpeed', item.get('speed'))) >= _number(params.get('minSpeed'))) and
        (not params.get('minCapacity') or _number(item.get('capacityCount', item.get('capacity'))) >= _number(params.get('minCapacity')))
    ]

    body = json.dumps(items, default=lambda value: float(value) if isinstance(value, Decimal) else str(value))
    return {
        'statusCode': 200,
        'headers': {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type,Accept'
        },
        'body': body
    }
