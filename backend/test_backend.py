import json, os, sys, threading, unittest
import importlib.util
from urllib.request import Request, urlopen
from http.server import ThreadingHTTPServer

for _k in ['http_proxy', 'https_proxy', 'HTTP_PROXY', 'HTTPS_PROXY']:
    os.environ.pop(_k, None)
os.environ['no_proxy'] = '*'
os.environ['NO_PROXY'] = '*'

_server_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'server.py')
_spec = importlib.util.spec_from_file_location('server', _server_path)
_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_mod)
Handler = _mod.Handler
class BackendTest(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.server=ThreadingHTTPServer(('127.0.0.1',0),Handler); cls.base='http://127.0.0.1:%s'%cls.server.server_port
  cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True); cls.thread.start()
 @classmethod
 def tearDownClass(cls): cls.server.shutdown(); cls.server.server_close()
 def call(self,path,method='GET',data=None):
  body=json.dumps(data or {}).encode() if method=='POST' else None
  req=Request(self.base+path,data=body,method=method,headers={'Content-Type':'application/json','Origin':'http://127.0.0.1:4173'})
  with urlopen(req,timeout=2) as response: return response.status,json.load(response)
 def test_01_health(self): self.assertTrue(self.call('/health')[1]['ok'])
 def test_02_model(self): self.assertEqual(self.call('/v1/model')[1]['boundary'],'wellness-adaptation-only')
 def test_03_capability(self): self.assertEqual(self.call('/v1/fhir/capability')[1]['resourceType'],'CapabilityStatement')
 def test_04_proverbs(self): self.assertGreater(len(self.call('/v1/content/proverbs')[1]['items']),1)
 def test_05_telemetry(self): self.assertEqual(self.call('/v1/telemetry','POST',{'type':'game_complete'})[0],202)
 def test_06_sync(self): self.assertTrue(self.call('/v1/sync','POST',{'id':'abc'})[1]['duplicateSafe'])
 def test_07_tts(self): self.assertFalse(self.call('/v1/tts','POST',{'text':'hello'})[1]['networkAudio'])
 def test_08_chat(self): self.assertEqual(self.call('/v1/chat','POST',{'text':'hello'})[1]['engine'],'local-rules')
 def test_09_fhir_observation(self): self.assertEqual(self.call('/v1/fhir/observation','POST',{})[0],201)
 def test_10_passport(self): self.assertTrue(self.call('/v1/passport/verify','POST',{'payload':'SS4.demo'})[1]['format'])
if __name__=='__main__': unittest.main(verbosity=2)
