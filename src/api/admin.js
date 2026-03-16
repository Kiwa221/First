import service from '@/utils/requset'
export const login = (data) => {
    return service({
        url: '/user/login',
        method: 'post',
        data
    })
}
export const category = () => {
    return service({
        url: '/knowledge/category/tree',
        method: 'get'
    })
}
export const articlePage = (params) => {
    return service({
        url: '/knowledge/article/page',
        method: 'get',
        params
    })
}
export const uploadFile = (file,bussinessInfo) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('businessType', 'ARTICLE')
    formData.append('businessId', bussinessInfo.businessId)
    formData.append('businessField', 'cover')
    return service({
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        url: '/file/upload',
        method: 'post',
        data: formData
    })
}
export const creatArticle = (data) => {
    return service({
        url: '/knowledge/article',
        method: 'post',
        data
    })
}
export const getarticleDetail = (id) => {
    return service({
        url: `/knowledge/article/${id}`,
        method: 'get'
    })
}
export const updateArticle = (id, data) => {
    return service({
        url: `/knowledge/article/${id}`,
        method: 'put',
        data
    })
}
export const changeArticleStatus = (id, data) => {
    return service({
        url: `/knowledge/article/${id}/status`,
        method: 'put',
        data
    })
}
export const deleteArticle = (id) => {
    return service({
        url: `/knowledge/article/${id}`,
        method: 'delete'
    })
}
export const getConsulationRecord = (params) => {
    return service({
        url: '/psychological-chat/sessions-chat/sessions',
        method: 'get',
        params
    })
}
export const getSessionDetail = (sessionId) => {
    return service({
        url: `/psychological-chat/sessions/${sessionId}/messages`,
        method: 'get'
    })
}
export const getEmotionalPage = (params) => {
    return service({
        url: '/emotion-diary/admin/page',
        method: 'get',
        params
    })
}
export const deleteEmotional= (id) => {
    return service({
        url: `/emotion-diary/admin/${id}`,
        method: 'delete'
    })
}
export const getAnalyticsOverview= () => {
    return service({
        url: `/data-analytics/overview`,
        method: 'get'
    })
}
export const logout = () => {
    return service({
        url: '/user/logout',
        method: 'post'
    })
}
