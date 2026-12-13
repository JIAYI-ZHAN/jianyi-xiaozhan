<template>
  <view class="card guide">
    <text class="h2">展品导览</text>
    <view v-if="guide.audio" class="medium">
      <text class="label">语音导览</text>
      <text class="pill">AI 配音</text>
      <button class="action control" size="mini" :disabled="starting" @click="toggleAudio">
        {{ playing ? '暂停语音' : starting ? '正在加载…' : audioError ? '重试语音' : '播放语音' }}
      </button>
      <text v-if="duration" class="copy time">{{ clock(current) }} / {{ clock(duration) }}</text>
      <text v-if="audioError" class="copy" role="alert">语音加载失败。可重试，也可阅读下方导览稿。</text>
    </view>
    <view v-if="guide.video" class="medium">
      <text class="label">剪纸短片</text>
      <text class="pill">AI 生成示意</text>
      <video
        id="exhibit-guide-video"
        :key="videoVersion"
        class="film"
        :src="media(guide.video)"
        :poster="poster ? media(poster) : ''"
        object-fit="contain"
        :controls="true"
        @play="pauseAudio"
        @error="videoError = true"
      />
      <text v-if="videoError" class="copy" role="alert">短片加载失败，请重试。</text>
      <button v-if="videoError" class="action control" size="mini" @click="retryVideo">重新加载短片</button>
    </view>
    <view class="medium">
      <button class="action control" size="mini" @click="showText = !showText">{{ showText ? '收起导览稿' : '阅读导览稿' }}</button>
      <text v-if="showText" class="copy transcript">{{ guide.transcript }}</text>
    </view>
  </view>
</template>

<script setup>
import { getCurrentInstance, onBeforeUnmount, ref } from 'vue';
import { media } from '../../api.js';

const props = defineProps({ guide: { type: Object, required: true }, poster: String });
const component = getCurrentInstance().proxy;
const showText = ref(false);
const playing = ref(false);
const starting = ref(false);
const audioError = ref(false);
const videoError = ref(false);
const videoVersion = ref(0);
const duration = ref(0);
const current = ref(0);
let audio;

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function pauseAudio() {
  if (audio && (playing.value || starting.value)) {
    audio.pause();
    playing.value = false;
    starting.value = false;
  }
}

function toggleAudio() {
  if (playing.value) {
    pauseAudio();
    return;
  }
  if (props.guide.video) uni.createVideoContext('exhibit-guide-video', component).pause();
  if (audioError.value) {
    audio?.destroy();
    audio = undefined;
  }
  audioError.value = false;
  starting.value = true;
  if (!audio) {
    audio = uni.createInnerAudioContext();
    audio.onPlay(() => { starting.value = false; playing.value = true; });
    audio.onPause(() => { starting.value = false; playing.value = false; });
    audio.onTimeUpdate(() => { current.value = audio.currentTime; duration.value = audio.duration; });
    audio.onEnded(() => { current.value = 0; playing.value = false; });
    audio.onError(() => { audioError.value = true; starting.value = false; playing.value = false; });
    audio.src = media(props.guide.audio);
  }
  audio.play();
}

function retryVideo() {
  videoError.value = false;
  videoVersion.value += 1;
}

onBeforeUnmount(() => audio?.destroy());
</script>

<style scoped>
.guide{margin-top:16px}
.medium{margin-top:14px}
.label{display:inline-block;margin-right:10px;font-size:17px;font-weight:700}
.control{display:block;margin:8px 0 0}
.film{display:block;width:100%;height:auto;aspect-ratio:16/9;margin-top:10px;border-radius:12px;background:#372720}
.time,.transcript{margin-top:8px}
</style>
