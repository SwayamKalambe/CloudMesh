import {
    CloudWatchClient,
    GetMetricStatisticsCommand
} from "@aws-sdk/client-cloudwatch";

const cloudWatchClient = new CloudWatchClient({
    region: process.env.AWS_REGION || "ap-south-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

const getEC2Metrics = async (instanceId) => {
    const endTime = new Date();
    const startTime = new Date(endTime.getTime() - 60 * 60 * 1000);
    const metricNames = ["CPUUtilization", "NetworkIn", "NetworkOut"];

    const metrics = await Promise.all(
        metricNames.map(async (metricName) => {
            const response = await cloudWatchClient.send(
                new GetMetricStatisticsCommand({
                    Namespace: "AWS/EC2",
                    MetricName: metricName,
                    Dimensions: [
                        {
                            Name: "InstanceId",
                            Value: instanceId
                        }
                    ],
                    StartTime: startTime,
                    EndTime: endTime,
                    Period: 300,
                    Statistics: ["Average"]
                })
            );

            const dataPoints = (response.Datapoints || [])
                .map((dataPoint) => ({
                    timestamp: dataPoint.Timestamp,
                    average: dataPoint.Average,
                    unit: dataPoint.Unit
                }))
                .sort((left, right) => left.timestamp - right.timestamp);

            return { metricName, dataPoints };
        })
    );

    return {
        instanceId,
        periodSeconds: 300,
        startTime,
        endTime,
        metrics
    };
};

export { getEC2Metrics };
