import {
    ECSClient,
    DescribeClustersCommand,
    DescribeServicesCommand,
    DescribeTasksCommand,
    ListClustersCommand,
    ListServicesCommand,
    ListTasksCommand
} from "@aws-sdk/client-ecs";

const ecsClient = new ECSClient({
    region: process.env.AWS_REGION || "ap-south-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const getAllArns = async (Command, resultKey, input = {}) => {
    const arns = [];
    let nextToken;
    do {
        const response = await ecsClient.send(new Command({ ...input, nextToken }));
        arns.push(...(response[resultKey] || []));
        nextToken = response.nextToken;
    } while (nextToken);
    return arns;
};

const getECSResources = async () => {
    const clusterArns = await getAllArns(ListClustersCommand, "clusterArns");
    const clusters = [];

    for (let index = 0; index < clusterArns.length; index += 100) {
        const response = await ecsClient.send(new DescribeClustersCommand({
            clusters: clusterArns.slice(index, index + 100),
            include: ["STATISTICS"]
        }));
        clusters.push(...(response.clusters || []));
    }

    const services = [];
    const tasks = [];
    for (const cluster of clusters) {
        const serviceArns = await getAllArns(ListServicesCommand, "serviceArns", {
            cluster: cluster.clusterArn
        });
        for (let index = 0; index < serviceArns.length; index += 10) {
            const response = await ecsClient.send(new DescribeServicesCommand({
                cluster: cluster.clusterArn,
                services: serviceArns.slice(index, index + 10)
            }));
            services.push(...(response.services || []));
        }

        const taskArns = await getAllArns(ListTasksCommand, "taskArns", {
            cluster: cluster.clusterArn,
            desiredStatus: "RUNNING"
        });
        for (let index = 0; index < taskArns.length; index += 100) {
            const response = await ecsClient.send(new DescribeTasksCommand({
                cluster: cluster.clusterArn,
                tasks: taskArns.slice(index, index + 100)
            }));
            tasks.push(...(response.tasks || []));
        }
    }

    return {
        clusters: clusters.map((cluster) => ({
            clusterArn: cluster.clusterArn,
            clusterName: cluster.clusterName,
            status: cluster.status,
            runningTasksCount: cluster.runningTasksCount,
            pendingTasksCount: cluster.pendingTasksCount,
            activeServicesCount: cluster.activeServicesCount
        })),
        services: services.map((service) => ({
            serviceArn: service.serviceArn,
            serviceName: service.serviceName,
            clusterArn: service.clusterArn,
            status: service.status,
            desiredCount: service.desiredCount,
            runningCount: service.runningCount,
            pendingCount: service.pendingCount,
            launchType: service.launchType
        })),
        tasks: tasks.map((task) => ({
            taskArn: task.taskArn,
            taskDefinitionArn: task.taskDefinitionArn,
            clusterArn: task.clusterArn,
            lastStatus: task.lastStatus,
            desiredStatus: task.desiredStatus,
            launchType: task.launchType,
            startedAt: task.startedAt,
            containers: (task.containers || []).map((container) => ({
                name: container.name,
                lastStatus: container.lastStatus,
                exitCode: container.exitCode
            }))
        }))
    };
};

export { getECSResources };
