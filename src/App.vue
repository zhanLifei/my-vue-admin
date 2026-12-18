<template>
  <el-container class="app-layout">
    <el-aside width="220px" class="app-aside">
      <div class="brand">Java Demo</div>
      <el-menu class="app-menu" router :default-active="route.path">
        <el-menu-item index="/users">
          <el-icon><UserFilled /></el-icon>
          <span>用户管理</span>
        </el-menu-item>
        <el-menu-item index="/tree">
          <el-icon><Share /></el-icon>
          <span>组织架构</span>
        </el-menu-item>
        <el-menu-item index="/list-table">
          <el-icon><List /></el-icon>
          <span>列表台账</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="app-header" height="60px">
        <h1 class="page-title">{{ route.meta.title || '管理端' }}</h1>
        <el-text class="header-tag">springboot_db</el-text>
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>
