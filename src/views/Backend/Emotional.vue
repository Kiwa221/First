<template>
    <PageHead title="情感分析" />
    <TableSearch :formItem="formItem" @search="handleSearch" />
    <el-table :data="tableData" style="width: 100%">
        <el-table-column prop="userId" label="用户ID" width="80" />
        <el-table-column label="会话ID" width="80">
            <template #default="scope">
                <el-avatar>{{ scope.row.nickname }}</el-avatar>
            </template>
        </el-table-column>
        <el-table-column prop="diaryDate" label="记录时间" width="120" />
        <el-table-column label="情绪评分" width="200">
            <template #default="scope">
                <el-rate v-model="scope.row.moodScore" :max="10" disabled />
            </template>
        </el-table-column>
        <el-table-column label="生活指标" width="120">
            <template #default="scope">
                <div>
                    <p>睡眠：{{ scope.row.sleepQuality }}/5</p>
                    <p>压力：{{ scope.row.stressLevel }}/5</p>
                </div>
            </template>
        </el-table-column>
        <el-table-column prop="emotionTriggers" label="情绪触发因素" width="120" />
        <el-table-column prop="diaryContent" label="日记内容" width="250" />
        <el-table-column label="操作" width="180" fixed="right">
            <template #default="scope">
                <el-button type="primary" @click="viewSessionDetail(scope.row)">详情</el-button>
                <el-button type="danger" @click="handleDelete(scope.row)">删除</el-button>
            </template>
        </el-table-column>
    </el-table>
    <el-pagination style="margin-top: 25px;" layout="prev, pager, next" :total="pagination.total"
        :page-size="pagination.size" @change="handleChange" />
    <el-dialog title="情感分析详情" v-model="dialogVisible" width="800px">
        <div class="detail-content" v-if="currentDetail">
            <div class="detail-section">
                <h4>用户信息</h4>
                <el-descriptions :column="2" :data="currentDetail" border>
                    <el-descriptions-item label="用户名">{{ currentDetail.username }}</el-descriptions-item>
                    <el-descriptions-item label="昵称">{{ currentDetail.nickname }}</el-descriptions-item>
                    <el-descriptions-item label="用户ID">{{ currentDetail.userId }}</el-descriptions-item>
                    <el-descriptions-item label="记录时间">{{ currentDetail.diaryDate }}</el-descriptions-item>
                </el-descriptions>
            </div>
            <div class="detail-section">
                <h4>情绪状态</h4>
                <el-descriptions :column="2" :data="currentDetail" border>
                    <el-descriptions-item label="情绪评分">
                        <el-rate v-model="currentDetail.moodScore" :max="10" disabled />
                    </el-descriptions-item>
                    <el-descriptions-item label="主要情绪">
                        <el-tag :type="getAiEmotionTagType(currentDetail.dominantEmotion)">{{
                            currentDetail.dominantEmotion }}</el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="睡眠质量">{{ currentDetail.sleepQuality }}/5</el-descriptions-item>
                    <el-descriptions-item label="压力水平">{{ currentDetail.stressLevel }}/5</el-descriptions-item>
                </el-descriptions>
            </div>
            <div class="detail-section">
                <h4>日记内容</h4>
                <el-descriptions :column="1" :data="currentDetail" border>
                    <el-descriptions-item label="情绪触发因素">{{ currentDetail.emotionTriggers }}</el-descriptions-item>
                    <el-descriptions-item label="日记内容">{{ currentDetail.diaryContent }}</el-descriptions-item>
                </el-descriptions>
            </div>
            <div class="detail-section">
                <h4>AI情绪分析结果</h4>
                <div class="ai-analysis-result">
                    <el-descriptions :column="1" :data="currentDetail" border>
                        <el-descriptions-item label="主要情绪">
                            <el-tag :type="getAiEmotionTagType(aiData.primaryEmotion)">{{ aiData.primaryEmotion
                                }}</el-tag>
                        </el-descriptions-item>
                        <el-descriptions-item label="情绪强度">
                            <el-progress :percentage="aiData.emotionScore"
                                :color="getEmotionScoreColor(aiData.emotionScore)" :stroke-width="8" />
                        </el-descriptions-item>
                        <el-descriptions-item label="风险等级">
                            <el-tag :type="getRiskLevelTagType(currentDetail.riskLevel)">{{
                                getRiskLevelText(currentDetail.riskLevel) }}</el-tag>
                        </el-descriptions-item>
                        <el-descriptions-item label="情绪性质">
                            <el-tag :type="aiData.isNegative ? 'danger' : 'success'">{{ aiData.isNegative ? '负面情绪' :
                                '正面情绪'
                                }}</el-tag>
                        </el-descriptions-item>
                    </el-descriptions>
                    <div class="ai-suggestion-section">
                        <h5>专业建议</h5>
                        <div class="suggestion-content">{{ aiData.suggestion || '暂无建议' }}</div>
                    </div>
                    <div class="ai-risk-section">
                        <h5>风险描述</h5>
                        <div class="risk-content">{{ aiData.riskDescription || '暂无建议' }}</div>
                    </div>
                    <div class="ai-improvements-section">
                        <h5>改善建议</h5>
                        <ul class="improvement-list">
                            <li v-for="item in aiData.improvementSuggestion" :key="item">{{ item }}</li>
                        </ul>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>时间信息</h4>
                <el-descriptions :column="2" :data="currentDetail" border>
                    <el-descriptions-item label="创建时间">{{ currentDetail.createdAt }}</el-descriptions-item>
                    <el-descriptions-item label="更新时间">{{ currentDetail.updatedAt }}</el-descriptions-item>
                </el-descriptions>
            </div>
        </div>
        <template #footer>
            <el-button  @click="dialogVisible = false">关闭</el-button>
        </template>
    </el-dialog>
