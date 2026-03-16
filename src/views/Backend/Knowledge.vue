<template>
    <div>
        <PageHead title="知识文章">
            <template #buttons>
                <el-button type="primary" @click="handleEdit({})">新增</el-button>
            </template>
            <TableSearch :formItem="formItem" @search="handleSearch" />
        </PageHead>
        <el-table :data="tableData" style="margin-top: 25px;">
            <el-table-column prop="title" label="文章标题" width="200px" fixed="left">
                <template #default="scope">
                   <div style="display: flex;align-items: center;">
                    <el-icon><timer /></el-icon>
                    <span>{{scope.row.title}}</span>
                   </div>
                </template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="200px">
                <template #default="scope">
                    <span>{{categoryMap[scope.row.categoryId]}}</span>
                </template>
            </el-table-column>
            <el-table-column prop="author" label="作者" width="150px">
                <template #default="scope">
                    <span>{{scope.row.authorName}}</span>
                </template>
            </el-table-column>
            <el-table-column prop="readCount" label="阅读量" width="150px"/>
            <el-table-column prop="publishTime" label="发布时间" width="150px">
                <template #default="scope">
                    <span>{{scope.row.createdAt}}</span>
                </template>
            </el-table-column>
            <el-table-column prop="operation" label="操作" width="240px" fixed="right">
                <template #default="scope">
                    <el-button text type="primary" @click="handleEdit(scope.row)">编辑</el-button>
                    <el-button v-if="scope.row.status === 0||scope.row.status === 2" text type="info" @click="handlePublish(scope.row)">发布</el-button>
                    <el-button v-if="scope.row.status === 1" text type="warning" @click="handleUnpublish(scope.row)">下线</el-button>
                    <el-button text type="danger" @click="handleDelete(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination
        style="margin-top: 25px;"
        layout="prev, pager, next" 
        :total="pagination.total"
        :page-size="pagination.size"
        @change="handleChange"
        />
        <ArticleDialog v-model:modelValue="dialogVisible" :categories="categories" :article="currentArticle" @success="handleSuccess"/>
    </div>
</template>
<script setup>
import ArticleDialog from '@/components/ArticleDialog.vue'
import { ref, onMounted, reactive } from 'vue'
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import { category, articlePage, getarticleDetail,changeArticleStatus,deleteArticle } from '@/api/admin'
import { ElMessageBox,ElMessage } from 'element-plus'
const formItem = [
    {comp: 'input',prop: 'title',label: '文章标题',placeholder: '请输入文章标题'}
    ,{comp:'select',prop:'category',label:'分类',placeholder:'请选择分类'},
    {comp:'select',prop:'status',label:'状态',placeholder:'请选择状态',options:[
        {label:'已发布',value:1},
        {label:'草稿',value:0}
    ]}
    
]
//分页参数
const pagination = reactive({
    currentPage: 1,
    size: '',
    total: ''
})
const handleSearch =async(formData) => {
    const params = {
        ...formData,
        ...pagination
    }
    const {records,total} = await articlePage(params)
    tableData.value = records
    pagination.total = total
}
const categoryMap = reactive({})
const categories = ref([])
const tableData = ref([])
const dialogVisible = ref(false)
const currentArticle = ref(null)

onMounted( async () => {
   const data = await category()
   categories.value = data.map(item => {
    categoryMap[item.id] = item.categoryName
    return {
        label: item.categoryName,
        value: item.id
    }
   })
   formItem[1].options = categories.value
   handleSearch()
})
const handleChange = (page) => {
    pagination.currentPage = page
    handleSearch()
}
const handleSuccess = () => {
    dialogVisible.value = false
    handleSearch()
}
//编辑事件
const handleEdit =  async (row) => {
    if(!row.id){
        currentArticle.value = {}
        dialogVisible.value = true
    }
    else{
        getarticleDetail(row.id).then(res => {
            currentArticle.value = res
            dialogVisible.value = true
        })
    } 
}
//发布事件
const handlePublish = (row) => {
    ElMessageBox.confirm(`确认发布文章${row.title}吗？`,
     '确认',
    {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
    }).then(() => {
        changeArticleStatus(row.id, { status: 1 }).then(res => {
            ElMessage.success('发布成功')
            handleSearch()
        })  
    })
}
//下线事件
const handleUnpublish = (row) => {
    ElMessageBox.confirm(`确认下线文章${row.title}吗？`,
     '确认',
    {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
    }).then(() => {
        changeArticleStatus(row.id, { status: 2 }).then(res => {
            ElMessage.success('下线成功')
            handleSearch()
        })  
    })
}
//删除事件
const handleDelete = (row) => {
    ElMessageBox.confirm(`确认删除文章${row.title}吗？`,
     '确认',
    {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'danger'
    }).then(() => {
        deleteArticle(row.id).then(res => {
            ElMessage.success('删除成功')
            handleSearch()
        })
    })
}
</script>
