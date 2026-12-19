import ReactECharts from 'echarts-for-react'

export default function EChart({ option, height = 240 }) {
  return (
    <ReactECharts
      option={option}
      notMerge
      lazyUpdate
      opts={{ renderer: 'canvas' }}
      style={{ width: '100%', height }}
    />
  )
}
