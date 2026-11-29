#!/usr/bin/env python3
"""Optional local-only SmritiSetu handler; no persistence or third-party calls."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse
from uuid import uuid4
from datetime import datetime, timezone
import json, os
EVENTS=[]
def now(): return datetime.now(timezone.utc).isoformat()
def wellness_only(payload): return not any(k in payload for k in ('diagnosis','dementia_score','alzheimer_probability','patient_diagnosis'))
class Handler(BaseHTTPRequestHandler):
 server_version='SmritiSetuLocal/4.0'
 def log_message(self,fmt,*args):
  if os.getenv('SMRITI_VERBOSE')=='1': super().log_message(fmt,*args)
 def send_json(self,status,data):
  body=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
  self.send_response(status); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length',str(len(body))); self.send_header('Cache-Control','no-store'); self.send_header('X-Content-Type-Options','nosniff')
  origin=self.headers.get('Origin','')
  if origin.startswith(('http://127.0.0.1','http://localhost','capacitor://localhost')): self.send_header('Access-Control-Allow-Origin',origin); self.send_header('Vary','Origin')
  self.end_headers(); self.wfile.write(body)
 def read_json(self):
  size=int(self.headers.get('Content-Length','0'))
  if size>262144: raise ValueError('payload_too_large')
  return json.loads(self.rfile.read(size) or b'{}')
 def do_OPTIONS(self):
  self.send_response(204); self.send_header('Access-Control-Allow-Methods','GET,POST,OPTIONS'); self.send_header('Access-Control-Allow-Headers','content-type,x-smriti-local-sync'); self.end_headers()
 def do_GET(self):
  path=urlparse(self.path).path
  routes={
   '/health':{'ok':True,'service':'smritisetu-local','version':'4.0.0','time':now()},
   '/v1/model':{'model':'smriti-gbdt-auditable-v1','location':'client','boundary':'wellness-adaptation-only'},
   '/v1/fhir/capability':{'resourceType':'CapabilityStatement','status':'draft','kind':'instance','fhirVersion':'4.0.1','format':['json'],'implementation':{'description':'Pilot-only local bridge; not ABDM-certified'}},
   '/v1/content/proverbs':{'items':[{'lang':'en','text':'A quiet river still carries stories.'},{'lang':'as','text':'লাহে লাহে আগবাঢ়িলেও বাট শেষ হয়।'}]}}
  self.send_json(200,routes[path]) if path in routes else self.send_json(404,{'error':'not_found'})
 def do_POST(self):
  path=urlparse(self.path).path
  try: payload=self.read_json()
  except (ValueError,json.JSONDecodeError) as exc: self.send_json(400,{'error':str(exc)}); return
  if not wellness_only(payload): self.send_json(422,{'error':'diagnostic_fields_not_permitted','boundary':'wellness-only'}); return
  if path=='/v1/telemetry': EVENTS.append({'id':str(uuid4()),'at':now(),'type':payload.get('type','unknown')}); EVENTS[:]=EVENTS[-500:]; self.send_json(202,{'accepted':True,'count':len(EVENTS)}); return
  if path=='/v1/sync': self.send_json(202,{'accepted':True,'id':payload.get('id') or str(uuid4()),'duplicateSafe':True}); return
  if path=='/v1/tts': self.send_json(200,{'mode':'device-speech','text':str(payload.get('text',''))[:500],'networkAudio':False}); return
  if path=='/v1/chat': self.send_json(200,{'reply':'I am here with you. We can remember gently or pause for tea.','engine':'local-rules'}); return
  if path=='/v1/fhir/observation': self.send_json(201,{'resourceType':'Observation','id':str(uuid4()),'status':'preliminary','code':{'text':'Cognitive wellness activity (non-diagnostic)'},'effectiveDateTime':now(),'note':[{'text':'Pilot resource; clinician verification required.'}]}); return
  if path=='/v1/passport/verify': self.send_json(200,{'format':str(payload.get('payload','')).startswith('SS4.'),'decrypted':False,'message':'Verify locally with consented key custody'}); return
  self.send_json(404,{'error':'not_found'})
def run(host=None,port=None):
 host=host or os.getenv('SMRITI_HOST','127.0.0.1'); port=int(port or os.getenv('SMRITI_PORT','8765'))
 print('SmritiSetu local handler on http://%s:%s'%(host,port)); ThreadingHTTPServer((host,port),Handler).serve_forever()
if __name__=='__main__': run()
