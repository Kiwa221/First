<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar users">
              <img :src="iconUrl1" width="40px" height="40px">
            </div>
            <div class="info">
              <p class="title">总用户数</p>
              <p class="value">{{ aiData.systemOverview.totalUsers }}</p>
              <p class="subtitle-title">活跃用户数：{{ aiData.systemOverview.activeUsers }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar like">
              <img :src="iconUrl2" width="40px" height="40px">
            </div>
            <div class="info">
              <p class="title">情绪日志</p>
              <p class="value">{{ aiData.systemOverview.totalDiaries }}</p>
              <p class="subtitle-title">今日新增：{{ aiData.systemOverview.todayNewDiaries }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar comments">
              <img :src="iconUrl3" width="40px" height="40px">
            </div>
            <div class="info">
              <p class="title">咨询会话</p>
              <p class="value">{{ aiData.systemOverview.totalSessions }}</p>
              <p class="subtitle-title">今天新增：{{ aiData.systemOverview.todayNewSessions }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar smile">
              <img :src="iconUrl4" width="40px" height="40px">
            </div>
            <div class="info">
              <p class="title">平均情绪</p>
              <p class="value">{{ aiData.systemOverview.avgMoodScore }}/10</p>
              <p class="subtitle-title">情绪健康指数</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card style="width:100%;">
          <template #header>
            <div class="card-header">
              情绪趋势分析
            </div>
          </template>
          <div class="chart-content">
            <div ref="emotionChartRef" style="height: 300px;width: 100%;"></div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card style="width:100%;">
          <template #header>
            <div class="card-header">
              咨询会话统计
            </div>
          </template>
          <div class="chart-content">
            <div class="consultation-stats">
              <div class="stat-item">
                <p class="stat-label">总会话数</p>
                <p class="stat-value">{{ aiData.consultationStats?.totalSessions || 0 }}</p>
              </div>
              <div class="stat-item">
                <p class="stat-label">平均时长</p>
                <p class="stat-value">{{ aiData.consultationStats?.avgDurationMinutes || 0 }}分钟</p>
              </div>
              <div class="stat-item">
                <p class="stat-label">活跃用户</p>
                <p class="stat-value">{{ aiData.systemOverview?.activeUsers || 0 }}</p>
              </div>
            </div>
            <div ref="consulationChartRef" style="height: 260px;width: 100%;"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row style="margin-top: 20px;">
      <el-card style="width:100%;">
        <template #header>
          <div class="card-header">
            用户活跃度趋势
          </div>
        </template>
        <div class="chart-content">
          <div ref="userActivityChartRef" style="height: 260px;width: 100%;"></div>
        </div>
      </el-card>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { getAnalyticsOverview } from '@/api/admin'
import *  as echarts from 'echarts'

const aiData = ref({
  systemOverview: {
    totalUsers: 0,
    activeUsers: 0,
    totalDiaries: 0,
    totalSessions: 0,
    avgMoodScore: 0,
    todayNewUsers: 0,
    todayNewDiaries: 0,
    todayNewSessions: 0
  },
  consultationStats: {
    totalSessions: 0,
    avgDurationMinutes: 0,
    dailyTrend: []
  },
  userActivity: []
})

const emotionChartRef = ref(null)
const emotionChart = ref(null)
const initChart = () => {
  initEmotionChart()
  initConsulationChart()
  initUserActivityChart()
}
const consulationChartRef = ref(null)
const consulationChart = ref(null)
const initConsulationChart = () => {
  if (consulationChartRef.value) {
    //如果存在实例，先销毁
    if (consulationChart.value) {
      consulationChart.value.dispose()
    }
    //创建echarts实例
    consulationChart.value = echarts.init(consulationChartRef.value)
    //获取数据，如果不存在则使用默认数据
    const dailyTrend = aiData.value.consultationStats?.dailyTrend || [
      { date: '1月1日', sessionCount: 0, userCount: 0 },
      { date: '1月2日', sessionCount: 0, userCount: 0 },
      { date: '1月3日', sessionCount: 0, userCount: 0 },
      { date: '1月4日', sessionCount: 0, userCount: 0 },
      { date: '1月5日', sessionCount: 0, userCount: 0 },
      { date: '1月6日', sessionCount: 0, userCount: 0 },
      { date: '1月7日', sessionCount: 0, userCount: 0 }
    ]
    //设置图表配置项
    const option = {
      title: {
        text: '咨询活动统计',
        textStyle: {
          fontSize: 16,
          fontWeight: 600,
          color: '#2d3436'
        },
        left: 'center',
        top: 10
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#fab1a0',
        borderWidth: 1,
        textStyle: {
          color: '#2d3436'
        }
      },
      legend: {
        data: ['会话数量', '参与用户数'],
        top: 40,
        textStyle: {
          color: '#636e72'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: 80,
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: dailyTrend.map(item => item.date),
        axisLine: {
          lineStyle: {
            color: 'rgba(244, 162, 97, 0.3)'
          }
        },
        axisLabel: {
          color: '#636e72'
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#636e72'
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(244, 162, 97, 0.3)'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(244, 162, 97, 0.1)'
          }
        }
      },
      series: [
        {
          name: '会话数量',
          type: 'bar',
          data: dailyTrend.map(item => item.sessionCount),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#74b9ff' },
                { offset: 1, color: '#0984e3' }
              ]
            }
          },
          barWidth: '40%'
        },
        {
          name: '参与用户数',
          type: 'bar',
          data: dailyTrend.map(item => item.userCount),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#fdcb6e' },
                { offset: 1, color: '#f39c12' }
              ]
            }
          },
          barWidth: '40%'
        }
      ]
    }
    consulationChart.value.setOption(option)
  }
}
const initEmotionChart = () => {
  if (emotionChartRef.value) {
    //如果存在实例，先销毁
    if (emotionChart.value) {
      emotionChart.value.dispose()
    }
    //创建echarts实例
    emotionChart.value = echarts.init(emotionChartRef.value)
    //设置图表配置项
    const option = {
      title: {
        text: '情绪趋势分析',
        textStyle: {
          fontSize: 16,
          color: '#2d3436',
          fontWeight: 600,
        },
        left: 'center',
        top: 10,
      },
      tooltip: {
        trigger: 'axis',
        borderColor: '#fab1a0',
        borderWidth: 1,
        textStyle: {
          color: '#2d3436',
        },
      },
      legend: {
        data: ['平均情绪评分', '记录数量'],
        top: 40,
      },
      grid: {
        top: 80,
        bottom: '3%',
        left: '3%',
        right: '4%',
        containLabel: true
      },
      xAxis: {
        data: ['1月1日', '1月2日', '1月3日', '1月4日', '1月5日', '1月6日', '1月7日'],
        type: 'category',
        axisLine: {
          show: true,
          lineStyle: {
            color: '#2d3436',
          },
        },
      },
      yAxis: [{
        type: 'value',
        name: '情绪评分',
        position: 'left',
        axisLine: {
          show: true,
          lineStyle: {
            color: '#2d3436',
          },
        }
      }, {
        type: 'value',
        name: '记录数量',
        position: 'right',
        axisLine: {
          show: true,
          lineStyle: {
            color: '#2d3436',
          },
        },
      }],
      series: [{
        name: '平均情绪评分',
        type: 'line',
        data: [6.5, 7.2, 6.8, 7.5, 8.0, 7.8, 8.2],
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#faebaf',
        },
        itemStyle: {
          color: '#faebaf',
        },
      },
      {
        name: '记录数量',
        type: 'line',
        data: [12, 15, 10, 18, 22, 16, 20],
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#eea5b3',
        },
        itemStyle: {
          color: '#eea5b3',
        },
      }]
    }
    emotionChart.value.setOption(option)
  }
}

