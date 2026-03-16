<template>
    <el-dialog
        :title="isEdit ? '编辑文章' : '新增文章'"
        v-model="dialogVisible"
        width="80%"
        @close="handleClose"
    >
   <el-form :model="formData" ref="formRef" :rules="rules">
    <el-form-item label="文章标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="200" show-word-limit clearable />
    </el-form-item>
    <el-form-item label="所属分类" prop="categoryId">
        <el-select v-model="formData.categoryId" placeholder="请选择分类" clearable>
            <el-option v-for="item in categories" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
    </el-form-item>
    <el-form-item label="文章摘要" prop="summary">
        <el-input type="textarea" v-model="formData.summary" placeholder="请输入文章摘要(可选)" maxlength="1000" show-word-limit clearable rows="4" />
    </el-form-item>
    <el-form-item label="标签" prop="tags">
        <el-select v-model="formData.tags" placeholder="请输入文章标签" multiple allow-create>
            <el-option v-for="item in commonTags" :key="item" :label="item" :value="item" />
        </el-select>
    </el-form-item>
    <el-form-item label="封面图片">
        <div class="cover-upload">
        <el-upload class="avatar-uploader"
        action="#"
        :before-upload="beforeUpload"
        :http-request="handleUploadRequest"
        accept="image/*"
        show-file-list="false"
        >
        <div class="cover-placeholder" v-if="!imgUrl">
          <p>点击上传封面图片</p>
        </div>
         <img v-else :src="imgUrl" alt="封面图片" class="cover-image" />
        </el-upload>
        <div class="cover-remove" v-if="imgUrl">
            <el-button type="danger" size="mini" @click="handleRemoveCover">移除封面</el-button>
        </div>
        </div>
    </el-form-item>
    <el-form-item label="文章内容" prop="content">
        <RichTextEditor 
        v-model="formData.content"
        placeholder="请输入文章内容"
        maxCharCount="5000"
        @change="handleContentChange"
        @created="handleEditorCreated"
        min-height="400px"
        />
    </el-form-item>
   </el-form>
   <div v-if="btnPreview">
    <h3>内容预览</h3>
    <div class="preview-content" v-html="formData.content"></div>
   </div>
   <template #footer>
        <el-button type="primary" @click="btnPreview = !btnPreview">{{btnPreview ? '隐藏预览' : '预览效果'}}</el-button>
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="loading">{{isEdit ? '更新文章' : '新增文章'}}</el-button>
    </template>
    </el-dialog>
</template>
<script setup>
import { computed, reactive, ref ,nextTick, watch} from 'vue'
import { ElMessage } from 'element-plus'
import { uploadFile, creatArticle, updateArticle } from '@/api/admin'
import { fileBaseUrl } from '@/config/index'
import RichTextEditor from '@/components/RichTextEditor.vue'
const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    categories: {
        type: Array,
        default: () => []
    },
    article: {
        type: Object,
        default: () => null
    }

})
const isEdit = computed(() => !!props.article?.id)
const formRef = ref()
const formData = reactive({
    title: '',
    content: '',
    coverImage: '',
    categoryId: 1,
    summary: '',
    tags: '',
    id: ''
})

const rules = reactive({
    title: [
        { required: true, message: '请输入文章标题', trigger: 'blur' }
    ],
    categoryId: [
        { required: true, message: '请选择分类', trigger: 'change' }
    ],
    content: [
        { required: true, message: '请输入文章内容', trigger: 'blur' },
        {  max: 5000, message: '文章内容长度必须在 5000 个字符之内', trigger: 'blur' }
    ],
})

const commonTags = [ '情绪管理', '焦虑', '抑郁', '压力', '睡眠', '冥想', '正念', '放松', '心理健康', '自我成长', '人际关系', '工作压力', '学习方法', '生活技巧' ]
const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = computed({
    get: () => props.modelValue,
    set: (newValue) => {
        emit('update:modelValue', newValue)
    }
})
const businessId = ref('')
const imgUrl = ref('')

// 监听 article prop 变化，填充表单数据
watch(() => props.article, (newArticle) => {
    if (newArticle) {
        // 填充表单数据
        Object.assign(formData, newArticle)
        businessId.value = newArticle.businessId || ''
        imgUrl.value = newArticle.coverImage ? fileBaseUrl + newArticle.coverImage : ''
    }
}, { immediate: true })

const handleClose = () => {
    formRef.value.resetFields()
    businessId.value = ''
    handleRemoveCover()
    emit('update:modelValue', false)
}
const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/')
    const isLt5M = file.size / 1024 / 1024 < 5
    if (!isImage) {
        ElMessage.error('上传图片只能是图片格式!')
    }
    if (!isLt5M) {
        ElMessage.error('上传图片大小不能超过 5MB!')
    }
    return isImage
}
const handleUploadRequest = async ({file}) => {
    try {
        const uploadBusinessId = businessId.value || crypto.randomUUID()
        const fileRes = await uploadFile(file, {businessId: uploadBusinessId})
        // 由于响应拦截器的处理，fileRes 已经是 data.data
        if (fileRes && fileRes.filePath) {
            imgUrl.value = fileBaseUrl + fileRes.filePath
            formData.coverImage = fileRes.filePath
        } else {
            ElMessage.error('上传失败：返回数据格式错误')
        }
    } catch (error) {
        ElMessage.error('上传失败：' + (error.message || '网络错误'))
        console.error('上传错误:', error)
    }
}
const handleRemoveCover = () => {
    imgUrl.value = ''
    formData.coverImage = ''
}
const handleContentChange = (content) => {
    formData.content = content.html
}
const editorInstance = ref(null)
const handleEditorCreated = (editor) => {
    editorInstance.value = editor
    if (formData.content) {
        editor.setHtml(formData.content)
    }
}
const btnPreview = ref(false)
const loading = ref(false)
const handleSubmit =  () => {
     formRef.value.validate((valid, fields) => {
        if (valid) {
            loading.value = true
            const submitData = {
                ...formData,
                tags: Array.isArray(formData.tags) ? formData.tags.join(',') : formData.tags
            }
            const articlePromise = formData.id ? updateArticle(submitData) : creatArticle(submitData)
            articlePromise.then(res=>{
                loading.value = false
                ElMessage.success(formData.id ? '文章更新成功' : '文章创建成功')
                emit('success')
                dialogVisible.value = false
            }).catch(error => {
                loading.value = false
                ElMessage.error((formData.id ? '文章更新' : '文章创建') + '失败：' + (error.message || '网络错误'))
            })
        } 
    })
}

</script>
<style scoped>
.cover-placeholder {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    width: 200px;
    height: 120px;
    color: #8b949e;
    background-color: #f6f8fa;
}.cover-image {
    width: 200px;
    height: 120px;
    display: block;
}
</style>
