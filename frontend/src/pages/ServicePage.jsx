import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import ResourceTable, { StatusBadge } from '../components/ResourceTable.jsx'
import { apiRequest } from '../config/api.js'

const serviceDefinitions = {
  ec2: {
    title: 'EC2 instances', endpoint: '/ec2/instances', groups: (data) => [{ name: 'Instances', rows: data.instances || [], columns: [
      { key: 'instanceId', label: 'Instance ID' }, { key: 'instanceType', label: 'Type' }, { key: 'state', label: 'Status', render: (row) => <StatusBadge value={row.state} /> }, { key: 'availabilityZone', label: 'Availability zone' }, { key: 'privateIp', label: 'Private IP' }, { key: 'publicIp', label: 'Public IP' }, { key: 'launchTime', label: 'Launched', render: (row) => formatDate(row.launchTime) },
    ] }],
  },
  s3: {
    title: 'S3 buckets', endpoint: '/s3/buckets', groups: (data) => [{ name: 'Buckets', rows: data.buckets || [], columns: [
      { key: 'bucketName', label: 'Bucket name' }, { key: 'region', label: 'Region' }, { key: 'creationDate', label: 'Created', render: (row) => formatDate(row.creationDate) },
    ] }],
  },
  rds: {
    title: 'RDS instances', endpoint: '/rds/instances', groups: (data) => [{ name: 'DB instances', rows: data.instances || [], columns: [
      { key: 'instanceId', label: 'DB identifier' }, { key: 'engine', label: 'Engine' }, { key: 'engineVersion', label: 'Version' }, { key: 'instanceClass', label: 'Class' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }, { key: 'availabilityZone', label: 'Availability zone' }, { key: 'allocatedStorage', label: 'Storage (GiB)' },
    ] }],
  },
  vpc: {
    title: 'VPC resources', endpoint: '/vpc/resources', groups: (data) => [
      { name: 'VPCs', rows: data.vpcs || [], columns: [{ key: 'vpcId', label: 'VPC ID' }, { key: 'name', label: 'Name' }, { key: 'cidrBlock', label: 'CIDR block' }, { key: 'state', label: 'State', render: (row) => <StatusBadge value={row.state} /> }, { key: 'isDefault', label: 'Default', render: (row) => row.isDefault ? 'Yes' : 'No' }] },
      { name: 'Subnets', rows: data.subnets || [], columns: [{ key: 'subnetId', label: 'Subnet ID' }, { key: 'vpcId', label: 'VPC ID' }, { key: 'cidrBlock', label: 'CIDR block' }, { key: 'availabilityZone', label: 'Availability zone' }, { key: 'state', label: 'State', render: (row) => <StatusBadge value={row.state} /> }, { key: 'availableIpAddressCount', label: 'Available IPs' }] },
      { name: 'Security groups', rows: data.securityGroups || [], columns: [{ key: 'groupId', label: 'Group ID' }, { key: 'groupName', label: 'Name' }, { key: 'vpcId', label: 'VPC ID' }, { key: 'description', label: 'Description' }, { key: 'ingressRules', label: 'Inbound rules', render: (row) => row.ingressRules?.length ?? 0 }, { key: 'egressRules', label: 'Outbound rules', render: (row) => row.egressRules?.length ?? 0 }] },
    ],
  },
  ecs: {
    title: 'ECS resources', endpoint: '/ecs/resources', groups: (data) => [
      { name: 'Clusters', rows: data.clusters || [], columns: [{ key: 'clusterName', label: 'Cluster' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }, { key: 'runningTasksCount', label: 'Running tasks' }, { key: 'pendingTasksCount', label: 'Pending tasks' }, { key: 'activeServicesCount', label: 'Active services' }] },
      { name: 'Services', rows: data.services || [], columns: [{ key: 'serviceName', label: 'Service' }, { key: 'clusterArn', label: 'Cluster' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }, { key: 'desiredCount', label: 'Desired' }, { key: 'runningCount', label: 'Running' }, { key: 'pendingCount', label: 'Pending' }, { key: 'launchType', label: 'Launch type' }] },
      { name: 'Running tasks', rows: data.tasks || [], columns: [{ key: 'taskArn', label: 'Task' }, { key: 'taskDefinitionArn', label: 'Task definition' }, { key: 'lastStatus', label: 'Status', render: (row) => <StatusBadge value={row.lastStatus} /> }, { key: 'launchType', label: 'Launch type' }, { key: 'startedAt', label: 'Started', render: (row) => formatDate(row.startedAt) }, { key: 'containers', label: 'Containers', render: (row) => row.containers?.length ?? 0 }] },
    ],
  },
  lambda: {
    title: 'Lambda functions', endpoint: '/lambda/functions', groups: (data) => [{ name: 'Functions', rows: data.functions || [], columns: [
      { key: 'functionName', label: 'Function' }, { key: 'runtime', label: 'Runtime' }, { key: 'state', label: 'State', render: (row) => <StatusBadge value={row.state} /> }, { key: 'memorySize', label: 'Memory (MB)' }, { key: 'timeout', label: 'Timeout (s)' }, { key: 'invocationsLastHour', label: 'Invocations (1h)' }, { key: 'lastModified', label: 'Last modified' },
    ] }],
  },
  ebs: {
    title: 'EBS volumes', endpoint: '/ebs/volumes', groups: (data) => [{ name: 'Volumes', rows: data.volumes || [], columns: [
      { key: 'volumeId', label: 'Volume ID' }, { key: 'volumeType', label: 'Type' }, { key: 'sizeGiB', label: 'Size (GiB)' }, { key: 'state', label: 'State', render: (row) => <StatusBadge value={row.state} /> }, { key: 'availabilityZone', label: 'Availability zone' }, { key: 'encrypted', label: 'Encrypted', render: (row) => row.encrypted ? 'Yes' : 'No' }, { key: 'attachments', label: 'Attached instances', render: (row) => row.attachments?.map((attachment) => attachment.instanceId).filter(Boolean).join(', ') || '—' },
    ] }],
  },
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—'
}

