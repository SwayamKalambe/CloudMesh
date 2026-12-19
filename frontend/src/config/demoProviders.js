import {
  Activity, Archive, Boxes, Database, HardDrive, Network, Server, Workflow,
} from 'lucide-react'

export const demoProviders = {
  gcp: {
    mark: 'G',
    tint: 'blue',
    region: 'us-central1',
    description: 'A demo workspace for Google Cloud infrastructure and operations.',
    metrics: [
      { label: 'Compute instances', value: 18, change: '+3 this month', icon: Server },
      { label: 'Storage buckets', value: 42, change: '6.8 TiB provisioned', icon: Archive },
      { label: 'Managed databases', value: 6, change: 'All regions', icon: Database },
      { label: 'Availability', value: '99.96%', change: 'Last 30 days', icon: Activity },
    ],
    services: [
      { name: 'Compute Engine', description: 'Virtual machine instances', count: 18, icon: Server, state: 'Healthy' },
      { name: 'Cloud Storage', description: 'Object storage buckets', count: 42, icon: Archive, state: 'Healthy' },
      { name: 'Cloud SQL', description: 'Managed relational databases', count: 6, icon: Database, state: 'Healthy' },
      { name: 'VPC Network', description: 'Networks and subnets', count: 12, icon: Network, state: 'Healthy' },
      { name: 'Google Kubernetes Engine', description: 'Clusters and workloads', count: 4, icon: Boxes, state: 'Healthy' },
      { name: 'Cloud Functions', description: 'Event-driven functions', count: 9, icon: Workflow, state: 'Healthy' },
    ],
  },
  azure: {
    mark: 'A',
    tint: 'sky',
    region: 'East US',
    description: 'A demo workspace for Azure infrastructure and operations.',
    metrics: [
      { label: 'Virtual machines', value: 14, change: '+2 this month', icon: Server },
      { label: 'Storage accounts', value: 38, change: '4.2 TiB provisioned', icon: HardDrive },
      { label: 'Managed databases', value: 5, change: 'All regions', icon: Database },
      { label: 'Availability', value: '99.94%', change: 'Last 30 days', icon: Activity },
    ],
    services: [
      { name: 'Virtual Machines', description: 'Compute instances', count: 14, icon: Server, state: 'Healthy' },
      { name: 'Blob Storage', description: 'Object storage containers', count: 38, icon: Archive, state: 'Healthy' },
      { name: 'Azure SQL', description: 'Managed SQL databases', count: 5, icon: Database, state: 'Healthy' },
      { name: 'Virtual Network', description: 'Networks and subnets', count: 8, icon: Network, state: 'Healthy' },
      { name: 'Azure Kubernetes Service', description: 'Clusters and workloads', count: 3, icon: Boxes, state: 'Healthy' },
      { name: 'Azure Functions', description: 'Event-driven functions', count: 7, icon: Workflow, state: 'Healthy' },
    ],
  },
}
