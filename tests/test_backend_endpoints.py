#!/usr/bin/env python3
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'backend'))
sys.path.insert(0, ROOT)
import runpy
runpy.run_path(os.path.join(ROOT, 'backend', 'test-backend.py'), run_name='__main__')
