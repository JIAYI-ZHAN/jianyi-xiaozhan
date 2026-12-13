<template>
  <view class="shell">
    <button size="mini" class="action back" @click="back">返回展馆</button>
    <view v-if="loading" class="card">正在加载…</view>
    <view v-else-if="error" class="card"><text class="copy">{{error}}</text><button size="mini" class="action" @click="load">重试</button></view>
    <template v-else-if="item">
      <text class="h1">{{item.title}}</text><text class="copy summary">{{item.summary}}</text>
      <view v-if="item.image" class="card picture"><image :src="media(item.image.path)" :aria-label="item.image.alt" mode="widthFix"/><text class="pill">{{item.image.label}}</text></view>
      <view class="card"><text class="copy body">{{item.body}}</text></view>
      <view class="card observe"><button size="mini" class="action" @click="open=!open">{{open?'收起观察提示':'查看观察提示'}}</button><text v-if="open" class="copy">{{item.observation}}</text></view>
      <ExhibitGuide v-if="item.guide" :guide="item.guide" :poster="item.image?.path" />
    </template>
  </view>
</template>
<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { get, media } from '../../api.js';
import ExhibitGuide from './ExhibitGuide.vue';
const item=ref(null),error=ref(''),loading=ref(true),open=ref(false);
let id='';
async function load(){
  loading.value=true;error.value='';
  try{item.value=await get('/exhibits/'+encodeURIComponent(id));}
  catch(err){error.value=err.message;}
  finally{loading.value=false;}
}
function back() {
  const openGallery = () => uni.reLaunch({ url: '/pages/home/index' });
  if (getCurrentPages().length < 2) {
    openGallery();
    return;
  }
  uni.navigateBack({ fail: openGallery });
}
onLoad(options=>{id=options.id||'';load();});
</script>
<style scoped>
.back{margin:0 0 20px}.summary{margin:8px 0 18px}.body{white-space:pre-wrap}.observe{margin-top:16px}.observe .action{margin:0}.observe .copy{margin-top:12px}
.picture{margin-bottom:16px}.picture image{display:block;width:100%;max-width:560px;margin:0 auto 10px;border-radius:12px}
</style>
