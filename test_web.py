import json
import shutil
import subprocess
import unittest
from pathlib import Path
from test_demo import CASES


@unittest.skipUnless(shutil.which('node'), 'Requiere Node para comprobar la versión web')
class BrowserRules(unittest.TestCase):
    def test_web(self):
        result = subprocess.run(['node', '--input-type=module', '-e', """
            import {analyze, key} from './web/rules.js';
            import {readFileSync} from 'node:fs';
            import assert from 'node:assert/strict';
            const texts=JSON.parse(readFileSync(0,'utf8'));
            const job={title:'QA', company:'Demo', body:'Remote'};
            assert.equal(key(job),key({...job,body:' REMOTE '}));
            assert.notEqual(key(job),key({...job,company:'Other'}));
            assert.equal(analyze(texts.at(-1),3).rank,1);
            assert.equal(analyze('Do not use AI for this application.',1).manual,true);
            console.log(JSON.stringify(texts.map(s=>analyze(s,1).rank)));
        """],cwd=Path(__file__).parent,input=json.dumps([x for x,y in CASES]),text=True,capture_output=True,check=True)
        for (text, expected),actual in zip(CASES,json.loads(result.stdout),strict=True):
            with self.subTest(text=text):
                self.assertEqual(expected,actual)
