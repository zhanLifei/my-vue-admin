<template>
  <div class="page-panel">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="keyword"
          placeholder="请输入姓名模糊查询"
          clearable
          style="width: 260px"
          @keyup.enter="fetchList"
          @clear="fetchList"
        />
        <el-button type="primary" @click="fetchList">
          <el-icon><Search /></el-icon>
          <span>查询</span>
        </el-button>
        <el-button @click="resetFilters">
          <el-icon><Refresh /></el-icon>
          <span>重置</span>
        </el-button>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          <span>新增用户</span>
        </el-button>
      </div>
    </div>

    <div class="table-wrap">
      <el-table
        v-loading="loading"
        :data="rows"
        border
        stripe
        height="100%"
        style="width: 100%"
        row-key="id"
        empty-text="暂无数据"
      >
        <el-table-column prop="id" label="ID" width="120" align="center" />

        <el-table-column prop="username" label="账号" min-width="110" />
        <el-table-column prop="nickName" label="姓名" min-width="100" />
        <el-table-column prop="deptName" label="所属部门" min-width="120">
          <template #default="{ row }">
            {{ row.deptName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" min-width="125" />
        <el-table-column
          prop="email"
          label="邮箱"
          min-width="160"
          show-overflow-tooltip
        />
        <el-table-column label="状态" width="76" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import request, { errorMessage } from '../api/request'

const keyword = ref('')
const loading = ref(false)
const rows = ref([])

const fetchList = async () => {
  loading.value = true
  try {
    const params = {}
    if (keyword.value && keyword.value.trim()) {
      params.keyword = keyword.value.trim()
    }
    rows.value = (await request.get('/sys-users', { params })) || []
  } catch (error) {
    ElMessage.error(errorMessage(error, '用户数据加载失败'))
  } finally {
    loading.value = false
  }
}
onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.page-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: #ffffff;
  border: 1px solid #e5e9ee;
  border-radius: 6px;
  padding: 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-wrap {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.cell-editable {
  display: inline-block;
  width: 100%;
  min-height: 24px;
  line-height: 24px;
  cursor: pointer;
}

.cell-editable:hover {
  color: #1677ff;
}
</style>
