<template>
    <div class="page-header">
        <h2 class="page-title">{{ prop.title }}</h2>
        <div class="action-btn">
            <slot name="buttons"></slot>
        </div>
    </div>
</template>
<script setup>
const prop= defineProps({
    title: {
        type: String,
        default: ''
    }
})
</script>
<style lang="scss" scoped>
.page-header {
    margin-bottom: 20px;
    display: flex;
    align-items: center;    
    justify-content: space-between;
    .page-title {
        font-size: 24px;
        color: #2d3748;
    }
}
</style>