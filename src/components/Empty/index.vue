<template>
  <div class="empty-box">
    <div class="img-box">
      <img
        v-if="!isSearch"
        src="../../assets/table_empty.png"
        alt="空数据"
      >
      <img
        v-else
        src="../../assets/search_table_empty.png"
        alt="搜索无结果"
      >
      <p>{{ !isSearch ? '这里空空如也~' : 'Sorry，木有找到您搜索的内容哦~' }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'Empty'
})

interface Props {
  isSearch?: boolean  // 用来区分是搜索还是默认无数据
}

withDefaults(defineProps<Props>(), {
  isSearch: false
})
</script>
<style scoped lang="scss">
.empty-box {
  text-align: center;
  margin: 120px 0;
  img {
    margin: 0 atuo;
    width: 238px;
    height: 184px;
    margin-top: 156px;
    margin-bottom: 26px;
  }
  p {
    color: #818693;
  }
}
/* @import url(); 引入css类 */
</style>
