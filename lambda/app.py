import json, os, boto3
from decimal import Decimal
table=boto3.resource('dynamodb').Table(os.environ['TABLE_NAME'])
def handler(event, context):
    q=event.get('queryStringParameters') or {}
    items=table.scan().get('Items',[])
    for key in ('brand','model','country','category'):
        if q.get(key): items=[x for x in items if q[key].lower() in str(x.get(key,'')).lower()]
    if q.get('maxPrice'): items=[x for x in items if float(x.get('price',0))<=float(q['maxPrice'])]
    body=json.dumps(items,default=lambda x: float(x) if isinstance(x,Decimal) else str(x))
    return {'statusCode':200,'headers':{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'},'body':body}
