import os, subprocess, time, json, urllib.request, urllib.error, secrets, pathlib, tempfile, socket
root=pathlib.Path(__file__).resolve().parents[1]
work=tempfile.TemporaryDirectory(prefix='clm-admin-test-')
cwd=pathlib.Path(work.name)
def free_port():
 with socket.socket() as s:
  s.bind(('127.0.0.1',0));return s.getsockname()[1]
api_port,hr_port,portal_port=free_port(),free_port(),free_port()
api_base=f'http://127.0.0.1:{api_port}'
portal_base=f'http://127.0.0.1:{portal_port}'
pw=secrets.token_urlsafe(18)
env={**os.environ,'CLM_ALLOW_LEGACY_DEMO':'0','CLM_ADMIN_PASSWORD':pw,'CLM_API_PORT':str(api_port),'HR_PORT':str(hr_port),'HR_SOURCE_URL':f'http://127.0.0.1:{hr_port}','PHP_PORTAL_PORT':str(portal_port),'CLM_API_BASE':api_base}
procs=[]
def start(file, name, workdir=cwd):
 f=open(cwd/(name+'.log'),'w')
 procs.append(subprocess.Popen(['node','--import',str(root/'node_modules/tsx/dist/loader.mjs'),str(root/file)], cwd=workdir,env=env,stdout=f,stderr=subprocess.STDOUT))
def req(path, method='GET', data=None, token=None, url=api_base+'/api', expected=200,headers=None):
 h={'Content-Type':'application/json',**(headers or {})}
 if token:h['Authorization']='Bearer '+token
 r=urllib.request.Request(url+path,data=json.dumps(data).encode() if data is not None else None,method=method,headers=h)
 try:
  with urllib.request.urlopen(r, timeout=15) as x: status=x.status; body=x.read()
 except urllib.error.HTTPError as e: status=e.code;body=e.read()
 assert status==expected,(path,status,body[:300],expected)
 try:return json.loads(body)
 except:return body