export default function ServicePage({ service, token, onBack }) {
  const definition = serviceDefinitions[service]
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeGroup, setActiveGroup] = useState('')
  const [search, setSearch] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    apiRequest(definition.endpoint, { token })
      .then((result) => { if (active) setData(result.data) })
      .catch((requestError) => { if (active) setError(requestError.message || `Could not load ${definition.title}.`) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [definition, reloadKey, token])

  const groups = useMemo(() => (data ? definition.groups(data) : []), [data, definition])
  const currentGroup = groups.find((group) => group.name === activeGroup) || groups[0]
  const filteredRows = (currentGroup?.rows || []).filter((row) => JSON.stringify(row).toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-7">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-slate-200"><ArrowLeft size={14} />AWS services</button>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">AWS inventory</p><h1 className="text-3xl font-semibold tracking-tight text-white">{definition.title}</h1><p className="mt-2 text-sm text-slate-500">Live resource details from the configured AWS region.</p></div>
        <button type="button" onClick={() => setReloadKey((current) => current + 1)} className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-200"><RefreshCw size={13} />Refresh</button>
      </div>

      {groups.length > 1 && <div className="flex flex-wrap gap-2">{groups.map((group) => <button key={group.name} type="button" onClick={() => { setActiveGroup(group.name); setSearch('') }} className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${currentGroup?.name === group.name ? 'border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-200' : 'border-white/[0.07] text-slate-500 hover:text-slate-200'}`}>{group.name}<span className="ml-2 text-slate-500">{group.rows.length}</span></button>)}</div>}

      {loading ? <div className="grid min-h-52 place-items-center rounded-2xl border border-white/[0.07] bg-[#101927] text-sm text-slate-500">Loading resources…</div> : error ? <div className="rounded-2xl border border-rose-300/15 bg-rose-300/[0.05] p-5 text-sm text-rose-300">{error}</div> : (
        <ResourceTable rows={filteredRows} columns={currentGroup?.columns || []} search={search} onSearch={setSearch} emptyMessage={search ? 'No resources match your filter.' : 'No resources found for this service in the configured AWS region.'} />
      )}
    </div>
  )
}