const userActivityChartRef = ref(null)
const userActivityChart = ref(null)
const initUserActivityChart = () => {
  if (userActivityChartRef.value) {
    //如果存在实例，先销毁
    if (userActivityChart.value) {
      userActivityChart.value.dispose()
    }
    //创建echarts实例
    userActivityChart.value = echarts.init(userActivityChartRef.value)
    //获取数据，如果不存在则使用默认数据
    const activityData = aiData.value.userActivity || [
      { date: '1月1日', activeUsers: 0, newUsers: 0, diaryUsers: 0, consultationUsers: 0 },
      { date: '1月2日', activeUsers: 0, newUsers: 0, diaryUsers: 0, consultationUsers: 0 },
      { date: '1月3日', activeUsers: 0, newUsers: 0, diaryUsers: 0, consultationUsers: 0 },
      { date: '1月4日', activeUsers: 0, newUsers: 0, diaryUsers: 0, consultationUsers: 0 },
      { date: '1月5日', activeUsers: 0, newUsers: 0, diaryUsers: 0, consultationUsers: 0 },
      { date: '1月6日', activeUsers: 0, newUsers: 0, diaryUsers: 0, consultationUsers: 0 },
      { date: '1月7日', activeUsers: 0, newUsers: 0, diaryUsers: 0, consultationUsers: 0 }
    ]
    //设置图表配置项
    const option = {
      title: {
        text: '用户活跃度趋势',
        textStyle: {
          fontSize: 16,
          fontWeight: 600,
          color: '#2d3436'
        },
        left: 'center',
        top: 10
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#fab1a0',
        borderWidth: 1,
        textStyle: {
          color: '#2d3436'
        }
      },
      legend: {
        data: ['活跃用户', '新增用户', '日记用户', '咨询用户'],
        top: 40,
        textStyle: {
          color: '#636e72'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: 80,
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: activityData.map(item => item.date),
        axisLine: {
          lineStyle: {
            color: 'rgba(244, 162, 97, 0.3)'
          }
        },
        axisLabel: {
          color: '#636e72'
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#636e72'
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(244, 162, 97, 0.3)'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(244, 162, 97, 0.1)'
          }
        }
      },
      series: [
        {
          name: '活跃用户',
          type: 'line',
          data: activityData.map(item => item.activeUsers),
          smooth: true,
          lineStyle: {
            width: 3,
            color: '#a29bfe'
          },
          itemStyle: {
            color: '#a29bfe'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(162, 155, 254, 0.4)' },
                { offset: 1, color: 'rgba(162, 155, 254, 0.1)' }
              ]
            }
          }
        },
        {
          name: '新增用户',
          type: 'line',
          data: activityData.map(item => item.newUsers),
          smooth: true,
          lineStyle: {
            width: 3,
            color: '#fdcb6e'
          },
          itemStyle: {
            color: '#fdcb6e'
          }
        },
        {
          name: '日记用户',
          type: 'line',
          data: activityData.map(item => item.diaryUsers),
          smooth: true,
          lineStyle: {
            width: 3,
            color: '#00b894'
          },
          itemStyle: {
            color: '#00b894'
          }
        },
        {
          name: '咨询用户',
          type: 'line',
          data: activityData.map(item => item.consultationUsers),
          smooth: true,
          lineStyle: {
            width: 3,
            color: '#fab1a0'
          },
          itemStyle: {
            color: '#fab1a0'
          }
        }
      ]
    }
     userActivityChart.value.setOption(option)
  }
}
const iconUrl1 = new URL('@/assets/images/users.png', import.meta.url).href
const iconUrl2 = new URL('@/assets/images/like.png', import.meta.url).href
const iconUrl3 = new URL('@/assets/images/comments.png', import.meta.url).href
const iconUrl4 = new URL('@/assets/images/smile.png', import.meta.url).href
onMounted(async () => {
  try {
    const res = await getAnalyticsOverview()
    aiData.value = res
    initChart()
  } catch (error) {
    console.error('获取分析数据失败:', error)
  }
})
</script>

<style scoped>
.dashboard-container {
  .card-content {
    display: flex;
    align-items: center;

    .avatar {
      margin-right: 12px;
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;

      &.users {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.like {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.comments {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.smile {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
    }

    .info {
      .title {
        font-size: 14px;
        color: #7f8c8d;
        margin-bottom: 4px;
      }

      .value {
        font-size: 24px;
        font-weight: 700;
        color: #2c3e50;
        margin-bottom: 4px
      }

      .subtitle-title {
        font-size: 12px;
        color: #95a5a6;
      }
    }
  }

  .chart-content {
    padding: 20px;
    height: 300px;
    position: relative;

    canvas {
      width: 100% !important;
      height: 100% !important;
    }

    .consultation-stats {
      display: flex;
      justify-content: space-around;
      margin-bottom: 20px;

      .stat-item {
        text-align: center;

        .stat-label {
          font-size: 12px;
          color: #7f8c8d;
          margin-bottom: 4px;
        }

        .stat-value {
          font-size: 18px;
          font-weight: 600;
          color: #2c3e50;
        }
      }
    }
  }
}
</style>