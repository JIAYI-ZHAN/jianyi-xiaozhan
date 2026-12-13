<template>
  <header><strong>剪艺小展</strong><span>展品管理</span><el-button v-if="token" text @click="logout">退出登录</el-button></header>
  <main>
    <section class="intro"><h1>整理展品，发布展览。</h1><p>发布后，观众可在移动展馆刷新查看。</p></section>
    <el-alert v-if="error" :title="error" type="error" show-icon />
    <el-form v-if="!token" class="panel login" label-position="top" @submit.prevent="login">
      <h2>管理员登录</h2>
      <el-form-item label="用户名"><el-input v-model="credentials.username" autocomplete="username" /></el-form-item>
      <el-form-item label="密码"><el-input v-model="credentials.password" type="password" autocomplete="current-password" /></el-form-item>
      <el-button native-type="submit" type="primary" :loading="busy">登录</el-button>
    </el-form>
    <section v-else class="panel" v-loading="busy">
      <div class="row"><h2>展品列表</h2><el-button type="primary" @click="edit()">新增展品</el-button></div>
      <el-table :data="items" empty-text="暂无展品">
        <el-table-column label="标题" prop="title" min-width="130" />
        <el-table-column label="简介" prop="summary" min-width="180" show-overflow-tooltip />
        <el-table-column label="状态" width="90"><template #default="{row}">{{ row.status === 'published' ? '已发布' : '草稿' }}</template></el-table-column>
        <el-table-column label="操作" width="90"><template #default="{row}"><el-button text @click="edit(row)">编辑</el-button></template></el-table-column>
      </el-table>
      <el-pagination v-if="total>10" v-model:current-page="page" :page-size="10" layout="prev, pager, next" :total="total" @current-change="load" />
    </section>
    <el-dialog v-model="opened" :title="form.id ? '编辑展品' : '新增展品'" width="min(92vw,620px)">
      <el-alert v-if="formError" :title="formError" type="error" show-icon />
      <el-form label-position="top" @submit.prevent="save(form.status)">
        <el-form-item label="展品标题"><el-input v-model="form.title" maxlength="80" /></el-form-item>
        <el-form-item label="卡片简介"><el-input v-model="form.summary" type="textarea" maxlength="240" /></el-form-item>
        <el-form-item label="展签正文"><el-input v-model="form.body" type="textarea" :rows="4" maxlength="3500" /></el-form-item>
        <el-form-item label="观察提示"><el-input v-model="form.observation" type="textarea" maxlength="300" /></el-form-item>
        <el-button v-if="!form.id || form.status==='draft'" type="primary" :loading="saving" native-type="submit">保存草稿</el-button>
        <template v-if="form.id">
          <el-button v-if="form.status==='draft'" :disabled="saving" @click="save('published')">发布</el-button>
          <template v-else><el-button type="primary" native-type="submit" :loading="saving">保存更新</el-button><el-button :disabled="saving" @click="save('draft')">撤回为草稿</el-button></template>
        </template>
      </el-form>
    </el-dialog>
  </main>
</template>
<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
const token = ref('');
const items = ref([]);
const credentials = reactive({username:'',password:''});
const fresh = () => ({title:'',summary:'',body:'',observation:'',status:'draft'});
const form = ref(fresh());
const [opened,busy,saving] = [ref(false),ref(false),ref(false)];
const [error,formError] = [ref(''),ref('')];
const [page,total] = [ref(1),ref(0)];
async function request(path, method='GET', body) {
  const headers = token.value ? { Authorization:'Bearer '+token.value } : {};
  if (body) headers['Content-Type']='application/json';
  const response = await fetch('/api'+path,{method,headers,body:body ? JSON.stringify(body) : undefined});
  const result = await response.json();
  if (!response.ok || result.code!==0) throw new Error(result.message);
  return result.data;
}
async function load() {
  busy.value=true;
  error.value='';
  try{ const data=await request('/admin/exhibits?page='+page.value); items.value=data.items; total.value=data.total; }
  catch(err){error.value=err.message;}
  finally{busy.value=false;}
}
async function login(){
  if(busy.value)return;
  busy.value=true; error.value='';
  try{ token.value=(await request('/auth/login','POST',credentials)).token; credentials.password=''; await load(); }
  catch(err){error.value=err.message;}
  finally{busy.value=false;}
}
async function logout(){
  try{await request('/auth/logout','POST');}catch{/* 会话也会自动过期 */}
  token.value='';items.value=[];page.value=1;
}
function edit(row){form.value=row ? {...row} : fresh();formError.value='';opened.value=true;}
async function save(status){
  if(saving.value)return;
  saving.value=true; formError.value='';
  try{
    const {id,title,summary,body,observation}=form.value;
    await request('/admin/exhibits'+(id ? '/'+id : ''),id ? 'PUT' : 'POST',{title,summary,body,observation,status});
    opened.value=false;ElMessage.success('展品已保存');await load();
  }catch(err){formError.value=err.message;}
  finally{saving.value=false;}
}
</script>
<style>
:root{font-family:"Microsoft YaHei",sans-serif;color:#40342a;background:#e8dcc7;--el-color-primary:#8b392c}
body{margin:0} header{display:flex;align-items:center;gap:18px;padding:18px max(22px,calc((100% - 1060px)/2));border-bottom:1px solid #c6a889;white-space:nowrap}header strong{color:#8b392c;font-size:21px}header span{color:#735645}
main{max-width:1060px;margin:0 auto;padding:35px 22px 64px}.intro{background:#d4b895;border-radius:24px;padding:30px;margin-bottom:20px}h1{font:700 clamp(30px,5vw,53px) "Songti SC",SimSun,serif;margin:0}h2{margin-top:0}.panel{padding:24px;margin-top:20px;border:1px solid #c6a889;border-radius:22px;background:#f5ead6}.login{max-width:410px}.row{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.el-pagination{margin-top:14px}
</style>
