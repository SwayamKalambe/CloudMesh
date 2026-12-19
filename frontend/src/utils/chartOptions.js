import { serviceChartColors } from '../config/cloudTheme.js'

export function resourceMixOption(name, data) {
  return {
    color: serviceChartColors,
    animationDuration: 650,
    tooltip: {
      trigger: 'item',
      backgroundColor: '#111b2a',
      borderColor: '#ffffff1a',
      textStyle: { color: '#e2e8f0', fontSize: 11 },
      formatter: '{b}<br/>{c} resources ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'middle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#94a3b8', fontSize: 10 },
      formatter: (label) => label.length > 18 ? `${label.slice(0, 17)}…` : label,
    },
    series: [{
      name,
      type: 'pie',
      radius: ['48%', '73%'],
      center: ['34%', '50%'],
      avoidLabelOverlap: true,
      label: { show: false },
      itemStyle: { borderColor: '#101927', borderWidth: 3, borderRadius: 5 },
      emphasis: {
        scale: true,
        scaleSize: 7,
        label: { show: true, color: '#e2e8f0', fontSize: 12, fontWeight: 600, formatter: '{c}' },
      },
      data,
    }],
  }
}
