import axios from 'axios'
import {ElMessage} from 'element-plus'
const service = axios.create({
    baseURL: '/api',//请求前添加/api前缀
    timeout: 5000//请求超时时间
})
service.interceptors.request.use(
    
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers['token'] = token
        }
        return config
    },//在发送请求之前做些什么
    error => {
        return Promise.reject(error)
    }//对请求错误做些什么
)
service.interceptors.response.use(
    (response) => {
        const {data,config}=response
        if (data.code === '200') {
            return data.data
        }
        if (data.code === '-1') {
            if (!config.url.includes('/auth/login')) {
              ElMessage.error(data.msg)
            }
            localStorage.removeItem('token')
            localStorage.removeItem('userInfo')
            window.location.href = '/auth/login'
        }else{
            ElMessage.error(data.msg)
            return Promise.reject("网络错误")
        }

        return response
    },//对响应数据做点什么
    error => {
        return Promise.reject(error)
    }//对响应错误做点什么
)
export default service