<template>
  <div class="page-panel">
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="keyword"
          placeholder="请输入名称/编码/备注模糊查询"
          clearable
          style="width: 260px"
          @keyup.enter="fetchList"
          @clear="fetchList"
        />
        <el-select
          v-model="statusFilter"
          placeholder="状态"
          clearable
          style="width: 130px"
          @change="fetchList"
        >
          <el-option label="启用" :value="1" />
          <el-option label="停用" :value="0" />
        </el-select>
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
          <span>新增台账</span>
        </el-button>
      </div>
    </div>

    <div class="table-wrap">
      <el-table
        v-loading="loading"
        :data="rows.list"
        border
        stripe
        height="100%"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="150" align="center" />

        <el-table-column prop="name" label="名称" min-width="160">
          <template #default="{ row }">
            <el-input
              v-if="isEditing(row, 'name')"
              v-model="editingValue"
              size="small"
              @blur="saveCell(row, 'name')"
              @keyup.enter="saveCell(row, 'name')"
              @keyup.esc="cancelEdit"
            />
            <span v-else class="cell-editable" @dblclick="startEdit(row, 'name')">
              {{ row.name || '-' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="code" label="编码" min-width="140">
          <template #default="{ row }">
            <el-input
              v-if="isEditing(row, 'code')"
              v-model="editingValue"
              size="small"
              @blur="saveCell(row, 'code')"
              @keyup.enter="saveCell(row, 'code')"
              @keyup.esc="cancelEdit"
            />
            <span v-else class="cell-editable" @dblclick="startEdit(row, 'code')">
              {{ row.code || '-' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="amount" label="金额" min-width="100">
          <template #default="{ row }">
            <el-input
              v-if="isEditing(row, 'amount')"
              v-model="editingValue"
              size="small"
              @blur="saveCell(row, 'amount')"
              @keyup.enter="saveCell(row, 'amount')"
              @keyup.esc="cancelEdit"
            />
            <span v-else class="cell-editable" @dblclick="startEdit(row, 'amount')">
              {{ row.amount || '-' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="120" align="center">
          <template #default="{ row }">
            <el-select
              v-if="isEditing(row, 'status')"
              v-model="editingValue"
              size="small"
              style="width: 100%"
              @change="saveCell(row, 'status')"
              @blur="cancelEdit"
            >
              <el-option label="启用" :value="1" />
              <el-option label="停用" :value="0" />
            </el-select>
            <el-tag
              v-else
              :type="row.status === 1 ? 'success' : 'info'"
              class="status-tag"
              @dblclick="startEdit(row, 'status')"
            >
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="remark" label="备注" min-width="200">
          <template #default="{ row }">
            <el-input
              v-if="isEditing(row, 'remark')"
              v-model="editingValue"
              size="small"
              @blur="saveCell(row, 'remark')"
              @keyup.enter="saveCell(row, 'remark')"
              @keyup.esc="cancelEdit"
            />
            <span v-else class="cell-editable" @dblclick="startEdit(row, 'remark')">
              {{ row.remark || '-' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="updateTime" label="更新时间" width="180" align="center">
          <template #default="{ row }">
            {{ formatTime(row.updateTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              <span>删除</span>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      v-model="dialogVisible"
      title="新增台账"
      width="460px"
      @close="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="72px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入编码" />
        </el-form-item>
        <el-form-item label="金额" prop="code">
          <el-input v-model="form.amount" placeholder="请输入金额" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCreate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '../api/request'

const keyword = ref('')
const statusFilter = ref(undefined)
const loading = ref(false)
const rows = ref([])

const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref(null)
const form = ref({
  name: '',
  code: '',
  status: 1,
  remark: '',
})
const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
}

const editingRowId = ref(null)
const editingField = ref('')
const editingValue = ref(null)
const savingCell = ref(false)

const fetchList = async () => {
  loading.value = true
  try {
    const params = {}
    if (keyword.value && keyword.value.trim()) {
      params.keyword = keyword.value.trim()
    }
    if (statusFilter.value === 0 || statusFilter.value === 1) {
      params.status = statusFilter.value
    }
    rows.value = await request.get('/listTable', { params })
  } catch (error) {
    ElMessage.error(error.message || '查询失败')
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  keyword.value = ''
  statusFilter.value = undefined
  fetchList()
}

const openCreateDialog = () => {
  dialogVisible.value = true
}

const resetForm = () => {
  form.value = {
    name: '',
    code: '',
    status: 1,
    remark: '',
  }
  formRef.value?.clearValidate()
}

const submitCreate = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await request.post('/listTable', {
      name: form.value.name.trim(),
      amount: form.value.amount.trim(),
      code: form.value.code ? form.value.code.trim() : '',
      status: form.value.status,
      remark: form.value.remark ? form.value.remark.trim() : '',
    })
    ElMessage.success('新增成功')
    dialogVisible.value = false
    fetchList()
  } catch (error) {
    ElMessage.error(error.message || '新增失败')
  } finally {
    submitting.value = false
  }
}

const isEditing = (row, field) => {
  return editingRowId.value === row.id && editingField.value === field
}

const startEdit = (row, field) => {
  editingRowId.value = row.id
  editingField.value = field
  editingValue.value = row[field]
}

const cancelEdit = () => {
  editingRowId.value = null
  editingField.value = ''
  editingValue.value = null
}

const saveCell = async (row, field) => {
  if (savingCell.value || !isEditing(row, field)) return
  let nextValue = editingValue.value
  if (typeof nextValue === 'string') {
    nextValue = nextValue.trim()
  }
  if (field === 'name' && !nextValue) {
    ElMessage.warning('名称不能为空')
    cancelEdit()
    return
  }
  if (row[field] === nextValue) {
    cancelEdit()
    return
  }
  savingCell.value = true
  try {
    const payload = { [field]: nextValue }
    const updated = await request.put(`/listTable/${row.id}`, payload)
    Object.assign(row, updated)
    ElMessage.success('更新成功')
    cancelEdit()
  } catch (error) {
    ElMessage.error(error.message || '更新失败')
  } finally {
    savingCell.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确认删除「${row.name || row.id}」吗？`, '删除提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await request.delete(`/listTable/${row.id}`)
    ElMessage.success('删除成功')
    fetchList()
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

const formatTime = (value) => {
  if (!value) return '-'
  return String(value).replace('T', ' ').slice(0, 19)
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

.status-tag {
  cursor: pointer;
}
</style>
