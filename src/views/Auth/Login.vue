<template>
  <div class="container">
   <div class="title">
    <div class="back-home">
        <el-icon><Back/></el-icon>
        <span>返回首页</span>
    </div>
    <div class="title-text">
        <h2>登录您的账户</h2>
        <p>请输入您的登录信息</p>
    </div>
   </div>
<div class="form-container">
    <el-form 
    ref="ruleFormRef"
    :model="formData"
    :rules="rules"
    label-position="top"
    >
        <el-form-item label="用户名或邮箱" prop="username">
            <el-input v-model="formData.username" size="large" placeholder="请输入用户名或邮箱"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
            <el-input v-model="formData.password" size="large" placeholder="请输入密码" type="password" show-password></el-input>
        </el-form-item>
            <el-button type="primary" size="large" @click="submitForm(ruleFormRef)" class="btn">登录账号</el-button>
    </el-form>
    <div class="footer">
        <span>还没有账号？</span>
        <router-link to="/register" type="primary">去注册</router-link>
    </div>
</div>
  </div>
</template>
<script setup>
import { login } from '@/api/admin'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const formData = ref({
    username: '',
    password: ''
})
const rules = ref({
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' }
    ]
})

const router = useRouter()
const ruleFormRef = ref()

const submitForm = (formEl) => {
    if (!formEl) return
    formEl.validate((valid, fields) => {
        if (valid) {
            login(formData.value)
                .then(data => {
                    if (!data.token) {
                        ElMessage.error('登录失败')
                        return
                    }
                    localStorage.setItem('token', data.token)
                    localStorage.setItem('userInfo', JSON.stringify(data.userInfo))
                    if (data.userInfo.userType === 2) {
                        router.push('/back/dashboard')
                    } else {
                        router.push('/user/home')
                    }
                })
              
        }
    })
}
</script>
<style scoped lang="scss">
.container {
    width: 384px;
    .title {
    .back-home {
     margin-bottom: 60px;
    }
    .title-text {
       text-align: center;
      h2 {
    font-size: 20px;
    margin-bottom:10px;
      }
      p {
    font-size: 18px;
    color: #909399;
      }
    }
}
.form-container {
    margin-top: 30px;
    .btn {
        margin-top: 20px;
        width: 100%;
    }
    .footer {
        padding: 30px;
        text-align: center;
    }
}
}
</style>