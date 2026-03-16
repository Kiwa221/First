import service from '@/utils/requset'

export const register = (data) => {
    return service({
        url: '/user/add',
        method: 'post',
        data
    })
}
export const startSession = (data) => {
    return service({
        url: '/psychological-chat/session/start',
        method: 'post',
        data
    })
}
export const getSessionList = (params) => {
    return service({
        url: '/psychological-chat/sessions',
        method: 'get',
        params
    })
}
export const deleteSession = (sessionId) => {
    return service({
        url: `/psychological-chat/sessions/${sessionId}-chat/session/delete`,
        method: 'delete',
    })
}
export const getMessageList = (sessionId) => {
    return service({
        url: `/psychological-chat/sessions/${sessionId}/messages`,
        method: 'get',
    })
}
export const getSessionEmotion = (sessionId) => {
    return service({
        url: `/psychological-chat/session/${sessionId}/emotion`,
        method: 'get',
    })
}
export const addEmotionDiary = (data) => {
    return service({
        url: '/emotion-diary',
        method: 'post',
        data
    })
}
export const getKnowledgeList = (params) => {
    return service({
        url: '/knowledge/article/page',
        method: 'get',
        params
    })
}
export const getKnowledgeDetail = (id) => {
    return service({
        url: `/knowledge/article/${id}`,
        method: 'get',
    })
}