</template>
<script setup>
import { getEmotionalPage,deleteEmotional } from '@/api/admin'
import TableSearch from '@/components/TableSearch.vue'
import PageHead from '@/components/PageHead.vue'
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'

const dialogVisible = ref(false)

const pagination = reactive({
    currentPage: 1,
    size: 10,
    total: 0
})
const formItem = [{
    comp: 'input',
    label: '用户ID',
    prop: 'userId',
    placeholder: '请输入用户ID'
},
{
    comp: 'select',
    label: '情绪评分',
    prop: 'moodScoreRange',
    placeholder: '请选择情绪评分范围',
    options: [
        {
            label: '1-3分(低分)',
            value: '1-3'
        },
        {
            label: '4-6分(中分)',
            value: '4-6'
        },
        {
            label: '7-10分(高分)',
            value: '7-10'
        }
    ]
}
]
const getEmotionTagType = (emotion) => {
    const emotionTypes = {
        '快乐': 'success',
        '平静': 'info',
        '兴奋': 'warning',
        '愤怒': 'danger',
        '悲伤': 'info',
        '焦虑': 'warning'
    }
    return emotionTypes[emotion] || 'info'
}

const getAiEmotionTagType = (emotion) => {
    const emotionTagMap = {
        '快乐': 'success',
        '平静': 'success',
        '兴奋': 'warning',
        '满足': 'success',
        '愤怒': 'danger',
        '悲伤': 'info',
        '焦虑': 'warning',
        '恐惧': 'danger',
        '沮丧': 'info',
        '压力': 'warning'
    }
    return emotionTagMap[emotion] || 'info'
}

const getEmotionScoreColor = (score) => {
    if (score >= 80) return '#f56c6c'
    if (score >= 60) return '#e6a23c'
    if (score >= 40) return '#909399'
    return '#67c23a'
}

const getRiskLevelTagType = (riskLevel) => {
    const riskTagMap = {
        0: 'success',
        1: 'info',
        2: 'warning',
        3: 'danger'
    }
    return riskTagMap[riskLevel] || 'info'
}

const getRiskLevelText = (riskLevel) => {
    const riskTextMap = {
        0: '正常',
        1: '关注',
        2: '预警',
        3: '危机'
    }
    return riskTextMap[riskLevel] || '未知风险等级'
}

const aiData = ref({})
const handleSearch = async (formData) => {
    const params = {
        ...pagination,
        ...formData
    }
    const { records, total } = await getEmotionalPage(params)
    tableData.value = records
    pagination.total = total
}
const handleChange = (page) => {
    pagination.currentPage = page
    handleSearch()
}
const handleDelete = async (row) => {
    ElMessageBox.confirm('确定删除该条记录吗？', '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'danger'
    }).then(async () => {
        try {
            await deleteEmotional(row.id)
            handleSearch()
        } catch (error) {
            console.error('删除失败:', error)
            ElMessage.error('删除失败，请稍后重试')
        }
    })
}
onMounted(() => {
    handleSearch()
})
const currentDetail = ref({})
const viewSessionDetail = (row) => {
    if (!row.hasAiEmotionAnalysis) {
        aiData.value = {}
    }
    else {
        aiData.value = JSON.parse(row.aiEmotionAnalysis)
    }
    dialogVisible.value = true
    currentDetail.value = row
}
const tableData = ref([])
</script>
<style scoped lang="scss">
.detail-content {
    .detail-section {
        margin-bottom: 24px;

        h4 {
            margin: 0 0 16px 0;
            color: #303133;
            font-size: 16px;

            i {
                margin-right: 8px;
                color: #409eff;
            }
        }
    }
}

.ai-analysis-status {
    .ai-status-tag {
        margin-bottom: 4px;

        i {
            margin-right: 4px;
        }
    }

    .ai-analysis-preview {
        font-size: 11px;
        color: #909399;
        margin-top: 2px;
    }
}

.ai-analysis-result {

    .ai-keywords-section,
    .ai-suggestion-section,
    .ai-risk-section,
    .ai-improvements-section {
        margin-top: 16px;
        padding: 12px;
        background-color: #f8f9fa;
        border-radius: 4px;

        h5 {
            margin: 0 0 8px 0;
            color: #606266;
            font-size: 14px;
            font-weight: 600;

            i {
                margin-right: 6px;
                color: #909399;
            }
        }
    }

    .keywords-container {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;

        .keyword-tag {
            background-color: #e1f3d8;
            color: #67c23a;
            border-color: #b3d8a4;
        }
    }

    .suggestion-content,
    .risk-content {
        line-height: 1.6;
        color: #606266;
        background-color: white;
        padding: 8px;
        border-radius: 4px;
        border: 1px solid #ebeef5;
    }

    .improvement-list {
        margin: 0;
        padding-left: 20px;

        li {
            margin-bottom: 4px;
            color: #606266;
            line-height: 1.5;
        }
    }

    .ai-analysis-meta {
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid #ebeef5;

        .analysis-time {
            margin: 0;
            font-size: 12px;
            color: #909399;

            i {
                margin-right: 4px;
            }
        }
    }

    .el-progress {
        .el-progress__text {
            font-size: 12px !important;
        }
    }
}
</style>
