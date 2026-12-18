<template>
  <section class="org-page">
    <el-row :gutter="16" class="org-row">
      <el-col :xs="24" :lg="10">
        <el-card class="panel-card" shadow="never">
          <template #header>
            <div class="panel-header">
              <h2>组织架构</h2>
              <div class="toolbar">
                <el-button size="small" @click="selectAllDepts">
                  全部人员
                </el-button>
                <el-button size="small" type="primary" @click="openCreateDept(0)">
                  <el-icon><Plus/></el-icon>
                  新增节点
                </el-button>
              </div>
            </div>
          </template>

          <el-table
            v-loading="deptLoading"
            :data="deptTree"
            row-key="id"
            default-expand-all
            highlight-current-row
            :tree-props="{ children: 'children' }"
            empty-text="暂无组织数据"
            @current-change="handleDeptSelect"
          >
            <el-table-column prop="deptName" label="部门名称" min-width="120" />
            <el-table-column prop="sort" label="排序" width="70" align="center" />
            <el-table-column label="状态" width="76" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '启用' : '停用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="170" align="center">
              <template #default="{ row }">
                <el-button link type="primary" @click.stop="openCreateDept(row.id)">
                  加子级
                </el-button>
                <el-button link type="primary" @click.stop="openEditDept(row)">
                  编辑
                </el-button>
                <el-button link type="danger" @click.stop="deleteDept(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="14">
        <el-card class="panel-card" shadow="never">
          <template #header>
            <div class="panel-header">
              <h2>
                人员列表
                <el-tag v-if="selectedDept" size="small" class="selected-tag">
                  {{ selectedDept.deptName }}
                </el-tag>
                <el-tag v-else size="small" type="info" class="selected-tag">
                  全部
                </el-tag>
              </h2>
              <div class="toolbar">
                <el-input
                  v-model="userKeyword"
                  placeholder="搜索账号/姓名/手机号/邮箱"
                  clearable
                  style="width: 220px"
                  @keyup.enter="loadUsers"
                  @clear="loadUsers"
                />
                <el-button size="small" @click="loadUsers">
                  <el-icon><Search/></el-icon>
                  搜索
                </el-button>
                <el-button size="small" type="primary" @click="openCreateUser">
                  <el-icon><Plus/></el-icon>
                  新增人员
                </el-button>
              </div>
            </div>
          </template>

          <el-table
            v-loading="userLoading"
            :data="users"
            row-key="id"
            border
            stripe
            empty-text="暂无人员数据"
          >
            <el-table-column prop="username" label="账号" min-width="110" />
            <el-table-column prop="nickName" label="姓名" min-width="100" />
            <el-table-column prop="deptName" label="所属部门" min-width="120">
              <template #default="{ row }">
                {{ row.deptName || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="phone" label="手机号" min-width="125" />
            <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
            <el-table-column label="状态" width="76" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '启用' : '停用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right" align="center">
              <template #default="{ row }">
                <el-button link type="primary" @click="openEditUser(row)">
                  编辑
                </el-button>
                <el-button link type="danger" @click="deleteUser(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="deptDialogVisible"
      :title="deptForm.id ? '编辑部门' : '新增部门'"
      width="460px"
      destroy-on-close
    >
      <el-form ref="deptFormRef" :model="deptForm" :rules="deptRules" label-width="84px">
        <el-form-item label="上级部门">
          <el-select v-model="deptForm.parentId" style="width: 100%">
            <el-option :value="0" label="顶级节点" />
            <el-option
              v-for="opt in deptParentOptions"
              :key="opt.id"
              :value="opt.id"
              :label="opt.deptName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="部门名称" prop="deptName">
          <el-input v-model="deptForm.deptName" maxlength="50" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="deptForm.sort" :min="0" :max="9999" controls-position="right" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="deptForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deptDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="deptSaving" @click="submitDept">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="userDialogVisible"
      :title="userForm.id ? '编辑人员' : '新增人员'"
      width="500px"
      destroy-on-close
    >
      <el-form ref="userFormRef" :model="userForm" :rules="userRules" label-width="84px">
        <el-form-item label="所属部门" prop="deptId">
          <el-select v-model="userForm.deptId" placeholder="请选择部门" clearable style="width: 100%">
            <el-option
              v-for="opt in depts"
              :key="opt.id"
              :value="opt.id"
              :label="opt.deptName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="账号" prop="username">
          <el-input v-model="userForm.username" maxlength="50" placeholder="请输入账号" />
        </el-form-item>
        <el-form-item label="姓名" prop="nickName">
          <el-input v-model="userForm.nickName" maxlength="50" placeholder="请输入姓名/昵称" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="userForm.phone" maxlength="20" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="userForm.email" maxlength="100" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="userForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="userSaving" @click="submitUser">保存</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request, { errorMessage } from '../api/request'

const depts = ref([])
const deptLoading = ref(false)
const deptSaving = ref(false)
const deptDialogVisible = ref(false)
const deptFormRef = ref()
const selectedDept = ref(null)

const users = ref([])
const userLoading = ref(false)
const userSaving = ref(false)
const userKeyword = ref('')
const userDialogVisible = ref(false)
const userFormRef = ref()

const deptForm = reactive({
  id: null,
  parentId: 0,
  deptName: '',
  sort: 0,
  status: 1,
})

const userForm = reactive({
  id: null,
  deptId: null,
  username: '',
  nickName: '',
  phone: '',
  email: '',
  status: 1,
})

const deptRules = {
  deptName: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
}

const userRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
}

const deptTree = computed(() => buildTree(depts.value))

const deptParentOptions = computed(() => {
  const excluded = new Set()
  if (deptForm.id != null) {
    excluded.add(deptForm.id)
    let changed = true
    while (changed) {
      changed = false
      depts.value.forEach((d) => {
        if (d.parentId && excluded.has(d.parentId) && !excluded.has(d.id)) {
          excluded.add(d.id)
          changed = true
        }
      })
    }
  }
  return depts.value.filter((d) => !excluded.has(d.id))
})

function buildTree(list) {
  const map = new Map()
  const roots = []
  list.forEach((item) => {
    map.set(item.id, { ...item, children: [] })
  })
  list.forEach((item) => {
    const node = map.get(item.id)
    const parent = item.parentId ? map.get(item.parentId) : null
    if (parent) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })
  const sortBranches = (items) => {
    items.sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.id - b.id)
    items.forEach((item) => sortBranches(item.children))
  }
  sortBranches(roots)
  return roots
}

