<template>
    <el-aside :width="isCollapse ? '64px' : '264px'">
      <el-menu
        :collapse-transition="false"
        :collapse="isCollapse"
        default-active="2"
        class="menu-style"
      >
      <div class="brand">
        <el-image style="width: 50px;height: 50px;margin-right: 10px;" :src="iconUrl" alt="logo" class="brand-image" />
        <div v-show="!isCollapse" class="info-card">
          <h2 class="brand-title">心理健康助手</h2>
          <p class="brand-subtitle">管理后台</p>
        </div>
      </div>
        <el-menu-item @click="selectMenu" v-for="item in router.options.routes[0].children" :key="item.path" :index="item.path">
          <el-icon><component :is="item.meta.icon" /></el-icon>
          <span>{{ item.meta.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
</template>
<script setup>
import { computed } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { useRouter } from 'vue-router'
const isCollapse = computed(() => useAdminStore().isCollapse)
const router = useRouter()
const iconUrl =new URL('/src/assets/images/机器人.png', import.meta.url).href
const selectMenu = (key) => {
  const currentRoute = router.options.routes[0]
  router.push({
    path: currentRoute.path + key.index
  })
  console.log(currentRoute.path + key.index)
}
</script>
<style lang="scss" scoped>
.menu-style {
  height: 100%;
  .brand {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background-color: #ffff;
  border-bottom: 1px solid #e5e7eb;
  .info-card {
    .brand-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 5px;
  color: #1f2937;
}
.brand-subtitle {
  font-size: 14px;
  color: #909399;
}
  }
}
.brand-image {
  width: 40px;
  height: 40px;
  margin-right: 10px;
}
}


</style>