try:
 start(pathlib.Path('external-hr-store/server.ts'),'hr')
 start(pathlib.Path('server/index.ts'),'api')
 start(pathlib.Path('php-lms-portal/server.ts'),'portal',root)
 for i in range(40):
  try: req('/admin/accounts',expected=401);break
  except OSError: time.sleep(.5)
 else: raise Exception('startup failed')
 req('/admin/accounts',expected=401,headers={'x-clm-role':'admin'})
 req('/auth/login','POST',{'username':'admin','password':'wrong'},expected=401)
 admin=req('/auth/login','POST',{'username':'admin','password':pw})['token']
 state=req('/admin/accounts',token=admin)
 assert state['departments'] and state['categories']
 root_account=next(a for a in state['accounts'] if a['id']=='cb-admin-co')
 req('/admin/accounts/'+root_account['id'],'PATCH',{'action':'lock','reason':'test'},admin,expected=403)
 assert not req('/clm/bootstrap',token=admin)['contracts']
 assert not req('/clm/bootstrap')['contracts']
 req('/sso/launch-token','POST',{'staffId':'cb-admin-co'},expected=401)
 req('/templates','POST',{},admin,expected=403)
 unit=state['departments'][0]; category=state['categories'][0]
 # Every business role has defaults; only explicitly granted extras are stored.
 policy=state['permissionPolicy']
 assert all(policy[r]['basic'] for r in ['creator','reviewer','approver','manager','partner'])
 assert 'contract.approve' not in [p['id'] for p in policy['creator']['basic']+policy['creator']['optional']]
 for idx, role in enumerate(['creator','reviewer','approver','manager','partner']):
  username='initial-'+role
  newpw=secrets.token_urlsafe(18)
  body={'employeeCode':'INITIAL-'+str(idx),'fullName':'Initial '+role,'username':username,'email':username+'@example.test','kind':'partner' if role=='partner' else 'internal','unitId':unit['id'],'password':newpw,'assignedRole':role}
  r=req('/admin/accounts','POST',body,admin,expected=201)
  assert r['assignment']['assignedRole']==role and r['assignment']['active'] is True
  assert r['assignment']['extraPermissions']==[]
  assert set(r['effectivePermissions'])=={p['id'] for p in policy[role]['basic']}
  assert req('/auth/login','POST',{'username':username,'password':newpw})['assignedRole']==role
  if role=='creator':
   creatorId=r['account']['id']; creatorPw=newpw
   creatorToken=req('/auth/login','POST',{'username':username,'password':newpw})['token']
 invalid={'employeeCode':'INVALID','fullName':'Invalid grant','username':'invalid-role','email':'invalid-role@example.test','kind':'internal','unitId':unit['id'],'password':secrets.token_urlsafe(18),'assignedRole':'admin'}
 req('/admin/accounts','POST',invalid,admin,expected=400)
 req('/admin/accounts','POST',{**invalid,'assignedRole':'creator','extraPermissions':['contract.approve']},admin,expected=400)
 assert not any(a['username']=='invalid-role' for a in req('/admin/accounts',token=admin)['accounts'])
 # Enforce optional rights on real endpoints, not only on the modal.
 contract={'id':'test-permissions-contract','code':'TEST-PERM','title':'Test contract','creatorId':creatorId,'creatorName':'Initial creator','unitId':unit['id'],'unitName':unit['name'],'category':category,'valueVnd':0,'version':'v1','status':'draft'}
 req('/contracts','POST',contract,creatorToken,expected=201)
 milestone={'contractId':contract['id'],'type':'acceptance','title':'Test milestone','dueDate':'2027-01-10'}
 req('/obligations','POST',milestone,creatorToken,expected=403)
 patch={'assignedRole':'creator','active':True,'reason':'Test additional permission','unitIds':[unit['id']],'categories':[category],'extraPermissions':['milestone.create']}
 req('/admin/accounts/'+creatorId+'/permission','PATCH',{**patch,'extraPermissions':['contract.approve']},admin,expected=400)
 grant=req('/admin/accounts/'+creatorId+'/permission','PATCH',patch,admin)
 assert grant['assignment']['extraPermissions']==['milestone.create']
 assert 'milestone.create' in grant['effectivePermissions']
 req('/clm/bootstrap',token=creatorToken,expected=401)
 creatorToken=req('/auth/login','POST',{'username':'initial-creator','password':creatorPw})['token']
 created=req('/obligations','POST',milestone,creatorToken,expected=201)['obligation']
 req('/obligations/'+created['id']+'/complete','PATCH',{'referenceDocNo':'TEST'},creatorToken,expected=403)
 grant=req('/admin/accounts/'+creatorId+'/permission','PATCH',{**patch,'extraPermissions':['milestone.create','milestone.complete']},admin)
 creatorToken=req('/auth/login','POST',{'username':'initial-creator','password':creatorPw})['token']
 req('/obligations/'+created['id']+'/complete','PATCH',{'referenceDocNo':'TEST'},creatorToken)
 grant=req('/admin/accounts/'+creatorId+'/permission','PATCH',{**patch,'extraPermissions':[]},admin)
 creatorToken=req('/auth/login','POST',{'username':'initial-creator','password':creatorPw})['token']
 req('/obligations','POST',milestone,creatorToken,expected=403)
 assert grant['assignment']['extraPermissions']==[]
 print('PASS: all five initial roles, defaults, extra grants, role boundaries, API enforcement and revocation')
 userpw=secrets.token_urlsafe(18)
 account=req('/admin/accounts','POST',{'employeeCode':'TEST-1','fullName':'Test Person','username':'test-user','email':'test-user@example.test','kind':'internal','unitId':unit['id'],'password':userpw},admin,expected=201)['account']
 aid=account['id']
 assert 'passwordHash' not in account
 req('/auth/login','POST',{'username':'test-user','password':userpw},expected=401)
 req('/admin/accounts/'+aid+'/permission','PATCH',{'assignedRole':'admin','active':True,'reason':'test','unitIds':[unit['id']],'categories':[category]},admin,expected=400)
 req('/admin/accounts/'+aid+'/permission','PATCH',{'assignedRole':'creator','active':True,'reason':'test','unitIds':[unit['id']],'categories':[category]},admin)
 user=req('/auth/login','POST',{'username':'test-user','password':userpw})['token']
 req('/admin/accounts',token=user,expected=401)
 req('/admin/accounts/'+aid,'PATCH',{'action':'lock','reason':'test'},admin)
 req('/clm/bootstrap',token=user,expected=401)
 req('/admin/accounts/'+aid,'PATCH',{'action':'unlock','reason':'test'},admin)
 user=req('/auth/login','POST',{'username':'test-user','password':userpw})['token']
 req('/admin/accounts/'+aid+'/permission','PATCH',{'assignedRole':'creator','active':False,'reason':'test'},admin)
 req('/clm/bootstrap',token=user,expected=401)
 req('/admin/accounts/'+aid,'PATCH',{'action':'delete','reason':'test'},admin)
 state=req('/admin/accounts',token=admin)
 assert not any(a['id']==aid for a in state['accounts'])
 assert any('Thu hồi' in e['action'] for e in state['events'])
 assert b'loginForm' in req('/',url=portal_base)
 assert req('/ued-logo.webp',url=portal_base)[:4]==b'RIFF'
 assert b'extraPermissions' in req('/admin.js',url=portal_base)
 req('/admin/accounts',url=portal_base+'/portal-api',expected=401)
 if os.getenv('CLM_TEST_BROWSER')=='1':
  from playwright.sync_api import sync_playwright
  with sync_playwright() as playwright:
   browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
   page=browser.new_page(viewport={'width':1440,'height':900})
   errors=[]
   page.on('pageerror',lambda error:errors.append(str(error)))
   page.goto(portal_base)
   page.locator('input[name=username]').fill('admin')
   page.locator('input[name=password]').fill(pw)
   page.get_by_role('button',name='Đăng nhập',exact=True).click()
   page.locator('#workspace').wait_for(state='visible')
   page.get_by_role('button',name='Tạo tài khoản').click()
   page.locator('#modal').wait_for(state='visible')
   page.get_by_role('button',name='Hủy',exact=True).click()
   page.get_by_role('button',name='Phân quyền',exact=True).click()
   page.locator('#dataTable button[data-action=permission]').first.click()
   page.locator('#grantRole').wait_for(state='visible')
   page.get_by_role('button',name='Hủy',exact=True).click()
   page.get_by_role('button',name='Lịch sử cấp quyền').click()
   assert page.locator('#dataTable').inner_text().find('Thu hồi quyền')>=0
   page.get_by_role('button',name='Đăng xuất').click()
   page.locator('#loginView').wait_for(state='visible')
   assert not errors,errors
   browser.close()
  print('PASS: browser login, account modal, permission modal, history, logout')
 print('PASS: authenticated admin, deny forged header, create, grant, lock/unlock, revoked sessions, soft delete, audit, portal proxy')
finally:
 for p in procs:p.terminate()
 for p in procs:
  try:p.wait(timeout=3)
  except: p.kill()
 work.cleanup()