async function loadDepts() {
  deptLoading.value = true
  try {
    depts.value = (await request.get('/depts')) || []
  } catch (error) {
    ElMessage.error(errorMessage(error, '组织架构加载失败'))
  } finally {
    deptLoading.value = false
  }
}

async function loadUsers() {
  userLoading.value = true
  try {
    const params = {}
    if (selectedDept.value?.id != null) {
      params.deptId = selectedDept.value.id
    }
    if (userKeyword.value.trim()) {
      params.keyword = userKeyword.value.trim()
    }
    users.value = (await request.get('/sys-users', { params })) || []
  } catch (error) {
    ElMessage.error(errorMessage(error, '人员列表加载失败'))
  } finally {
    userLoading.value = false
  }
}

function handleDeptSelect(row) {
  selectedDept.value = row || null
  loadUsers()
}

function selectAllDepts() {
  selectedDept.value = null
  loadUsers()
}

function openCreateDept(parentId = 0) {
  deptForm.id = null
  deptForm.parentId = parentId
  deptForm.deptName = ''
  deptForm.sort = 0
  deptForm.status = 1
  deptDialogVisible.value = true
}

function openEditDept(row) {
  deptForm.id = row.id
  deptForm.parentId = row.parentId ?? 0
  deptForm.deptName = row.deptName || ''
  deptForm.sort = row.sort ?? 0
  deptForm.status = row.status ?? 1
  deptDialogVisible.value = true
}

async function submitDept() {
  try {
    await deptFormRef.value.validate()
  } catch {
    return
  }
  deptSaving.value = true
  try {
    const payload = {
      parentId: deptForm.parentId,
      deptName: deptForm.deptName.trim(),
      sort: deptForm.sort,
      status: deptForm.status,
    }
    if (deptForm.id) {
      await request.put(`/depts/${deptForm.id}`, payload)
      ElMessage.success('部门已更新')
    } else {
      await request.post('/depts', payload)
      ElMessage.success('部门已新增')
    }
    deptDialogVisible.value = false
    await loadDepts()
    await loadUsers()
  } catch (error) {
    ElMessage.error(errorMessage(error, '保存部门失败'))
  } finally {
    deptSaving.value = false
  }
}

async function deleteDept(row) {
  try {
    await ElMessageBox.confirm(`确定删除部门「${row.deptName}」吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    return
  }
  try {
    await request.delete(`/depts/${row.id}`)
    ElMessage.success('部门已删除')
    if (selectedDept.value?.id === row.id) {
      selectedDept.value = null
    }
    await loadDepts()
    await loadUsers()
  } catch (error) {
    ElMessage.error(errorMessage(error, '删除部门失败'))
  }
}

function openCreateUser() {
  userForm.id = null
  userForm.deptId = selectedDept.value?.id ?? null
  userForm.username = ''
  userForm.nickName = ''
  userForm.phone = ''
  userForm.email = ''
  userForm.status = 1
  userDialogVisible.value = true
}

function openEditUser(row) {
  userForm.id = row.id
  userForm.deptId = row.deptId ?? null
  userForm.username = row.username || ''
  userForm.nickName = row.nickName || ''
  userForm.phone = row.phone || ''
  userForm.email = row.email || ''
  userForm.status = row.status ?? 1
  userDialogVisible.value = true
}

async function submitUser() {
  try {
    await userFormRef.value.validate()
  } catch {
    return
  }
  userSaving.value = true
  try {
    const payload = {
      deptId: userForm.deptId,
      username: userForm.username.trim(),
      nickName: userForm.nickName.trim(),
      phone: userForm.phone.trim(),
      email: userForm.email.trim(),
      status: userForm.status,
    }
    if (userForm.id) {
      await request.put(`/sys-users/${userForm.id}`, payload)
      ElMessage.success('人员已更新')
    } else {
      await request.post('/sys-users', payload)
      ElMessage.success('人员已新增')
    }
    userDialogVisible.value = false
    await loadUsers()
  } catch (error) {
    ElMessage.error(errorMessage(error, '保存人员失败'))
  } finally {
    userSaving.value = false
  }
}

async function deleteUser(row) {
  try {
    await ElMessageBox.confirm(`确定删除人员「${row.nickName || row.username}」吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    return
  }
  try {
    await request.delete(`/sys-users/${row.id}`)
    ElMessage.success('人员已删除')
    await loadUsers()
  } catch (error) {
    ElMessage.error(errorMessage(error, '删除人员失败'))
  }
}

onMounted(async () => {
  await loadDepts()
  await loadUsers()
})
</script>

<style scoped>
.org-row {
  align-items: flex-start;
}

.selected-tag {
  margin-left: 8px;
  font-weight: normal;
}
</style>
