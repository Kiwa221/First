<template>
    <el-form ref="ruleFormRef" :model="formData">
        <el-row :gutter="24">
            <template v-for="item in formItemAttrs" :key="item.prop">
                <el-col v-bind="item.col">
                    <el-form-item :label="item.label" :prop="item.prop">
                        <component 
                            v-model="formData[item.prop]" 
                            :is="isComp(item.comp)"  
                            :placeholder="item.placeholder" 
                        >
                            <template v-if="item.comp === 'select' && item.options">
                                <el-option label="全部" value=""></el-option>
                                <el-option 
                                    v-for="option in item.options" 
                                    :key="option.value" 
                                    :label="option.label" 
                                    :value="option.value" 
                                />
                            </template>
                        </component>
                    </el-form-item>
                </el-col>
            </template>
        </el-row>
        <el-row>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
        </el-row>
    </el-form>
</template>
<script setup>
import { ref, reactive, computed } from 'vue'

const props = defineProps({
    formItem: {
        type: Array,
        default: () => []
    }
})

const emit = defineEmits(['search'])

const isComp = (comp) => {
    const components = {
        input: 'el-input',
        select: 'el-select'
    }
    return components[comp]
}

// 表单数据
const formData = reactive({})
const ruleFormRef = ref()

const handleSearch = () => {
    emit('search', formData)
}

const handleReset = () => {
    if (ruleFormRef.value) {
        ruleFormRef.value.resetFields()
    }
    // 清空 formData
    Object.keys(formData).forEach(key => {
        delete formData[key]
    })
}

// 计算属性，不修改原始 props
const formItemAttrs = computed(() => {
    return props.formItem.map(item => ({
        ...item,
        col: item.col || { xs: 24, sm: 12, md: 8, lg: 6, xl: 6 }
    }))
})
</script>
