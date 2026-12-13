<template>
  <view class="shell">
    <text class="brand">剪艺小展</text>
    <view v-if="loading" class="card">正在打开剪艺小展…</view>
    <view v-else-if="error" class="card"><text class="copy">{{ error }}</text><button class="action" size="mini" @click="load">重试</button></view>
    <template v-else-if="culture">
      <view class="hero">
        <image class="hero-image" :src="media(culture.hero.image)" mode="aspectFill" />
        <view class="hero-title"><text class="h1">{{culture.hero.title}}</text><text class="copy">沿着中轴、留白与连接处，读懂纸上的纹样。</text></view>
        <text class="credit">{{ culture.hero.label }}</text>
      </view>
      <view class="nav">
        <button class="action" size="mini" @click="go('#gallery')">开始看展</button>
        <button class="action alt" size="mini" @click="go('#timeline')">查看时间轴</button>
      </view>
      <view class="section"><text class="h2">剪纸在生活里</text>
        <view class="grid"><view v-for="item in culture.uses" :key="item.title" class="card"><text class="item-title">{{ item.title }}</text><text class="copy">{{ item.text }}</text></view></view>
      </view>
      <view id="gallery" class="section">
        <view class="section-head"><text class="h2">展品图集</text><button class="action alt" size="mini" @click="load">刷新展品</button></view>
        <text v-if="!items.length" class="copy">暂无已发布展品。</text>
        <view v-else class="grid"><button v-for="item in items" :key="item.id" class="card exhibit" @click="open(item.id)">
          <image v-if="item.image" class="thumb" :src="media(item.image.path)" :aria-label="item.image.alt" mode="aspectFit" />
          <text class="pill">{{ item.image?.label || '展品导读' }}</text><text class="item-title">{{ item.title }}</text><text class="copy">{{ item.summary }}</text>
        </button></view>
      </view>
      <view class="section"><text class="h2">剪纸技法</text>
        <view v-if="culture.illustrations.carving" class="card illustration">
          <image :src="media(culture.illustrations.carving.path)" :aria-label="culture.illustrations.carving.alt" mode="widthFix" />
          <text class="pill">{{culture.illustrations.carving.label}}</text>
          <text class="copy">左侧看浅色线纹，右侧看留下的朱红纸面。图中左侧带有浮雕般的效果，阴刻与阳刻的区别请以下方的剪刻说明为准。</text>
        </view>
        <view class="grid"><view v-for="item in culture.techniques" :key="item.title" class="card"><text class="item-title">{{ item.title }}</text><text class="copy">{{ item.text }}</text></view></view>
      </view>
      <view class="section"><text class="h2">一纸三地</text>
        <view v-if="culture.illustrations.regions" class="card illustration">
          <image :src="media(culture.illustrations.regions.path)" :aria-label="culture.illustrations.regions.alt" mode="widthFix" />
          <text class="pill">{{culture.illustrations.regions.label}}</text>
          <text class="copy">从左到右观察颜色、细线和红铜色衬底。地方剪纸的实物及工艺，请见下方各地资料。</text>
        </view>
        <view class="grid"><view v-for="item in culture.places" :key="item.title" class="card"><text class="pill">{{ item.focus }}</text><text class="item-title">{{ item.title }}</text><text class="copy">{{ item.text }}</text><text class="source" @click="readSource(item.source)">查看资料</text></view></view>
      </view>
      <view id="timeline" class="section"><text class="h2">历史与保护</text>
        <view class="timeline">
          <view v-for="event in culture.timeline" :key="event.year" class="event">
            <text class="pill">{{ event.category }}</text><text class="year">{{ event.year }}</text><text class="item-title">{{ event.title }}</text><text class="copy">{{ event.text }}</text><text class="source" @click="readSource(event.source)">查看资料</text>
          </view>
        </view>
      </view>
      <view class="section"><text class="h2">延伸阅读</text>
        <view v-for="item in culture.sources" :key="item.title"><text class="source" @click="readSource(item.source)">{{ item.title }}</text></view>
      </view>
    </template>
  </view>
</template>
<script setup>
import { ref } from 'vue';
import { onShow, onPullDownRefresh } from '@dcloudio/uni-app';
import { get, media, readSource } from '../../api.js';
const culture=ref(null),items=ref([]),loading=ref(true),error=ref('');
async function load(){
  loading.value=true;error.value='';
  try{
    const [content,exhibits]=await Promise.all([get('/culture'),get('/exhibits?pageSize=20')]);
    culture.value=content;items.value=exhibits.items;
  }catch(err){error.value=err.message;}
  finally{loading.value=false;uni.stopPullDownRefresh();}
}
function open(id){uni.navigateTo({url:'/pages/exhibit/index?id='+id});}
function go(selector){uni.pageScrollTo({selector,duration:320});}
onShow(load);
onPullDownRefresh(load);
</script>
<style scoped>
.brand{display:block;color:#8b392c;font-size:19px;font-weight:750;margin-bottom:15px}
.hero{position:relative;overflow:hidden;background:#d4b895;border-radius:26px;min-height:320px}
.hero-image{position:absolute;width:100%;height:100%;inset:0;opacity:.95}
.hero-title{position:relative;padding:38px 24px;max-width:420px;min-height:240px;background:linear-gradient(90deg,#e8dcc7f4,#e8dcc790 72%,transparent)}
.hero-title .copy{max-width:240px;margin-top:13px;color:#49382d}
.credit{position:absolute;right:12px;bottom:12px;background:#40342a;color:#f5ead6;border-radius:12px;padding:4px 9px;font-size:11px}
.nav,.section-head{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-top:14px}
.nav{justify-content:flex-start}.action{margin:0}.alt{color:#723629;background:#d4b895}
.section{margin-top:39px}.section-head{margin-top:0}.grid{display:grid;gap:12px;margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(205px,1fr))}
.item-title{display:block;font-weight:700;font-size:19px;margin:4px 0 7px;line-height:1.35}
.exhibit{width:100%;margin:0;text-align:left;color:inherit;white-space:normal;min-height:115px}.exhibit::after{border:none}
.thumb{display:block;width:100%;height:155px;background:#e8dcc7;border-radius:10px;margin-bottom:10px}
.illustration{margin-top:12px}.illustration image{display:block;width:100%;max-width:640px;margin:0 auto 10px;border-radius:12px}
.timeline{padding:8px 0 0 17px;margin:14px 0 0 5px;border-left:2px solid #b08b6e}
.event{position:relative;padding:0 0 24px}.event::before{content:"";position:absolute;top:9px;left:-23px;width:10px;height:10px;border-radius:50%;background:#8b392c}
.year{display:block;font:700 20px/1.3 "Songti SC",SimSun,serif;color:#8b392c;margin-top:3px}
</style>
